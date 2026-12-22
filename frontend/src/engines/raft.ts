import {createRng,integer,type Rng} from './random';
/**
 * A tick-based Raft cluster: leader election, log replication and commitment (Ongaro & Ousterhout, figure 2), with crashes, partitions and message loss.
 * The whole cluster is JSON. Not modelled: snapshots, membership changes, client sessions, disk failure.
 */
export type Role='follower'|'candidate'|'leader';
export interface Entry {term:number;value:string}
export interface RaftNode {id:string;up:boolean;role:Role;term:number;votedFor:string|null;log:Entry[];commit:number;votes:string[];timer:number;next:Record<string,number>;match:Record<string,number>}
interface Body {type:'vote?'|'vote'|'append'|'ack';term:number;ok?:boolean;lastIndex?:number;lastTerm?:number;prev?:number;prevTerm?:number;entries?:Entry[];commit?:number;match?:number}
export interface Envelope extends Body {from:string;to:string;at:number}
export interface RaftEvent {t:number;node:string;kind:'timeout'|'leader'|'commit'|'step down'|'crash'|'restart'|'append';detail:string}
export interface Cluster {t:number;nodes:RaftNode[];wire:Envelope[];/** Group number per node; different groups cannot talk. */group:Record<string,number>;loss:number;rng:Rng;events:RaftEvent[]}
export class RaftError extends Error {}
export const HEARTBEAT=5,TIMEOUT_MIN=20,TIMEOUT_SPREAD=20,DELAY=2;
export const majority=(c:Cluster)=>Math.floor(c.nodes.length/2)+1;
const pause=(g:Rng)=>TIMEOUT_MIN+integer(g,TIMEOUT_SPREAD);
export function createCluster(size:number,seed:number,loss=0):Cluster{
 if(!Number.isInteger(size)||size<1||size>9||loss<0||loss>=1)throw new RaftError('options');const rng=createRng(seed),ids=Array.from({length:size},(_,i)=>`N${i+1}`);
 return {t:0,loss,rng,wire:[],events:[],group:Object.fromEntries(ids.map(i=>[i,0])),nodes:ids.map(id=>({id,up:true,role:'follower',term:0,votedFor:null,log:[],commit:0,votes:[],timer:pause(rng),next:{},match:{}}))};
}
const node=(c:Cluster,id:string)=>{const n=c.nodes.find(x=>x.id===id);if(!n)throw new RaftError(`node:${id}`);return n;};
const say=(c:Cluster,n:RaftNode,kind:RaftEvent['kind'],detail:string)=>{c.events.push({t:c.t,node:n.id,kind,detail});};
function send(c:Cluster,from:string,to:string,b:Body){if(c.loss>0&&integer(c.rng,1000)<c.loss*1000)return;c.wire.push({...b,from,to,at:c.t+DELAY});}
function follow(c:Cluster,n:RaftNode,term:number){if(term>n.term){n.term=term;n.votedFor=null;}if(n.role==='leader')say(c,n,'step down',`term ${term}`);n.role='follower';n.votes=[];}
function replicate(c:Cluster,n:RaftNode){for(const p of c.nodes)if(p.id!==n.id){const prev=n.next[p.id];send(c,n.id,p.id,{type:'append',term:n.term,prev,prevTerm:prev?n.log[prev-1].term:0,entries:n.log.slice(prev),commit:n.commit});}n.timer=HEARTBEAT;}
function win(c:Cluster,n:RaftNode){if(n.role==='candidate'&&n.votes.length>=majority(c)){n.role='leader';n.next=Object.fromEntries(c.nodes.map(p=>[p.id,n.log.length]));n.match=Object.fromEntries(c.nodes.map(p=>[p.id,p.id===n.id?n.log.length:0]));say(c,n,'leader',`term ${n.term}, ${n.votes.length} votes`);replicate(c,n);}}
/** A leader commits only entries of its own term by counting copies; earlier entries follow along. */
function advance(c:Cluster,n:RaftNode){for(let i=n.log.length;i>n.commit;i--)if(n.log[i-1].term===n.term&&c.nodes.filter(p=>(n.match[p.id]??0)>=i).length>=majority(c)){n.commit=i;say(c,n,'commit',`${i}: ${n.log[i-1].value}`);break;}}
function receive(c:Cluster,n:RaftNode,m:Envelope){
 if(m.term>n.term)follow(c,n,m.term);const reply=(b:Omit<Body,'term'>)=>send(c,n.id,m.from,{...b,term:n.term});
 if(m.type==='vote?'){const last=n.log.at(-1)?.term??0,fresh=m.lastTerm!>last||m.lastTerm===last&&m.lastIndex!>=n.log.length,ok=m.term===n.term&&(n.votedFor===null||n.votedFor===m.from)&&fresh;if(ok){n.votedFor=m.from;n.timer=pause(c.rng);}reply({type:'vote',ok});}
 else if(m.type==='vote'){if(n.role==='candidate'&&m.term===n.term&&m.ok&&!n.votes.includes(m.from)){n.votes.push(m.from);win(c,n);}}
 else if(m.type==='append'){if(m.term<n.term){reply({type:'ack',ok:false,match:0});return;}
  follow(c,n,m.term);n.timer=pause(c.rng);const prev=m.prev!;if(prev>n.log.length||prev&&n.log[prev-1].term!==m.prevTerm){reply({type:'ack',ok:false,match:Math.min(prev-1,n.log.length)});return;}
  m.entries!.forEach((e,i)=>{const at=prev+i;if(n.log[at]?.term!==e.term){n.log=[...n.log.slice(0,at),{...e}];}});const match=prev+m.entries!.length;if(m.commit!>n.commit)n.commit=Math.max(n.commit,Math.min(m.commit!,match));reply({type:'ack',ok:true,match});}
 else if(n.role==='leader'&&m.term===n.term){if(m.ok){n.match[m.from]=Math.max(n.match[m.from]??0,m.match!);n.next[m.from]=n.match[m.from];advance(c,n);}else n.next[m.from]=Math.max(0,Math.min(n.next[m.from],m.match!));}
}
/** Advances one tick. Changes `c`. */
export function tick(c:Cluster){
 c.t++;const due=c.wire.filter(m=>m.at<=c.t);c.wire=c.wire.filter(m=>m.at>c.t);
 for(const m of due){const n=node(c,m.to);if(n.up&&node(c,m.from).up&&c.group[m.from]===c.group[m.to])receive(c,n,m);}
 for(const n of c.nodes){if(!n.up||--n.timer>0)continue;if(n.role==='leader'){replicate(c,n);continue;}
  n.role='candidate';n.term++;n.votedFor=n.id;n.votes=[n.id];n.timer=pause(c.rng);say(c,n,'timeout',`term ${n.term}`);for(const p of c.nodes)if(p.id!==n.id)send(c,n.id,p.id,{type:'vote?',term:n.term,lastIndex:n.log.length,lastTerm:n.log.at(-1)?.term??0});win(c,n);}
}
export function run(c:Cluster,ticks:number){for(let i=0;i<ticks;i++)tick(c);return c;}
/** The leader with the highest term that is running, if any. A cut-off old leader may still think it leads. */
export const leader=(c:Cluster)=>c.nodes.filter(n=>n.up&&n.role==='leader').sort((a,b)=>b.term-a.term)[0]as RaftNode|undefined;
/** Gives a value to one node. Only a node that believes it is the leader takes it. */
export function propose(c:Cluster,id:string,value:string):boolean{const n=node(c,id);if(!n.up||n.role!=='leader')return false;n.log.push({term:n.term,value});n.match[n.id]=n.log.length;say(c,n,'append',value);advance(c,n);replicate(c,n);return true;}
/** Term, vote and log are on disk and survive; the rest is forgotten. */
export function setUp(c:Cluster,id:string,up:boolean){const n=node(c,id);if(n.up===up)return;n.up=up;n.role='follower';n.votes=[];n.commit=0;n.timer=pause(c.rng);say(c,n,up?'restart':'crash','');}
export function partition(c:Cluster,groups:readonly (readonly string[])[]){c.nodes.forEach(n=>{c.group[n.id]=Math.max(0,groups.findIndex(g=>g.includes(n.id)));});}
