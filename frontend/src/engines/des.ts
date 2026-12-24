import {createRng,type Rng} from './random';
import {exponential} from './probability';
/**
 * Discrete-event simulation. Events are plain data in a priority queue ordered by (time, insertion number),
 * so simultaneous events always run in the order they were scheduled. A `Sim` is JSON: save it, resume it, replay it.
 */
export interface SimEvent<P> {time:number;seq:number;type:string;payload:P}
export interface Sim<S,P> {now:number;seq:number;queue:SimEvent<P>[];cancelled:number[];state:S;rng:Rng;processed:number}
export interface Api<P> {now:number;rng:Rng;/** Returns the event's number, for `cancel`. */schedule(delay:number,type:string,payload:P):number;cancel(seq:number):void}
/** Handles one event by changing `state` and scheduling others. */
export type Handler<S,P>=(state:S,event:SimEvent<P>,api:Api<P>)=>void;
export class SimError extends Error {}
const before=(a:SimEvent<unknown>,b:SimEvent<unknown>)=>a.time!==b.time?a.time<b.time:a.seq<b.seq;

function push<P>(q:SimEvent<P>[],e:SimEvent<P>){let i=q.push(e)-1;while(i>0){const p=(i-1)>>1;if(!before(q[i],q[p]))break;[q[i],q[p]]=[q[p],q[i]];i=p;}}
function pop<P>(q:SimEvent<P>[]):SimEvent<P>|undefined{
 const top=q[0],last=q.pop();if(!top||!last)return undefined;if(!q.length)return top;q[0]=last;
 for(let i=0;;){const l=2*i+1,r=l+1;let m=i;if(l<q.length&&before(q[l],q[m]))m=l;if(r<q.length&&before(q[r],q[m]))m=r;if(m===i)return top;[q[i],q[m]]=[q[m],q[i]];i=m;}
}
export function createSim<S,P>(state:S,seed:number,initial:readonly {delay:number;type:string;payload:P}[]):Sim<S,P>{const sim:Sim<S,P>={now:0,seq:0,queue:[],cancelled:[],state,rng:createRng(seed),processed:0};for(const e of initial)schedule(sim,e.delay,e.type,e.payload);return sim;}
export function schedule<S,P>(sim:Sim<S,P>,delay:number,type:string,payload:P):number{if(!(Number.isFinite(delay)&&delay>=0))throw new SimError('delay');const seq=sim.seq++;push(sim.queue,{time:sim.now+delay,seq,type,payload});return seq;}
/** Runs the next event and returns it; undefined when nothing is left. Changes `sim`. */
export function stepSim<S,P>(sim:Sim<S,P>,handle:Handler<S,P>):SimEvent<P>|undefined{
 for(;;){
  const e=pop(sim.queue);if(!e)return undefined;const c=sim.cancelled.indexOf(e.seq);if(c>=0){sim.cancelled.splice(c,1);continue;}
  sim.now=e.time;sim.processed++;handle(sim.state,e,{now:e.time,rng:sim.rng,schedule:(d,t,p)=>schedule(sim,d,t,p),cancel:seq=>{if(sim.queue.some(x=>x.seq===seq)&&!sim.cancelled.includes(seq))sim.cancelled.push(seq);}});return e;
 }
}
/** Runs every event up to and including `until`. Stops early at `maxEvents`, so a model that never goes quiet cannot hang the page; call again to continue. */
export function runSim<S,P>(sim:Sim<S,P>,handle:Handler<S,P>,{until=Infinity,maxEvents=1e6}:{until?:number;maxEvents?:number}={}):'idle'|'until'|'max_events'{
 for(let n=0;n<maxEvents;n++){while(sim.queue.length&&sim.cancelled.includes(sim.queue[0].seq)){const e=pop(sim.queue)!;sim.cancelled.splice(sim.cancelled.indexOf(e.seq),1);}
  if(!sim.queue.length){if(until!==Infinity)sim.now=Math.max(sim.now,until);return 'idle';}if(sim.queue[0].time>until){sim.now=until;return 'until';}stepSim(sim,handle);}
 return 'max_events';
}

/** First-come-first-served queue with c servers: the reference model for this engine, and the basis of the queueing lessons. */
export type Draw={kind:'exponential';mean:number}|{kind:'constant';value:number};
const sample=(g:Rng,d:Draw)=>d.kind==='constant'?d.value:exponential(g,1/d.mean);
export interface QueueState {servers:number;arrival:Draw;service:Draw;/** Arrivals ignored before measuring starts. */warmup:number;busy:number;waiting:{id:number;at:number}[];arrived:number;served:number;measured:number;waitSum:number;systemSum:number;lastChange:number;area:number;measureFrom:number|null}
export type QueuePayload={id:number;at:number};
export function createQueue(o:{servers:number;arrival:Draw;service:Draw;warmup?:number;seed:number}):Sim<QueueState,QueuePayload>{
 if(!Number.isInteger(o.servers)||o.servers<1||[o.arrival,o.service].some(d=>!((d.kind==='constant'?d.value:d.mean)>0)))throw new SimError('queue');
 const s=createSim<QueueState,QueuePayload>({servers:o.servers,arrival:o.arrival,service:o.service,warmup:o.warmup??0,busy:0,waiting:[],arrived:0,served:0,measured:0,waitSum:0,systemSum:0,lastChange:0,area:0,measureFrom:null},o.seed,[]);
 schedule(s,sample(s.rng,o.arrival),'arrive',{id:0,at:0});return s;
}
export const queueHandler:Handler<QueueState,QueuePayload>=(s,e,api)=>{
 if(s.measureFrom!==null)s.area+=(api.now-s.lastChange)*(s.busy+s.waiting.length);s.lastChange=api.now;
 const start=(c:{id:number;at:number})=>{s.busy++;if(c.id>=s.warmup){s.measured++;s.waitSum+=api.now-c.at;}api.schedule(sample(api.rng,s.service),'leave',c);};
 if(e.type==='arrive'){
  const c={id:s.arrived++,at:api.now};if(c.id===s.warmup)s.measureFrom=api.now;
  api.schedule(sample(api.rng,s.arrival),'arrive',{id:s.arrived,at:0});if(s.busy<s.servers)start(c);else s.waiting.push(c);
 }else{s.busy--;s.served++;if(e.payload.id>=s.warmup)s.systemSum+=api.now-e.payload.at;const next=s.waiting.shift();if(next)start(next);}
};
/** Long-run averages so far. Null until something has been measured. */
export function queueAverages(sim:Sim<QueueState,QueuePayload>){const s=sim.state;return s.measured===0||s.measureFrom===null||s.lastChange===s.measureFrom?null:{wait:s.waitSum/s.measured,inSystem:s.area/(s.lastChange-s.measureFrom)};}
/** Exact mean wait in M/M/c (Erlang C) or, for one server and constant service, M/D/1 (Pollaczek–Khinchine). Null when the queue grows without limit. */
export function exactWait(servers:number,arrivalMean:number,service:Draw):number|null{
 const mean=service.kind==='constant'?service.value:service.mean,a=mean/arrivalMean,rho=a/servers;if(rho>=1)return null;
 if(service.kind==='constant'){if(servers!==1)throw new SimError('no_closed_form');return rho*mean/(2*(1-rho));}
 let term=1,sum=1;for(let k=1;k<servers;k++){term*=a/k;sum+=term;}const last=term*a/servers/(1-rho);return last/(sum+last)*mean/(servers*(1-rho));
}
