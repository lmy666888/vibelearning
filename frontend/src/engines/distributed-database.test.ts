import {describe,expect,it} from 'vitest';
import * as R from './raft';
import * as D from './distributed';
import * as B from './database';
import {createRng,integer} from './random';

/** Checked millions of times, so `expect` only runs on a failure. */
const must=(ok:boolean,what:string)=>{if(!ok)expect.fail(what);};
const same=(a:R.Entry,b:R.Entry)=>a.term===b.term&&a.value===b.value;
describe('Raft safety under random faults (figure 3 of the paper)',()=>{
 it('one leader per term, matching logs, and committed entries never change, over 60 fault schedules',()=>{
  let commits=0,leaders=0;
  for(let seed=1;seed<=60;seed++){const c=R.createCluster(seed%2?5:3,seed,seed%3*.05),g=createRng(seed+1000),lead=new Map<number,string>(),done:R.Entry[]=[];let v=0;
   for(let t=0;t<1500;t++){R.tick(c);const n=c.nodes[integer(g,c.nodes.length)];
    if(t%7===0)for(const x of c.nodes)if(x.role==='leader')R.propose(c,x.id,`v${++v}`);
    if(!integer(g,150))R.setUp(c,n.id,!n.up);if(!integer(g,200))R.partition(c,integer(g,2)?[c.nodes.map(x=>x.id)]:[[n.id,c.nodes[0].id],c.nodes.map(x=>x.id).filter(i=>i!==n.id&&i!==c.nodes[0].id)]);
    for(const x of c.nodes){if(x.role==='leader'){must((lead.get(x.term)??x.id)===x.id,`seed ${seed}: two leaders in term ${x.term}`);lead.set(x.term,x.id);}
     for(let i=0;i<x.commit;i++){if(done[i])must(same(x.log[i],done[i]),`seed ${seed} t ${t} ${x.id} entry ${i} changed`);else done[i]={...x.log[i]};}}}
   for(const a of c.nodes)for(const b of c.nodes)for(let i=Math.min(a.log.length,b.log.length)-1,ok=false;i>=0;i--){if(a.log[i].term===b.log[i].term)ok=true;if(ok)must(same(a.log[i],b.log[i]),`seed ${seed}: logs ${a.id} ${b.id} differ at ${i}`);}
   commits+=done.length;leaders+=lead.size;}
  expect(commits).toBeGreaterThan(1000);expect(leaders).toBeGreaterThan(100);
 });
 it('a healthy cluster elects one leader and commits everywhere; a minority cannot commit; healing removes its entries',()=>{
  const c=R.run(R.createCluster(5,7),80),a=R.leader(c)!;R.propose(c,a.id,'x');R.run(c,15);expect(c.nodes.every(n=>n.commit===1)).toBe(true);
  const other=c.nodes.find(n=>n.id!==a.id)!;R.partition(c,[[a.id,other.id],c.nodes.map(n=>n.id).filter(i=>i!==a.id&&i!==other.id)]);R.propose(c,a.id,'lost');R.run(c,100);const b=R.leader(c)!;expect(b.id).not.toBe(a.id);expect(a.commit).toBe(1);R.propose(c,b.id,'y');R.run(c,15);expect(b.commit).toBe(2);
  R.partition(c,[]);R.run(c,80);expect(c.nodes.map(n=>n.log.map(e=>e.value))).toEqual(Array(5).fill(['x','y']));
 });
 it('the same seed replays exactly, also through JSON',()=>{const a=R.run(R.createCluster(5,3,.1),300),b=R.run(R.createCluster(5,3,.1),120);expect(R.run(JSON.parse(JSON.stringify(b)),180)).toEqual(a);expect(()=>R.createCluster(0,1)).toThrow(R.RaftError);});
});
describe('distributed',()=>{
 it('two-phase commit never mixes commit and abort; only a lost coordinator blocks',()=>{
  const o=(f:D.TwoPhaseFault)=>D.twoPhaseCommit(['P1','P2','P3'],f).outcome;for(const f of ['none','vote no','coordinator stops before deciding','coordinator stops after deciding'] as const){const v=new Set(Object.values(o(f)));expect(v.has('committed')&&v.has('aborted')).toBe(false);expect(v.has('blocked')).toBe(f.startsWith('coordinator'));}
  expect(o('coordinator stops after deciding')).toEqual({C:'committed',P1:'committed',P2:'blocked',P3:'blocked'});
 });
 it('vector clocks order events exactly as happened-before does; Lamport clocks only agree one way',()=>{const g=createRng(2);for(let r=0;r<40;r++){const ev:D.ClockEvent[]=[];for(let i=0;i<14;i++){const p='ABC'[integer(g,3)],from=ev.filter(e=>e.process!==p);ev.push({id:`e${i}`,process:p,...(from.length&&integer(g,2)?{receives:from[integer(g,from.length)].id}:{})});}
  const reach=ev.map((_,i)=>new Set([i]));ev.forEach((e,i)=>{const prev=ev.map((x,j)=>j<i&&x.process===e.process).lastIndexOf(true),s=ev.findIndex(x=>x.id===e.receives);for(const p of [prev,s])if(p>=0)for(const q of reach[p])reach[i].add(q);});const c=D.clocks(ev);
  ev.forEach((a,i)=>ev.forEach((b,j)=>{const want=i===j?'same':reach[j].has(i)?'before':reach[i].has(j)?'after':'concurrent';expect(D.compare(c[a.id].vector,c[b.id].vector)).toBe(want);if(want==='before')expect(c[a.id].lamport).toBeLessThan(c[b.id].lamport);}));}});
 it('quorums: some read is stale exactly when R + W ≤ N',()=>{for(let n=1;n<=7;n++)for(let r=1;r<=n;r++)for(let w=1;w<=n;w++)expect(D.quorumReads(n,r,w).stale===0).toBe(D.quorumsOverlap(n,r,w));expect(D.quorumReads(3,1,1)).toMatchObject({stale:2});});
 it('history checker agrees with trying every permutation',()=>{const g=createRng(8),perms=<T,>(x:T[]):T[][]=>x.length?x.flatMap((v,i)=>perms([...x.slice(0,i),...x.slice(i+1)]).map(p=>[v,...p])):[[]];let yes=0,between=0;
  for(let r=0;r<250;r++){const clock:Record<string,number>={A:0,B:0,C:0},ops:D.HistoryOp[]=Array.from({length:5},(_,i)=>{const process='ABC'[integer(g,3)],start=clock[process]+integer(g,3),end=start+1+integer(g,4);clock[process]=end;return {id:`o${i}`,process,kind:integer(g,2)?'write' as const:'read' as const,value:integer(g,3),start,end};});
   const legal=(rt:boolean)=>perms(ops).some(p=>{let v=0;return p.every((o,i)=>{if(p.slice(i+1).some(q=>q.process===o.process?q.end<=o.start:rt&&q.end<o.start))return false;if(o.kind==='write'){v=o.value;return true;}return o.value===v;});});
   const lin=!!D.linearization(ops),seq=!!D.sequentialOrder(ops);expect(lin).toBe(legal(true));expect(seq).toBe(legal(false));if(lin)yes++;if(seq&&!lin)between++;}expect(yes).toBeGreaterThan(10);expect(between).toBeGreaterThan(3);});
});
describe('database',()=>{
 it('B+ tree keeps its invariants for random insertions at orders 3–6',()=>{const g=createRng(4);for(let r=0;r<40;r++){const order=3+r%4;let t=B.emptyTree(order);const keys=new Set<number>();for(let i=0;i<60;i++){const k=integer(g,200);keys.add(k);t=B.insertKey(t,k).tree;}
  expect(B.leafKeys(t)).toEqual([...keys].sort((a,b)=>a-b));for(const k of keys)expect(B.searchTree(t,k).found).toBe(true);expect(B.searchTree(t,999).found).toBe(false);const depth=new Set<number>();
  const walk=(id:number,d:number,lo:number,hi:number)=>{const n=t.nodes[id];expect(n.keys.length).toBeLessThan(order);if(id!==t.root)expect(n.keys.length).toBeGreaterThanOrEqual(Math.floor((order-1)/2));for(const k of n.keys)expect(k>=lo&&k<hi).toBe(true);if(!n.children.length){depth.add(d);return;}expect(n.children.length).toBe(n.keys.length+1);n.children.forEach((c,i)=>walk(c,d+1,i?n.keys[i-1]:lo,n.keys[i]??hi));};walk(t.root,0,-Infinity,Infinity);expect(depth.size).toBe(1);}});
 it('all joins give the same pairs; page counts match the textbook formulas',()=>{const g=createRng(6),mk=(n:number)=>Array.from({length:n},()=>integer(g,40)),l=mk(100),r=mk(60),want=l.flatMap((a,i)=>r.flatMap((b,j)=>a===b?[[i,j]]:[]));for(const k of ['nested loop','block nested loop','hash'] as const)expect(B.join(k,l,r,10,5).pairs).toEqual(want);
  expect(B.join('nested loop',l,r,10,5).pages).toBe(10+10*6);expect(B.join('block nested loop',l,r,10,5).pages).toBe(10+Math.ceil(10/3)*6);expect(B.join('hash',l,r,10,5).pages).toBe(3*16);expect(B.join('hash',l,r,10,8).pages).toBe(16);});
 it('isolation: every serializable outcome equals some serial order; weaker levels do not promise that',()=>{
  const add=(d:number):B.TxOp[]=>[{op:'read',item:'x'},{op:'write',item:'x',value:s=>s.x+d,text:''},{op:'commit'}],leave=(me:string):B.TxOp[]=>[{op:'read',item:'a'},{op:'read',item:'b'},{op:'write',item:me,value:s=>s.a+s.b>1?0:null,text:''},{op:'commit'}];
  const finals=(level:B.Isolation,init:Record<string,number>,txs:B.TxOp[][])=>{const out=new Set<string>();for(const o of B.schedules(txs.map(t=>t.length))){const r=B.runTransactions(level,init,txs,o);if(!r.aborted.length)out.add(JSON.stringify(r.final));}return [...out].sort();};
  const inc=[add(1),add(10)],oncall=[leave('a'),leave('b')];expect(finals('read committed',{x:0},inc)).toEqual(['{"x":10}','{"x":11}','{"x":1}']);expect(finals('snapshot',{x:0},inc)).toEqual(['{"x":11}']);
  expect(finals('snapshot',{a:1,b:1},oncall)).toContain('{"a":0,"b":0}');expect(finals('serializable',{a:1,b:1},oncall)).toEqual(['{"a":0,"b":1}','{"a":1,"b":0}']);expect(B.schedules([3,3])).toHaveLength(20);});
 it('recovery gives exactly the committed state for every crash point and every set of flushed pages',()=>{
  const log:B.LogRecord[]=[{lsn:1,tx:'T1',kind:'update',page:'A',before:100,after:70},{lsn:2,tx:'T2',kind:'update',page:'C',before:5,after:6},{lsn:3,tx:'T1',kind:'update',page:'B',before:20,after:50},{lsn:4,tx:'T1',kind:'commit'},{lsn:5,tx:'T2',kind:'update',page:'A',before:70,after:0},{lsn:6,tx:'T2',kind:'commit'}],start:B.Disk={A:{value:100,lsn:0},B:{value:20,lsn:0},C:{value:5,lsn:0}};
  for(let n=0;n<=6;n++){const seen=log.slice(0,n),done=new Set(seen.filter(r=>r.kind==='commit').map(r=>r.tx)),want={A:100,B:20,C:5} as Record<string,number>;for(const r of seen)if(r.kind==='update'&&done.has(r.tx))want[r.page]=r.after;
   for(let m=0;m<4**3;m++){const disk=structuredClone(start);['A','B','C'].forEach((p,i)=>{const ups=seen.filter(r=>r.kind==='update'&&r.page===p).slice(0,m>>2*i&3);const u=ups.at(-1);if(u?.kind==='update')disk[p]={value:u.after,lsn:u.lsn};});const r=B.recover(seen,disk);expect(Object.fromEntries(Object.entries(r.disk).map(([k,v])=>[k,v.value]))).toEqual(want);}}});
});
