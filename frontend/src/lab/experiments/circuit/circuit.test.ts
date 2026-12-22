import {describe,expect,it} from 'vitest';
import {act,evaluateChecks,startRun,undo} from '../../engine/core';
import {EDGES,circuit,formatSI,measuredTau,nodeAt,now,voltmeter,type CircuitAction,type EdgeId,type TaskId} from './definition';

const e=(x0:number,y0:number,x1:number,y1:number)=>`${nodeAt(x0,y0)}-${nodeAt(x1,y1)}` as EdgeId;
const play=(task:TaskId,...as:CircuitAction[])=>{let run=startRun(circuit,1,{task});for(const a of as){const r=act(circuit,run,a);if(r.error)throw Error(r.error.code);run=r.run;}return run;};
const passed=(task:TaskId,...as:CircuitAction[])=>evaluateChecks(circuit,play(task,...as).state).map(c=>c.passed);
const wire=(...edges:EdgeId[]):CircuitAction[]=>edges.map(edge=>({type:'place',part:'wire',edge}));
const OHM:CircuitAction[]=[{type:'predict',value:9},{type:'place',part:'resistor',edge:e(2,1,2,2)},...wire(e(1,1,2,1),e(1,2,2,2)),{type:'probe',lead:'red',node:nodeAt(2,1)},{type:'probe',lead:'black',node:nodeAt(2,2)}];

describe('circuit bench',()=>{
 it('lists each neighbouring pair of dots once',()=>{expect(EDGES).toHaveLength(5*4+6*3);expect(new Set(EDGES).size).toBe(EDGES.length);});
 it('Ohm task: a built loop gives 9 mA and 9 V, and all checks pass',()=>{
  const s=play('ohm',...OHM).state,x=now(s)!;expect(circuit.observe(s).current).toBeCloseTo(9e-3,6);expect(voltmeter(s,x.v)).toBeCloseTo(9,4);
  expect(passed('ohm',...OHM)).toEqual([true,true,true]);
  expect(passed('ohm',...OHM.slice(1),OHM[0])[0]).toBe(false); // predicting after current flows does not count
 });
 it('refuses a short circuit, an uncontrolled inrush and conflicting batteries with an explanation',()=>{
  const near=play('ohm',...wire(e(1,1,2,1),e(1,2,2,2)));
  const short=act(circuit,near,{type:'place',part:'wire',edge:e(2,1,2,2)});expect(short.error?.code).toBe('short_circuit');expect(short.run).toBe(near);
  expect(act(circuit,near,{type:'place',part:'capacitor',edge:e(2,1,2,2)}).error?.code).toBe('inrush');
  expect(act(circuit,near,{type:'place',part:'wire',edge:e(1,1,2,1)}).error?.code).toBe('occupied');
  const two=act(circuit,near,{type:'place',part:'battery',edge:e(2,1,2,2)});expect(two.error).toBeNull(); // equal voltages agree
  expect(act(circuit,two.run,{type:'value',edge:e(2,1,2,2),value:5}).error?.code).toBe('short_circuit');
 });
 it('divider: 1 kΩ over 2 kΩ reads 6 V; leads on an unconnected dot read nothing',()=>{
  const as:CircuitAction[]=[{type:'predict',value:6},{type:'place',part:'resistor',edge:e(1,1,2,1)},{type:'place',part:'resistor',edge:e(2,1,2,2)},{type:'value',edge:e(2,1,2,2),value:2000},...wire(e(1,2,2,2)),{type:'probe',lead:'red',node:nodeAt(2,1)},{type:'probe',lead:'black',node:nodeAt(2,2)}];
  expect(passed('divider',...as)).toEqual([true,true,true]);
  expect(circuit.observe(play('divider',...as,{type:'probe',lead:'red',node:nodeAt(5,3)}).state).voltage).toBeNull();
 });
 it('RC task: charge, read τ ≈ 1 s, and discharge state survives switching but not rewiring',()=>{
  const as:CircuitAction[]=[{type:'predict',value:1},{type:'toggle',edge:e(1,1,2,1)},{type:'run',seconds:5}];
  const s=play('rc',...as).state;expect(measuredTau(s)!.tau).toBeCloseTo(1,1);expect(circuit.observe(s).voltage).toBeCloseTo(9*(1-Math.exp(-5)),2);
  expect(passed('rc',...as)).toEqual([true,true,false]);expect(passed('rc',...as,{type:'tau',value:1.02})).toEqual([true,true,true]);expect(passed('rc',...as,{type:'tau',value:2})).toEqual([true,true,false]);
  expect(circuit.observe(play('rc',...as,{type:'toggle',edge:e(1,1,2,1)}).state).voltage).toBeCloseTo(8.94,1);
  expect(play('rc',...as,{type:'value',edge:e(2,1,3,1),value:1000}).state).toMatchObject({t:0,vc:{},log:[]});
 });
 it('time before the switch closes is not counted in τ',()=>{
  const s=play('rc',{type:'run',seconds:2},{type:'toggle',edge:e(1,1,2,1)},{type:'run',seconds:5},{type:'run',seconds:1}).state;expect(measuredTau(s)!.tau).toBeCloseTo(1,1);
 });
 it('state is serialisable and undo replays exactly',()=>{
  const run=play('rc',{type:'toggle',edge:e(1,1,2,1)},{type:'run',seconds:1});const text=JSON.stringify(run.state);expect(JSON.stringify(JSON.parse(text))).toBe(text);expect(text).not.toContain('null,null');
  const again=act(circuit,run,{type:'run',seconds:1});expect(undo(circuit,again.run).state).toEqual(run.state);
 });
 it('formats SI values',()=>{expect(formatSI(9e-3,'A')).toBe('9 mA');expect(formatSI(2200,'Ω')).toBe('2.2 kΩ');expect(formatSI(0,'A')).toBe('0 A');});
});
