import {describe,expect,it} from 'vitest';
import {act,evaluateChecks,startRun,type Run} from '../../engine/core';
import {logic,type LogicAction,type LogicState} from './definition';
import {carryCapture,levelById} from './levels';
import {KINDS,simulate,type Bit,type Circuit,type PortRef} from './sim';

const P=(c:string,port:string):PortRef=>({c,port});
/** Builds a reference solution through the same actions a learner would use. */
function build(level:string,parts:[string,number][],wires:[string,string][]):Run<LogicState,LogicAction>{
 let run=startRun(logic,1,{level});
 const ids:string[]=[];
 for(const [kind,i] of parts){const r=act(logic,run,{type:'place',kind:kind as never,x:200+(i%4)*110,y:40+Math.floor(i/4)*90});if(r.error)throw Error(r.error.code);run=r.run;ids.push(run.state.circuit.components.at(-1)!.id);}
 const ref=(s:string)=>{const [c,port]=s.split('.');return P(/^\d+$/.test(c)?ids[Number(c)]:c,port);};
 for(const [a,b] of wires){const r=act(logic,run,{type:'connect',a:ref(a),b:ref(b)});if(r.error)throw Error(`${r.error.code}:${a}-${b}`);run=r.run;}
 const t=act(logic,run,{type:'test'});return t.run;
}
const passed=(r:Run<LogicState,LogicAction>)=>evaluateChecks(logic,r.state)[0].passed;

describe('event-driven simulator',()=>{
 it('gates follow their truth tables with three-valued logic',()=>{
  for(const [k,tt] of Object.entries({and:[0,0,0,1],or:[0,1,1,1],nand:[1,1,1,0],nor:[1,0,0,0],xor:[0,1,1,0]})){
   for(let n=0;n<4;n++){const out=KINDS[k as 'and'].fn!({a:(n&1) as Bit,b:(n>>1) as Bit});expect(out.y).toBe(tt[n]);}}
  expect(KINDS.and.fn!({a:0,b:'x'}).y).toBe(0);expect(KINDS.or.fn!({a:1,b:'x'}).y).toBe(1);expect(KINDS.xor.fn!({a:1,b:'x'}).y).toBe('x');
 });
 it('propagation delay adds up along a chain of inverters',()=>{
  const c:Circuit={components:[{id:'s',type:'switch',x:0,y:0},...[0,1,2,3,4].map(i=>({id:`n${i}`,type:'not' as const,x:0,y:0}))],
   wires:[{id:'w0',from:P('s','y'),to:P('n0','a')},...[1,2,3,4].map(i=>({id:`w${i}`,from:P(`n${i-1}`,'y'),to:P(`n${i}`,'a')}))]};
  const base=simulate(c,[],1000),r=simulate(c,[{t:100,port:P('s','y'),value:1}],1000,{initial:base.values,watch:['n4.y']});
  expect(r.waves.get('n4.y')!.at(-1)).toEqual([105,0]);
 });
 it('a ring oscillator is reported instead of hanging',()=>{
  const c:Circuit={components:[{id:'n',type:'not',x:0,y:0},{id:'m',type:'not',x:0,y:0},{id:'o',type:'not',x:0,y:0}],
   wires:[{id:'a',from:P('n','y'),to:P('m','a')},{id:'b',from:P('m','y'),to:P('o','a')},{id:'c',from:P('o','y'),to:P('n','a')}]};
  // all-X never resolves; force a known value to start it
  const r=simulate(c,[{t:0,port:P('n','y'),value:0}],1e9,{maxEvents:5000});expect(r.oscillating).toBe(true);
 });
});

describe('levels with reference solutions',()=>{
 it('NAND universality',()=>{
  const r=build('nand-universal',[['nand',0],['nand',1],['nand',2],['nand',3],['nand',4],['nand',5]],[
   ['A.y','0.a'],['A.y','0.b'],['0.y','NOT.a'],                         // NOT A
   ['A.y','1.a'],['B.y','1.b'],['1.y','2.a'],['1.y','2.b'],['2.y','AND.a'], // AND
   ['B.y','3.a'],['B.y','3.b'],['0.y','4.a'],['3.y','4.b'],['4.y','OR.a'],  // OR = NAND(¬A,¬B)
  ]);expect(passed(r)).toBe(true);expect(r.state.lastTest!.total).toBe(4);void 5;
 });
 it('half adder passes; a wrong one shows the failing vectors',()=>{
  expect(passed(build('half-adder',[['xor',0],['and',1]],[['A.y','0.a'],['B.y','0.b'],['A.y','1.a'],['B.y','1.b'],['0.y','S.a'],['1.y','C.a']]))).toBe(true);
  const wrong=build('half-adder',[['or',0],['and',1]],[['A.y','0.a'],['B.y','0.b'],['A.y','1.a'],['B.y','1.b'],['0.y','S.a'],['1.y','C.a']]);
  expect(passed(wrong)).toBe(false);expect(wrong.state.lastTest!.rows.filter(x=>!x.ok).map(x=>x.inputs)).toEqual([{A:1,B:1}]);
 });
 it('full adder from two half adders and an OR',()=>{
  expect(passed(build('full-adder',[['half-adder',0],['half-adder',1],['or',2]],[['A.y','0.a'],['B.y','0.b'],['0.s','1.a'],['Cin.y','1.b'],['1.s','S.a'],['0.c','2.a'],['1.c','2.b'],['2.y','Cout.a']]))).toBe(true);
 });
 const adder=()=>build('adder-4bit',[['full-adder',0],['full-adder',1],['full-adder',2],['full-adder',3]],[
  ...[0,1,2,3].flatMap(i=>[[`A.b${i}`,`${i}.a`],[`B.b${i}`,`${i}.b`],[`${i}.s`,`S.b${i}`]] as [string,string][]),
  ['C0.y','0.cin'],['0.cout','1.cin'],['1.cout','2.cin'],['2.cout','3.cin'],['3.cout','C4.a']]);
 it('4-bit ripple adder: all 512 vectors; C4 settles after exactly 4 full-adder delays',()=>{
  const r=adder();expect(passed(r)).toBe(true);expect(r.state.lastTest!.total).toBe(512);
  const ids=r.state.circuit.components.filter(c=>c.type==='full-adder').map(c=>c.id);
  const cap=carryCapture(r.state.circuit,[...ids.map((id,i)=>({label:`C${i+1}`,key:`${id}.cout`}))]);
  expect(cap.traces.map(t=>t.settle)).toEqual([1,2,3,4].map(n=>n*KINDS['full-adder'].delay));
  expect(cap.traces.at(-1)!.points.at(-1)![1]).toBe(1);
 });
 it('2-bit counter counts on rising edges',()=>{
  expect(passed(build('counter-2bit',[['dff',0],['dff',1],['not',2],['xor',3]],[['CLK.y','0.clk'],['CLK.y','1.clk'],['0.q','2.a'],['2.y','0.d'],['1.q','3.a'],['0.q','3.b'],['3.y','1.d'],['0.q','Q0.a'],['1.q','Q1.a']]))).toBe(true);
  expect(passed(build('counter-2bit',[['dff',0]],[['CLK.y','0.clk'],['0.q','Q0.a'],['0.q','Q1.a']]))).toBe(false);
 });
});

describe('explanatory errors',()=>{
 const run=startRun(logic,1,{level:'nand-universal'});
 it('palette, fixed parts and wiring rules',()=>{
  expect(act(logic,run,{type:'place',kind:'and',x:200,y:100}).error?.why.en).toMatch(/NAND/);
  expect(act(logic,run,{type:'remove',id:'A'}).error?.code).toBe('fixed_part');
  expect(act(logic,run,{type:'connect',a:P('A','y'),b:P('B','y')}).error?.code).toBe('output_to_output');
  expect(act(logic,run,{type:'connect',a:P('NOT','a'),b:P('AND','a')}).error?.code).toBe('input_to_input');
  const one=act(logic,run,{type:'connect',a:P('NOT','a'),b:P('A','y')}).run; // direction is normalised
  expect(one.state.circuit.wires[0].from).toEqual(P('A','y'));
  expect(act(logic,one,{type:'connect',a:P('B','y'),b:P('NOT','a')}).error?.code).toBe('already_driven');
 });
 it('every level exists and the state survives JSON',()=>{
  for(const id of ['nand-universal','half-adder','full-adder','adder-4bit','counter-2bit'])expect(levelById(id)).toBeDefined();
  expect(JSON.parse(JSON.stringify(run.state))).toEqual(run.state);
 });
});
