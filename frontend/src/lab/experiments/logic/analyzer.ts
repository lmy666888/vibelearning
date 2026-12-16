import {CLOCK_HALF_PERIOD,KINDS,driverOf,simulate,type Bit,type Circuit} from './sim';
import {STEP_AT,carryCapture,levelById,type LevelId} from './levels';
import type {Trace} from './Waveform';

/** Full-adder chain starting at C0, following each Cout into the next Cin. */
export function carryChain(c:Circuit):string[]{
 const chain:string[]=[];let from='C0.y';
 for(let i=0;i<8;i++){const w=c.wires.find(x=>`${x.from.c}.${x.from.port}`===from&&x.to.port==='cin'&&c.components.find(k=>k.id===x.to.c)?.type==='full-adder');if(!w)break;chain.push(w.to.c);from=`${w.to.c}.cout`;}
 return chain;
}
export interface Capture {traces:Trace[];tMax:number;marks:{t:number;label:string}[];settle:number|null;expected:number|null}

/** What the logic analyzer shows for each level. Every trace is recorded by the simulator. */
export function capture(level:LevelId,c:Circuit,inputs:Record<string,number>):Capture{
 if(level==='adder-4bit'){
  const chain=carryChain(c),fa=KINDS['full-adder'].delay;
  if(!chain.length)return {traces:[],tMax:30,marks:[],settle:null,expected:null};
  const cap=carryCapture(c,chain.map((id,i)=>({label:`C${i+1}`,key:`${id}.cout`})));
  const tr=cap.traces.map(t=>({label:t.label,points:t.points}));const last=cap.traces.at(-1)!;
  return {traces:tr,tMax:STEP_AT+chain.length*fa+8,marks:[{t:STEP_AT,label:'A=1111, B=0001'},{t:STEP_AT+last.settle,label:`${last.label} +${last.settle}`}],settle:last.settle,expected:chain.length*fa};
 }
 if(level==='counter-2bit'){
  const watch=[['CLK','CLK.y'],['Q0',driverOf(c,'Q0','a')],['Q1',driverOf(c,'Q1','a')]].filter((x):x is [string,string]=>!!x[1]);
  const r=simulate(c,[],10*CLOCK_HALF_PERIOD,{watch:watch.map(w=>w[1])});
  return {traces:watch.map(([label,k])=>({label,points:r.waves.get(k)!})),tMax:10*CLOCK_HALF_PERIOD,marks:[],settle:null,expected:null};
 }
 // Combinational levels: hold the other inputs, step the first input 0 → 1 and watch the outputs respond.
 const lvl=levelById(level)!,first=lvl.inputs[0].id,initial=new Map<string,Bit>();
 for(const i of lvl.inputs)initial.set(`${i.id}.y`,i.id===first?0:((inputs[i.id]??0)&1) as Bit);
 const settled=simulate(c,[],10000,{initial});
 const outs=lvl.outputs.map(o=>[o.id,driverOf(c,o.id,'a')] as const).filter((x):x is [string,string]=>!!x[1]);
 const r=simulate(c,[{t:STEP_AT,port:{c:first,port:'y'},value:1}],10000,{initial:settled.values,watch:[`${first}.y`,...outs.map(o=>o[1])]});
 const settle=Math.max(0,r.lastChange-STEP_AT);
 return {traces:[{label:first,points:r.waves.get(`${first}.y`)!},...outs.map(([label,k])=>({label,points:r.waves.get(k)!}))],tMax:STEP_AT+Math.max(settle,4)+6,marks:[{t:STEP_AT,label:`${first} ↑`}],settle,expected:null};
}
