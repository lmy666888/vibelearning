/** Transport and routing models: handshake, sliding window with loss, Reno-style congestion control, distance-vector and link-state routing, DNS lookups with caches. */
export class NetworkError extends Error {}
export interface Message {from:string;to:string;sent:number;/** null when the message is lost. */received:number|null;label:string}
/** Three-way handshake; each side acknowledges the other’s initial number + 1. */
export function handshake(client:number,server:number,delay=1):Message[]{
 return [{from:'client',to:'server',sent:0,received:delay,label:`SYN seq=${client}`},{from:'server',to:'client',sent:delay,received:2*delay,label:`SYN+ACK seq=${server} ack=${client+1}`},{from:'client',to:'server',sent:2*delay,received:3*delay,label:`ACK seq=${client+1} ack=${server+1}`}];
}
export interface WindowOptions {packets:number;window:number;/** One-way delay. A packet takes one tick to put on the wire; acknowledgements take none. */delay:number;/** First transmissions of these packets are lost. */lost:readonly number[];timeout:number;mode:'go-back-n'|'selective'}
export interface WindowRun {messages:Message[];finish:number;transmissions:number}
/** Tick-by-tick sender. Go-back-N restarts from the oldest unacknowledged packet on a timeout and its receiver drops out-of-order packets; selective repeat resends only what is missing. */
export function slidingWindow(o:WindowOptions):WindowRun{
 if(![o.packets,o.window,o.delay].every(x=>Number.isInteger(x)&&x>0)||o.timeout<=2*o.delay||o.packets>200)throw new NetworkError('options');
 const messages:Message[]=[],lost=new Set(o.lost),got=new Set<number>(),acked=new Set<number>(),sentAt=new Map<number,number>(),events:{t:number;kind:'data'|'ack';n:number}[]=[];
 let base=0,next=0,t=0,transmissions=0;const again:number[]=[];
 for(;t<100_000;t++){
  for(const e of events.filter(e=>e.t===t)){
   if(e.kind==='data'){let ack=e.n;if(o.mode==='go-back-n'){let have=0;while(got.has(have))have++;if(e.n===have)got.add(e.n);have=0;while(got.has(have))have++;ack=have-1;if(ack<0)continue;}else got.add(e.n);
    events.push({t:t+o.delay,kind:'ack',n:ack});messages.push({from:'receiver',to:'sender',sent:t,received:t+o.delay,label:`ACK ${ack}`});}
   else if(o.mode==='go-back-n')for(let i=0;i<=e.n;i++)acked.add(i);else acked.add(e.n);}
  while(acked.has(base))base++;if(base>=o.packets)return {messages,finish:t,transmissions};
  if(next<base)next=base;
  if(o.mode==='go-back-n'){if(sentAt.has(base)&&next>base&&t-sentAt.get(base)!>=o.timeout)next=base;}
  else for(let i=base;i<next;i++)if(!acked.has(i)&&!again.includes(i)&&t-sentAt.get(i)!>=o.timeout)again.push(i);
  let n:number|undefined;while(again.length&&n===undefined){const x=again.shift()!;if(!acked.has(x))n=x;}
  if(n===undefined&&next<o.packets&&next<base+o.window)n=next++;
  if(n!==undefined){const dropped=lost.delete(n);transmissions++;sentAt.set(n,t);const received=dropped?null:t+1+o.delay;messages.push({from:'sender',to:'receiver',sent:t,received,label:`${n}`});if(received!==null)events.push({t:received,kind:'data',n});}
 }
 throw new NetworkError('did_not_finish');
}
/** Share of time the link is busy without loss: W packets per round trip of 1 + 2·delay ticks. */
export const utilisation=(window:number,delay:number)=>Math.min(1,window/(1+2*delay));

export type CongestionEvent='ack'|'triple-dup'|'timeout';
export interface CongestionRound {round:number;cwnd:number;ssthresh:number;phase:'slow start'|'congestion avoidance';event:CongestionEvent}
/** One entry per round trip, window in segments. Loss happens when the window exceeds `capacity`; rounds in `timeouts` lose everything instead. Reno: halve after three duplicate ACKs, restart from 1 after a timeout. */
export function congestion({rounds,capacity,ssthresh=64,timeouts=[]}:{rounds:number;capacity:number;ssthresh?:number;timeouts?:readonly number[]}):CongestionRound[]{
 let cwnd=1,limit=ssthresh;return Array.from({length:rounds},(_,round)=>{const phase=cwnd<limit?'slow start' as const:'congestion avoidance' as const,event:CongestionEvent=timeouts.includes(round)?'timeout':cwnd>capacity?'triple-dup':'ack',row={round,cwnd,ssthresh:limit,phase,event};
  if(event==='ack')cwnd=phase==='slow start'?Math.min(limit,cwnd*2):cwnd+1;else{limit=Math.max(2,Math.floor(cwnd/2));cwnd=event==='timeout'?1:limit;}return row;});
}
/** Two flows on one link: each adds 1 per round, both multiply by `cut` when together they exceed `capacity`. */
export function shareLink(a:number,b:number,capacity:number,rounds:number,cut=.5):[number,number][]{const out:[number,number][]=[[a,b]];for(let i=0;i<rounds;i++){[a,b]=a+b>capacity?[a*cut,b*cut]:[a+1,b+1];out.push([a,b]);}return out;}

export interface Link {a:string;b:string;cost:number}
export const INFINITY_COST=16;
export type Tables=Record<string,Record<string,{cost:number;via:string|null}>>;
const routers=(links:readonly Link[],extra:readonly string[]=[])=>[...new Set([...extra,...links.flatMap(l=>[l.a,l.b])])].sort();
export function startTables(nodes:readonly string[]):Tables{return Object.fromEntries(nodes.map(n=>[n,Object.fromEntries(nodes.map(d=>[d,{cost:d===n?0:INFINITY_COST,via:null}]))]));}
/** One synchronous exchange: every router recomputes from what its neighbours advertised last round. 16 means unreachable, as in RIP. Poison reverse advertises 16 back to the next hop. */
export function exchange(t:Tables,links:readonly Link[],poison=false):Tables{
 const nodes=Object.keys(t);return Object.fromEntries(nodes.map(n=>{const near=links.flatMap(l=>l.a===n?[{to:l.b,cost:l.cost}]:l.b===n?[{to:l.a,cost:l.cost}]:[]);
  return [n,Object.fromEntries(nodes.map(d=>{if(d===n)return [d,{cost:0,via:null}];let best:{cost:number;via:string|null}={cost:INFINITY_COST,via:null};for(const x of near){const said=poison&&t[x.to][d].via===n?INFINITY_COST:t[x.to][d].cost,c=Math.min(INFINITY_COST,said+x.cost);if(c<best.cost)best={cost:c,via:x.to};}return [d,best];}))];}));
}
export function distanceVector(links:readonly Link[],{from,rounds=50,poison=false,nodes=[]}:{from?:Tables;rounds?:number;poison?:boolean;nodes?:readonly string[]}={}):Tables[]{
 const out=[from??startTables(routers(links,nodes))];for(let i=0;i<rounds;i++){const n=exchange(out.at(-1)!,links,poison);if(JSON.stringify(n)===JSON.stringify(out.at(-1)))break;out.push(n);}return out;
}
/** Dijkstra from one router, one entry per settled node. */
export function linkState(links:readonly Link[],source:string):{node:string;cost:number;via:string|null}[]{
 const best=new Map<string,{cost:number;via:string|null}>([[source,{cost:0,via:null}]]),done:{node:string;cost:number;via:string|null}[]=[];
 for(;;){const next=[...best].filter(([n])=>!done.some(d=>d.node===n)).sort((x,y)=>x[1].cost-y[1].cost||(x[0]<y[0]?-1:1))[0];if(!next)return done;const [node,{cost,via}]=next;done.push({node,cost,via});
  for(const l of links){const to=l.a===node?l.b:l.b===node?l.a:null;if(to&&cost+l.cost<(best.get(to)?.cost??Infinity))best.set(to,{cost:cost+l.cost,via:node});}}
}

export interface Zone {server:string;/** Delegations, longest suffix first when several match. */refer:Record<string,string>;answers:Record<string,{ip:string;ttl:number}>}
export interface DnsStep {ask:string;reply:'referral'|'answer'|'no such name'|'cached';detail:string}
export type DnsCache=Record<string,{value:string;expires:number}>;
const under=(name:string,zone:string)=>name===zone||name.endsWith(`.${zone}`);
/** Iterative lookup by a recursive resolver, starting from the most specific delegation it still remembers. Returns a new cache. */
export function resolve(name:string,zones:Readonly<Record<string,Zone>>,cache:DnsCache,now:number,referTtl=1000):{steps:DnsStep[];ip:string|null;cache:DnsCache}{
 const live:DnsCache=Object.fromEntries(Object.entries(cache).filter(([,v])=>v.expires>now)),hit=live[`A ${name}`];if(hit)return {steps:[{ask:'cache',reply:'cached',detail:hit.value}],ip:hit.value,cache:live};
 const longest=(xs:readonly string[])=>xs.filter(z=>under(name,z)).sort((a,b)=>b.length-a.length)[0];let at='root';const known=longest(Object.keys(live).filter(k=>k.startsWith('NS ')).map(k=>k.slice(3)));if(known)at=live[`NS ${known}`].value;
 const steps:DnsStep[]=[];for(let i=0;i<10;i++){const z=zones[at];if(!z)throw new NetworkError(`no_server:${at}`);const a=z.answers[name];if(a){steps.push({ask:at,reply:'answer',detail:a.ip});live[`A ${name}`]={value:a.ip,expires:now+a.ttl};return {steps,ip:a.ip,cache:live};}
  const d=longest(Object.keys(z.refer));if(!d){steps.push({ask:at,reply:'no such name',detail:name});return {steps,ip:null,cache:live};}steps.push({ask:at,reply:'referral',detail:`${d} → ${z.refer[d]}`});live[`NS ${d}`]={value:z.refer[d],expires:now+referTtl};at=z.refer[d];}
 throw new NetworkError('referral_loop');
}
