/** B+ tree insertion, join algorithms with page counts, transactions at three isolation levels, and write-ahead-log recovery. Small, in memory, deterministic. */
export class DatabaseError extends Error {}
export interface TreeNode {id:number;keys:number[];children:number[]}
export interface Tree {/** Most children of an inner node; a leaf holds at most order − 1 keys. */order:number;root:number;nodes:Record<number,TreeNode>;nextId:number}
export interface InsertResult {tree:Tree;path:number[];splits:{node:number;created:number;separator:number;leaf:boolean}[];grew:boolean}
export const emptyTree=(order:number):Tree=>{if(!Number.isInteger(order)||order<3)throw new DatabaseError('order');return {order,root:0,nextId:1,nodes:{0:{id:0,keys:[],children:[]}}};};
export function searchTree(t:Tree,key:number):{path:number[];found:boolean}{let n=t.nodes[t.root];const path=[n.id];while(n.children.length){n=t.nodes[n.children[n.keys.filter(k=>k<=key).length]];path.push(n.id);}return {path,found:n.keys.includes(key)};}
export function insertKey(tree:Tree,key:number):InsertResult{
 const t=structuredClone(tree),{path,found}=searchTree(t,key),splits:InsertResult['splits']=[];if(found)return {tree:t,path,splits,grew:false};
 let n=t.nodes[path.at(-1)!],grew=false;n.keys=[...n.keys,key].sort((a,b)=>a-b);
 for(let d=path.length-1;n.keys.length>=t.order;d--){
  const mid=Math.floor(n.keys.length/2),leaf=!n.children.length,separator=n.keys[mid],created=t.nextId++;
  // A leaf keeps a copy of the separator, because every key must stay in a leaf; an inner node hands it up.
  t.nodes[created]={id:created,keys:n.keys.slice(leaf?mid:mid+1),children:n.children.slice(mid+1)};n.keys=n.keys.slice(0,mid);n.children=n.children.slice(0,mid+1);splits.push({node:n.id,created,separator,leaf});
  if(d===0){t.root=t.nextId++;t.nodes[t.root]={id:t.root,keys:[separator],children:[n.id,created]};grew=true;break;}
  const p=t.nodes[path[d-1]],at=p.children.indexOf(n.id);p.keys.splice(at,0,separator);p.children.splice(at+1,0,created);n=p;
 }
 return {tree:t,path,splits,grew};
}
export const treeHeight=(t:Tree)=>searchTree(t,-Infinity).path.length;
export const leafKeys=(t:Tree,id=t.root):number[]=>{const n=t.nodes[id];return n.children.length?n.children.flatMap(c=>leafKeys(t,c)):n.keys;};

export type JoinKind='nested loop'|'block nested loop'|'hash';
/** Joins two lists of keys and counts pages fetched. `buffer` pages of memory. The hash join partitions to disk when the smaller side does not fit. */
export function join(kind:JoinKind,left:readonly number[],right:readonly number[],perPage:number,buffer:number):{pairs:[number,number][];pages:number;comparisons:number}{
 if(perPage<1||buffer<3)throw new DatabaseError('buffer');const cut=(x:readonly number[])=>Array.from({length:Math.ceil(x.length/perPage)},(_,i)=>x.slice(i*perPage,(i+1)*perPage).map((k,j)=>[k,i*perPage+j] as const)),L=cut(left),R=cut(right),pairs:[number,number][]=[];let pages=0,comparisons=0;
 if(kind==='hash'){const small=Math.min(L.length,R.length),fits=small<=buffer-2,table=new Map<number,number[]>();pages=(fits?1:3)*(L.length+R.length);for(const p of L)for(const [k,i] of p)table.set(k,[...(table.get(k)??[]),i]);for(const p of R)for(const [k,j] of p)for(const i of table.get(k)??[]){comparisons++;pairs.push([i,j]);}}
 else{const size=kind==='nested loop'?1:buffer-2;for(let b=0;b<L.length;b+=size){const block=L.slice(b,b+size);pages+=block.length;for(const p of R){pages++;for(const q of block)for(const [k,i] of q)for(const [m,j] of p){comparisons++;if(k===m)pairs.push([i,j]);}}}}
 return {pairs:pairs.sort((a,b)=>a[0]-b[0]||a[1]-b[1]),pages,comparisons};
}

export type Isolation='read committed'|'snapshot'|'serializable';
export type TxOp={op:'read';item:string}|{op:'write';item:string;/** New value from what this transaction has read so far. */value:(seen:Readonly<Record<string,number>>)=>number|null;text:string}|{op:'commit'};
export interface TxStep {tx:number;op:'read'|'write'|'commit';item?:string;value?:number|null;result:'ok'|'committed'|'aborted'|'skipped'}
/**
 * Runs operations in the given order (a list of transaction numbers). Reads see the newest committed value (read committed) or the value at the transaction’s first step.
 * Snapshot aborts when another transaction committed a write to the same item meanwhile; serializable also when an item it read was overwritten. A write whose value is null does nothing.
 */
export function runTransactions(level:Isolation,initial:Readonly<Record<string,number>>,txs:readonly (readonly TxOp[])[],order:readonly number[]):{final:Record<string,number>;steps:TxStep[];aborted:number[]}{
 const versions:{at:number;item:string;value:number}[]=Object.entries(initial).map(([item,value])=>({at:0,item,value})),state=txs.map(()=>({pc:0,begin:-1,reads:new Set<string>(),seen:{} as Record<string,number>,writes:{} as Record<string,number>})),steps:TxStep[]=[],aborted:number[]=[];let clock=0;
 const at=(item:string,t:number)=>{const v=versions.filter(v=>v.item===item&&v.at<=t).at(-1);if(!v)throw new DatabaseError(`item:${item}`);return v.value;};
 for(const tx of order){const s=state[tx],o=txs[tx]?.[s?.pc];if(!o)throw new DatabaseError(`order:${tx}`);s.pc++;if(s.begin<0)s.begin=clock;
  if(o.op==='read'){const value=Object.hasOwn(s.writes,o.item)?s.writes[o.item]:at(o.item,level==='read committed'?clock:s.begin);s.seen[o.item]=value;s.reads.add(o.item);steps.push({tx,op:'read',item:o.item,value,result:'ok'});}
  else if(o.op==='write'){const value=o.value(s.seen);if(value!==null)s.writes[o.item]=value;steps.push({tx,op:'write',item:o.item,value,result:value===null?'skipped':'ok'});}
  else{const later=new Set(versions.filter(v=>v.at>s.begin).map(v=>v.item)),bad=level!=='read committed'&&Object.keys(s.writes).some(i=>later.has(i))||level==='serializable'&&Object.keys(s.writes).length>0&&[...s.reads].some(i=>later.has(i));
   if(bad)aborted.push(tx);else{clock++;for(const [item,value] of Object.entries(s.writes))versions.push({at:clock,item,value});}steps.push({tx,op:'commit',result:bad?'aborted':'committed'});}}
 return {final:Object.fromEntries(Object.keys(initial).map(i=>[i,at(i,clock)])),steps,aborted};
}
/** Every way to interleave transactions of the given lengths. */
export function schedules(lengths:readonly number[]):number[][]{if(lengths.every(n=>!n))return [[]];return lengths.flatMap((n,i)=>n?schedules(lengths.map((m,j)=>j===i?m-1:m)).map(r=>[i,...r]):[]);}

export type LogRecord={lsn:number;tx:string;kind:'update';page:string;before:number;after:number}|{lsn:number;tx:string;kind:'commit'};
export interface Disk {[page:string]:{value:number;lsn:number}}
export interface RecoveryStep {phase:'redo'|'undo';lsn:number;action:'applied'|'already on disk';page:string;value:number}
/** Repeats history for every logged update that has not reached its page, then rolls back transactions without a commit record, newest first. */
export function recover(log:readonly LogRecord[],disk:Disk):{disk:Disk;steps:RecoveryStep[];winners:string[];losers:string[]}{
 const d=structuredClone(disk),steps:RecoveryStep[]=[],winners=[...new Set(log.filter(r=>r.kind==='commit').map(r=>r.tx))],losers=[...new Set(log.map(r=>r.tx))].filter(t=>!winners.includes(t));
 for(const r of log)if(r.kind==='update'){const need=d[r.page].lsn<r.lsn;if(need)d[r.page]={value:r.after,lsn:r.lsn};steps.push({phase:'redo',lsn:r.lsn,action:need?'applied':'already on disk',page:r.page,value:r.after});}
 let lsn=log.at(-1)?.lsn??0;for(const r of [...log].reverse())if(r.kind==='update'&&losers.includes(r.tx)){d[r.page]={value:r.before,lsn:++lsn};steps.push({phase:'undo',lsn:r.lsn,action:'applied',page:r.page,value:r.before});}
 return {disk:d,steps,winners,losers};
}
