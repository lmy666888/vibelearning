import {describe,expect,it} from 'vitest';
import {experimentProblems} from '../../contentFactory/checks';
import {act,evaluateChecks,startRun,type Run} from '../engine/core';
import type {ExperimentDefinition} from '../engine/types';
import {detector} from '../../engines/fsm';
import {corner,rcFilterLab,sweep} from './rcFilter/definition';
import {limits,pendulumPid,type Setup} from './pendulumPid/definition';
import {CODES,fsmDesign,type FsmAction} from './fsmDesign/definition';

function bench<S,A>(def:ExperimentDefinition<S,A>,seed:number){let r:Run<S,A>=startRun(def,seed);return {get s(){return r.state;},go(...as:A[]){for(const a of as){const n=act(def,r,a);expect(n.error,JSON.stringify(a)).toBeNull();r=n.run;}},refused(a:A){return act(def,r,a).error?.code;},passed:()=>evaluateChecks(def,r.state).map(c=>c.passed)};}
const SEEDS=Array.from({length:20},(_,i)=>i+1),yes=[true,true,true,true];
const DEFS=[rcFilterLab,pendulumPid,fsmDesign] as unknown as ExperimentDefinition<unknown,{type:string}>[];
describe('electronics experiments',()=>{
 it.each(DEFS.map(d=>[d.id,d] as const))('%s is complete, repeatable and starts with no check passed',(_,d)=>{expect(experimentProblems(d)).toEqual([]);expect(evaluateChecks(d,d.init(3)).some(c=>c.passed)).toBe(false);});

 it('filter: the learner’s own readings give the capacitor and a resistor that cleans the signal',()=>{for(const seed of SEEDS){const b=bench(rcFilterLab,seed),at=(f:number,R=10,wave:'sine'|'mix'='sine')=>b.go({type:'setup',R,f,wave,out:'C'});b.go({type:'predict',value:'half'});
  for(const f of [50,200,500,1000,2000,5000,10000,20000,50000]){at(f);b.go({type:'record'});}
  // Every reading near the cutoff gives fc = f·g/√(1 − g²); the learner averages them.
  const near=sweep(b.s.rows).filter(r=>r.gain>.3&&r.gain<.9),C=near.map(r=>1e9/(2*Math.PI*1e4*r.f*r.gain/Math.sqrt(1-r.gain**2))),mean=C.reduce((a,x)=>a+x,0)/C.length;expect(near.length).toBeGreaterThan(0);b.go({type:'claim',nF:Math.round(10*mean)/10});
  at(100,Math.round(1e6/(2*Math.PI*mean*250)),'mix');b.go({type:'clean'});expect(b.passed(),`seed ${seed}: ${b.s.nF}, ${mean}`).toEqual(yes);}
  const b=bench(rcFilterLab,1);expect(corner({R:10,nF:10})).toBeCloseTo(1591.55,2);expect(b.refused({type:'claim',nF:5})).toBe('too_early');expect(b.refused({type:'clean'})).toBe('not_mix');expect(b.refused({type:'setup',R:0,f:100,wave:'sine',out:'C'})).toBe('bad_setup');b.go({type:'setup',R:10,f:100,wave:'square',out:'C'});expect(b.refused({type:'record'})).toBe('not_sine');
  b.go({type:'setup',R:1,f:100,wave:'mix',out:'C'},{type:'clean'});expect(b.passed()[3]).toBe(false);});

 it('pendulum: P alone never settles, D calms, I removes the lasting offset',()=>{for(const seed of SEEDS){const b=bench(pendulumPid,seed),run=(x:Partial<Setup>)=>{b.go({type:'setup',kp:60,ki:0,kd:8,centre:true,tilt:5,...x},{type:'run'});return b.s.runs.at(-1)!;};b.go({type:'predict',value:'swings'});
  for(const kp of [20,40,80]){const r=run({kp,kd:0,centre:false});expect(r.end!=='time'||r.angle>3,`P ${kp}`).toBe(true);}
  const pd=run({});expect(pd.end).toBe('time');expect(pd.x).toBeGreaterThan(.05);expect(b.passed()[2]).toBe(false);const all=run({ki:60});expect(all.x,`seed ${seed}`).toBeLessThan(.05);expect(all.angle).toBeLessThan(1);
  for(let tilt=20;tilt<=60&&(limits(b.s.runs)===null);tilt+=5)run({ki:60,tilt});expect(b.passed(),`seed ${seed}`).toEqual(yes);}
  const b=bench(pendulumPid,1);expect(b.refused({type:'setup',kp:500,ki:0,kd:0,centre:true,tilt:5})).toBe('bad_setup');});

 it('code detector: a textbook design passes, a forgetful or wasteful one does not',()=>{const seen=new Set<string>();for(const seed of SEEDS){const b=bench(fsmDesign,seed),code=b.s.code,name=(id:string)=>String.fromCharCode(65+Number(id.slice(1))),ref=detector(code);seen.add(code);b.go({type:'predict',value:5},...Array.from({length:4},()=>({type:'add'}) as FsmAction));
  for(const s of ref.states){b.go({type:'output',state:name(s.id),out:s.out as '0'|'1'});for(const i of ['0','1'] as const)b.go({type:'arrow',state:name(s.id),input:i,to:name(s.next[i])});}
  b.go({type:'verify'});for(const bit of code+code.slice(1))b.go({type:'send',bit:bit as '0'|'1'});expect(b.passed(),code).toEqual(yes);
  b.go({type:'add'});expect(b.passed().slice(2)).toEqual([false,false]);b.go({type:'verify'});expect(b.passed().slice(2)).toEqual([true,false]);b.go({type:'remove'});expect(b.refused({type:'remove'})).toBe('still_used');
  for(const i of ['0','1'] as const)b.go({type:'arrow',state:'E',input:i,to:'A'});b.go({type:'verify'});expect(b.s.verdicts.at(-1)!.word!.length).toBeGreaterThan(4);}
  expect(seen.size).toBe(CODES.length);const b=bench(fsmDesign,1);expect(b.refused({type:'remove'})).toBe('last_state');expect(b.refused({type:'arrow',state:'A',input:'0',to:'H'})).toBe('bad_state');});
});
