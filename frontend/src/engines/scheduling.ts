/** CPU scheduling on one processor, every interleaving of short threads, and speed-up laws. Time is in whole ticks. */
export class ScheduleError extends Error {}
export type Policy='fcfs'|'sjf'|'srtf'|'rr';
export interface Job {id:string;arrival:number;burst:number}
export interface Slice {id:string|null;from:number;to:number}
export interface JobResult {id:string;finish:number;turnaround:number;waiting:number;response:number}
/** Ties go to the job that comes first in the list. In round robin, a job arriving at the end of a quantum queues before the job that was just stopped. */
export function runSchedule(jobs:readonly Job[],policy:Policy,quantum=2):{slices:Slice[];jobs:JobResult[];averages:{turnaround:number;waiting:number;response:number}}{
 if(!jobs.length||jobs.some(j=>!Number.isInteger(j.arrival)||j.arrival<0||!Number.isInteger(j.burst)||j.burst<1)||!Number.isInteger(quantum)||quantum<1)throw new ScheduleError('input');
 const left=new Map(jobs.map(j=>[j.id,j.burst])),first=new Map<string,number>(),end=new Map<string,number>(),slices:Slice[]=[],queue:Job[]=[];let t=0,run:Job|null=null,used=0;const known=new Set<string>();
 const admit=()=>{for(const j of jobs)if(j.arrival<=t&&!known.has(j.id)){known.add(j.id);queue.push(j);}};
 while(end.size<jobs.length){
  admit();
  if(run&&policy==='rr'&&used===quantum){queue.push(run);run=null;}
  if(run&&policy==='srtf'&&queue.some(j=>left.get(j.id)!<left.get(run!.id)!)){queue.push(run);run=null;}
  if(!run&&queue.length){let k=0;if(policy==='sjf'||policy==='srtf')for(let i=1;i<queue.length;i++){const d=left.get(queue[i].id)!-left.get(queue[k].id)!;if(d<0||d===0&&jobs.indexOf(queue[i])<jobs.indexOf(queue[k]))k=i;}run=queue.splice(k,1)[0];used=0;if(!first.has(run.id))first.set(run.id,t);}
  const id=run?.id??null,last=slices.at(-1);if(last&&last.id===id&&used>0)last.to=t+1;else slices.push({id,from:t,to:t+1});
  t++;used++;if(run){const l=left.get(run.id)!-1;left.set(run.id,l);if(!l){end.set(run.id,t);run=null;}}
 }
 const out=jobs.map(j=>{const finish=end.get(j.id)!,turnaround=finish-j.arrival;return {id:j.id,finish,turnaround,waiting:turnaround-j.burst,response:first.get(j.id)!-j.arrival};}),avg=(k:'turnaround'|'waiting'|'response')=>out.reduce((s,j)=>s+j[k],0)/out.length;
 return {slices,jobs:out,averages:{turnaround:avg('turnaround'),waiting:avg('waiting'),response:avg('response')}};
}

/** One atomic step of a thread. `cas` writes `register + 1` only if memory still equals `register`, else jumps back to the start. */
export type ThreadOp='load'|'add'|'store'|'cas'|'atomic-add'|'lock'|'unlock';
export const INCREMENTS={plain:['load','add','store'],cas:['load','cas'],atomic:['atomic-add'],lock:['lock','load','add','store','unlock']} as const satisfies Record<string,readonly ThreadOp[]>;
interface World {memory:number;lock:number|null;threads:{pc:number;register:number}[]}
export interface TraceEntry {thread:number;op:ThreadOp;memory:number;registers:number[];/** A failed compare-and-swap. */failed:boolean}
/** null when that thread cannot move (finished, or waiting for the lock). */
function stepThread(w:World,ops:readonly ThreadOp[],i:number):{world:World;failed:boolean}|null{
 const th=w.threads[i],op=ops[th.pc];if(!op||op==='lock'&&w.lock!==null)return null;
 const n:World={memory:w.memory,lock:w.lock,threads:w.threads.map(x=>({...x}))},me=n.threads[i];let failed=false;me.pc++;
 if(op==='load')me.register=n.memory;else if(op==='add')me.register++;else if(op==='store')n.memory=me.register;else if(op==='atomic-add')n.memory++;else if(op==='lock')n.lock=i;else if(op==='unlock')n.lock=null;
 else if(n.memory===me.register)n.memory=me.register+1;else{me.pc=0;failed=true;}
 return {world:n,failed};
}
const world=(threads:number):World=>({memory:0,lock:null,threads:Array.from({length:threads},()=>({pc:0,register:0}))});
export function runOrder(ops:readonly ThreadOp[],threads:number,order:readonly number[]):TraceEntry[]{
 let w=world(threads);return order.map(i=>{const op=ops[w.threads[i]?.pc],r=op&&stepThread(w,ops,i);if(!r)throw new ScheduleError(`thread_cannot_run:${i}`);w=r.world;return {thread:i,op,memory:w.memory,registers:w.threads.map(t=>t.register),failed:r.failed};});
}
/** Number of schedules leading to each final value, with one example schedule each. */
export function allInterleavings(ops:readonly ThreadOp[],threads:number):Map<number,{count:number;example:number[]}>{
 const memo=new Map<string,Map<number,{count:number;example:number[]}>>();
 const go=(w:World):Map<number,{count:number;example:number[]}>=>{const key=JSON.stringify(w),old=memo.get(key);if(old)return old;const out=new Map<number,{count:number;example:number[]}>();let moved=false;
  for(let i=0;i<threads;i++){const r=stepThread(w,ops,i);if(!r)continue;moved=true;for(const [v,x] of go(r.world)){const o=out.get(v);if(o)o.count+=x.count;else out.set(v,{count:x.count,example:[i,...x.example]});}}
  if(!moved)out.set(w.memory,{count:1,example:[]});memo.set(key,out);return out;};
 return go(world(threads));
}
/** Amdahl: fixed work, a fraction `p` of it parallel. */
export const amdahl=(p:number,n:number)=>1/(1-p+p/n);
export const amdahlLimit=(p:number)=>1/(1-p);
/** Gustafson: fixed time; `p` is the parallel share of the time on n processors. */
export const gustafson=(p:number,n:number)=>1-p+p*n;
