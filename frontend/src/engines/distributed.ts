/** Two-phase commit, logical clocks and checks of small histories against linearizability and sequential consistency. */
import type {Message} from './network';
export class DistributedError extends Error {}
export type TwoPhaseFault='none'|'vote no'|'coordinator stops before deciding'|'coordinator stops after deciding';
export type Outcome='committed'|'aborted'|'blocked';
/** Coordinator C and participants. A participant that voted yes may not decide alone, so losing the coordinator leaves it blocked. */
export function twoPhaseCommit(participants:readonly string[],fault:TwoPhaseFault):{messages:Message[];outcome:Record<string,Outcome>;notes:{t:number;who:string;text:'prepared'|'voted no'|'decided commit'|'decided abort'|'stopped'|'waiting'}[]}{
 if(!participants.length)throw new DistributedError('participants');
 const messages:Message[]=[],notes:ReturnType<typeof twoPhaseCommit>['notes']=[],outcome:Record<string,Outcome>={};
 participants.forEach((p,i)=>{messages.push({from:'C',to:p,sent:0,received:1,label:'PREPARE'});const no=fault==='vote no'&&i===participants.length-1;notes.push({t:1,who:p,text:no?'voted no':'prepared'});messages.push({from:p,to:'C',sent:1,received:2,label:no?'NO':'YES'});outcome[p]=no?'aborted':'blocked';});
 if(fault==='coordinator stops before deciding'){notes.push({t:2,who:'C',text:'stopped'});participants.forEach(p=>notes.push({t:4,who:p,text:'waiting'}));outcome.C='blocked';return {messages,outcome,notes};}
 const commit=fault!=='vote no',word=commit?'COMMIT':'ABORT',end:Outcome=commit?'committed':'aborted';outcome.C=end;notes.push({t:2,who:'C',text:commit?'decided commit':'decided abort'});
 participants.forEach((p,i)=>{if(outcome[p]==='aborted')return;if(fault==='coordinator stops after deciding'&&i>0){notes.push({t:4,who:p,text:'waiting'});return;}messages.push({from:'C',to:p,sent:2,received:3,label:word});outcome[p]=end;});
 if(fault==='coordinator stops after deciding')notes.push({t:2.5,who:'C',text:'stopped'});return {messages,outcome,notes};
}

export interface ClockEvent {id:string;process:string;/** Event whose message this one receives. */receives?:string}
export type Vector=Record<string,number>;
/** Events in an order where every receive comes after its send. */
export function clocks(events:readonly ClockEvent[]):Record<string,{lamport:number;vector:Vector}>{
 const procs=[...new Set(events.map(e=>e.process))],now=new Map(procs.map(p=>[p,{lamport:0,vector:Object.fromEntries(procs.map(q=>[q,0])) as Vector}])),out:Record<string,{lamport:number;vector:Vector}>={};
 for(const e of events){const c=now.get(e.process)!,from=e.receives===undefined?undefined:out[e.receives];if(e.receives!==undefined&&!from)throw new DistributedError(`unknown_send:${e.receives}`);
  const vector=Object.fromEntries(procs.map(q=>[q,Math.max(c.vector[q],from?.vector[q]??0)+(q===e.process?1:0)])),lamport=Math.max(c.lamport,from?.lamport??0)+1;out[e.id]={lamport,vector};now.set(e.process,out[e.id]);}
 return out;
}
export type Relation='before'|'after'|'concurrent'|'same';
export function compare(a:Vector,b:Vector):Relation{const ks=Object.keys(a),le=ks.every(k=>a[k]<=b[k]),ge=ks.every(k=>a[k]>=b[k]);return le&&ge?'same':le?'before':ge?'after':'concurrent';}

export interface HistoryOp {id:string;process:string;kind:'read'|'write';value:number;start:number;end:number}
/** An order of all operations on one register (initially 0) in which every read returns the latest write; null if there is none. `realTime` also forbids reversing operations that did not overlap. */
export function findOrder(ops:readonly HistoryOp[],realTime:boolean):string[]|null{
 if(ops.length>12||ops.some(o=>o.end<=o.start))throw new DistributedError('history');const dead=new Set<string>();
 const must=(a:HistoryOp,b:HistoryOp)=>a.process===b.process?a.end<=b.start:realTime&&a.end<b.start;
 const go=(left:readonly HistoryOp[],value:number):string[]|null=>{if(!left.length)return [];const key=`${left.map(o=>o.id)}|${value}`;if(dead.has(key))return null;
  for(const o of left)if(!left.some(p=>p!==o&&must(p,o))&&(o.kind==='write'||o.value===value)){const rest=go(left.filter(p=>p!==o),o.value);if(rest)return [o.id,...rest];}dead.add(key);return null;};
 return go(ops,0);
}
export const linearization=(ops:readonly HistoryOp[])=>findOrder(ops,true);
export const sequentialOrder=(ops:readonly HistoryOp[])=>findOrder(ops,false);
/** Reads and writes that must overlap in at least one replica: R + W > N. */
export const quorumsOverlap=(n:number,r:number,w:number)=>r+w>n;
/** Every read of `r` replicas after a write reached `w` of `n`: how many of the possible read sets see the write. */
export function quorumReads(n:number,r:number,w:number):{sets:{replicas:number[];fresh:boolean}[];stale:number}{
 if(![n,r,w].every(Number.isInteger)||n<1||n>7||r<1||r>n||w<1||w>n)throw new DistributedError('quorum');const sets:{replicas:number[];fresh:boolean}[]=[];
 for(let m=0;m<2**n;m++){const replicas=Array.from({length:n},(_,i)=>i).filter(i=>m>>i&1);if(replicas.length===r)sets.push({replicas,fresh:replicas.some(i=>i<w)});}return {sets,stale:sets.filter(x=>!x.fresh).length};
}
