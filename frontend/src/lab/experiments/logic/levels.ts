import type {Localized} from '../../../platform/domain/contracts';
import {CLOCK_HALF_PERIOD,KINDS,busValue,driverOf,simulate,type Bit,type Circuit,type Component,type ComponentType} from './sim';

const L=(en:string,zh:string):Localized=>({en,'zh-CN':zh});
export type LevelId='nand-universal'|'half-adder'|'full-adder'|'adder-4bit'|'counter-2bit';
export interface Row {inputs:Record<string,number>;expected:Record<string,number>;actual:Record<string,number|null>;ok:boolean;settle:number}
export interface TestResult {passed:boolean;rows:Row[];total:number;failed:number;problem:null|'oscillation'|'missing_outputs'}
export interface Level {
 id:LevelId;title:Localized;goal:Localized;hint:Localized;io:Component[];palette:ComponentType[];
 inputs:{id:string;bits:number}[];outputs:{id:string;bits:number}[];
 /** Expected outputs as a pure function of the inputs (combinational levels). */
 spec?:(i:Record<string,number>)=>Record<string,number>;
 test:(c:Circuit)=>TestResult;
}
const sw=(id:string,x:number,y:number):Component=>({id,type:'switch',x,y,label:id,fixed:true});
const led=(id:string,x:number,y:number):Component=>({id,type:'led',x,y,label:id,fixed:true});
const busIn=(id:string,x:number,y:number):Component=>({id,type:'bus-in',x,y,label:id,fixed:true});
const busOut=(id:string,x:number,y:number):Component=>({id,type:'bus-out',x,y,label:id,fixed:true});
const BASIC:ComponentType[]=['not','and','or','xor','nand','nor'];

/** Initial source values for one input vector (switch = 1 bit, bus-in = 4 bits). */
function sources(level:Pick<Level,'inputs'>,v:Record<string,number>){
 const m=new Map<string,Bit>();for(const i of level.inputs){if(i.bits===1)m.set(`${i.id}.y`,(v[i.id]&1) as Bit);else for(let b=0;b<4;b++)m.set(`${i.id}.b${b}`,((v[i.id]>>b)&1) as Bit);}return m;
}
function vectors(inputs:{id:string;bits:number}[]){
 const total=inputs.reduce((s,i)=>s+i.bits,0),out:Record<string,number>[]=[];
 for(let n=0;n<2**total;n++){let shift=0;const v:Record<string,number>={};for(const i of inputs){v[i.id]=(n>>shift)&(2**i.bits-1);shift+=i.bits;}out.push(v);}return out;
}
/** Truth-table test: each vector is simulated from rest until the circuit settles. */
function combinational(level:Omit<Level,'test'>):(c:Circuit)=>TestResult{
 return c=>{
  const missing=level.outputs.some(o=>o.bits===1?!driverOf(c,o.id,'a'):[0,1,2,3].some(b=>!driverOf(c,o.id,`b${b}`)));
  const rows:Row[]=[];
  for(const v of vectors(level.inputs)){
   const r=simulate(c,[],10000,{initial:sources(level,v)});if(r.oscillating)return {passed:false,rows,total:0,failed:0,problem:'oscillation'};
   const expected=level.spec!(v),actual:Record<string,number|null>={};
   for(const o of level.outputs){if(o.bits===1){const b=r.read(o.id,'a');actual[o.id]=b==='x'?null:b;}else actual[o.id]=busValue(r,o.id);}
   rows.push({inputs:v,expected,actual,ok:level.outputs.every(o=>actual[o.id]===expected[o.id]),settle:r.lastChange});
  }
  const failed=rows.filter(r=>!r.ok).length;
  return {passed:!missing&&failed===0,rows,total:rows.length,failed,problem:missing?'missing_outputs':null};
 };
}
function level(l:Omit<Level,'test'>):Level{return {...l,test:combinational(l)};}

export const LEVELS:Level[]=[
 level({id:'nand-universal',title:L('NAND is universal','只用与非门就够了'),
  goal:L('Using only NAND gates, build NOT A, A AND B and A OR B.','只用与非门（NAND），搭出 NOT A、A AND B 和 A OR B。'),
  hint:L('NAND with both inputs tied to A gives NOT A. AND is NOT of NAND. OR is NAND of the two inverted inputs (De Morgan).','把 NAND 的两个输入都接 A，就得到 NOT A。AND 是 NAND 再取反。OR 是两个取反输入的 NAND（德摩根定律）。'),
  io:[sw('A',40,80),sw('B',40,240),led('NOT',620,60),led('AND',620,160),led('OR',620,260)],palette:['nand'],
  inputs:[{id:'A',bits:1},{id:'B',bits:1}],outputs:[{id:'NOT',bits:1},{id:'AND',bits:1},{id:'OR',bits:1}],
  spec:i=>({NOT:1-i.A,AND:i.A&i.B,OR:i.A|i.B})}),
 level({id:'half-adder',title:L('Half adder','半加器'),goal:L('Add two bits: S is the sum bit, C the carry.','两个 1 位数相加：S 是和，C 是进位。'),
  hint:L('S is 1 when exactly one input is 1 (XOR). C is 1 only when both are (AND).','恰好一个输入为 1 时 S 为 1（异或）。两个都为 1 时 C 才为 1（与）。'),
  io:[sw('A',40,100),sw('B',40,240),led('S',620,100),led('C',620,240)],palette:BASIC,
  inputs:[{id:'A',bits:1},{id:'B',bits:1}],outputs:[{id:'S',bits:1},{id:'C',bits:1}],spec:i=>({S:(i.A+i.B)&1,C:(i.A+i.B)>>1})}),
 level({id:'full-adder',title:L('Full adder','全加器'),goal:L('Add three bits A + B + Cin into S and Cout. Your half adder is available as a packaged part.','三个 1 位数 A + B + Cin 相加，输出 S 和 Cout。你做好的半加器已封装成元件。'),
  hint:L('Two half adders in a row give the sum; OR their two carries for Cout.','两个半加器串联得到和；把两个进位做“或”得到 Cout。'),
  io:[sw('A',40,60),sw('B',40,170),sw('Cin',40,280),led('S',640,110),led('Cout',640,250)],palette:[...BASIC,'half-adder'],
  inputs:[{id:'A',bits:1},{id:'B',bits:1},{id:'Cin',bits:1}],outputs:[{id:'S',bits:1},{id:'Cout',bits:1}],spec:i=>{const t=i.A+i.B+i.Cin;return {S:t&1,Cout:t>>1};}}),
 level({id:'adder-4bit',title:L('4-bit ripple-carry adder','4 位行波进位加法器'),goal:L('Add two 4-bit numbers with four full adders. Watch the carry ripple in the logic analyzer.','用四个全加器把两个 4 位数相加，并在逻辑分析仪里观察进位如何逐级传播。'),
  hint:L('Bit i of A and B goes into full adder i; each Cout feeds the next adder’s Cin. C0 feeds the first Cin; the last Cout is C4.','A、B 的第 i 位接第 i 个全加器；每个 Cout 接下一个全加器的 Cin。C0 接第一个 Cin，最后一个 Cout 就是 C4。'),
  io:[busIn('A',30,40),busIn('B',30,220),sw('C0',30,390),busOut('S',660,80),led('C4',660,330)],palette:['full-adder'],
  inputs:[{id:'A',bits:4},{id:'B',bits:4},{id:'C0',bits:1}],outputs:[{id:'S',bits:4},{id:'C4',bits:1}],spec:i=>{const t=i.A+i.B+i.C0;return {S:t&15,C4:t>>4};}}),
 {id:'counter-2bit',title:L('2-bit counter','2 位计数器'),goal:L('Count 0, 1, 2, 3, 0… on each rising clock edge with D flip-flops.','用 D 触发器在每个时钟上升沿依次计数 0、1、2、3、0……'),
  hint:L('Q0 toggles every edge: D0 = NOT Q0. Q1 toggles when Q0 is 1: D1 = Q1 XOR Q0.','Q0 每个沿翻转：D0 = NOT Q0。Q0 为 1 时 Q1 翻转：D1 = Q1 XOR Q0。'),
  io:[{id:'CLK',type:'clock',x:40,y:160,label:'CLK',fixed:true},led('Q0',640,100),led('Q1',640,240)],palette:['dff','not','xor','and','or'],
  inputs:[],outputs:[{id:'Q0',bits:1},{id:'Q1',bits:1}],test:counterTest},
];
export const RISING_EDGES=[1,2,3,4,5].map(n=>(2*n-1)*CLOCK_HALF_PERIOD);
function counterTest(c:Circuit):TestResult{
 const q0=driverOf(c,'Q0','a'),q1=driverOf(c,'Q1','a');
 const r=simulate(c,[],RISING_EDGES.at(-1)!+CLOCK_HALF_PERIOD-1,{watch:[q0,q1].filter(Boolean) as string[]});
 if(r.oscillating)return {passed:false,rows:[],total:0,failed:0,problem:'oscillation'};
 const at=(k:string|null,t:number):number|null=>{if(!k)return null;let v:Bit='x';for(const [tt,b] of r.waves.get(k)??[])if(tt<=t)v=b;return v==='x'?null:v;};
 const rows=RISING_EDGES.map((e,n)=>{const t=e+CLOCK_HALF_PERIOD-1,count=(n+1)%4,actual={Q0:at(q0,t),Q1:at(q1,t)},expected={Q0:count&1,Q1:count>>1};
  return {inputs:{edge:n+1},expected,actual,ok:actual.Q0===expected.Q0&&actual.Q1===expected.Q1,settle:0};});
 const failed=rows.filter(x=>!x.ok).length;
 return {passed:!!q0&&!!q1&&failed===0,rows,total:rows.length,failed,problem:!q0||!q1?'missing_outputs':null};
}
export const levelById=(id:string)=>LEVELS.find(l=>l.id===id);
export const PACKAGE_UNLOCK:Partial<Record<ComponentType,LevelId>>={'half-adder':'half-adder','full-adder':'full-adder'};

/**
 * Logic-analyzer capture for the adder: settle everything at 0, then at t=STEP_AT switch A=15, B=1, so the
 * carry must ripple through every stage. Returns the watched traces and when each settled.
 */
export const STEP_AT=5;
export function carryCapture(c:Circuit,watch:{label:string;key:string}[]){
 const zero=sources(LEVELS[3],{A:0,B:0,C0:0});
 const stim=[0,1,2,3].flatMap(b=>[{t:STEP_AT,port:{c:'A',port:`b${b}`},value:1 as Bit},{t:STEP_AT,port:{c:'B',port:`b${b}`},value:(b===0?1:0) as Bit}]);
 const settled=simulate(c,[],10000,{initial:zero});
 const r=simulate(c,stim,10000,{initial:settled.values,watch:watch.map(w=>w.key)});
 return {traces:watch.map(w=>{const points=r.waves.get(w.key)!,changes=points.slice(1).filter(p=>p[0]>=STEP_AT);
  return {label:w.label,key:w.key,points,settle:changes.length?changes.at(-1)![0]-STEP_AT:0};}),end:r.lastChange,fullAdderDelay:KINDS['full-adder'].delay};
}
