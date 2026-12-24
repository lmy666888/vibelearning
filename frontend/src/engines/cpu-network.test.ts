import {describe,expect,it} from 'vitest';
import * as P from './cpu';
import * as S from './scheduling';
import * as N from './network';
import {createRng,integer} from './random';

describe('cache, predictors, pipeline',()=>{
 it('matrix walks miss as often as counting lines predicts',()=>{
  const c={sets:8,ways:2,lineBytes:64},walk=(o:'row'|'column'|'block',n=32)=>P.runCache(c,P.matrixWalk(n,o,8,8).map(x=>x.address),false).misses;
  expect(walk('row')).toBe(32*32/8);expect(walk('column')).toBe(32*32);
  expect(P.averageAccess(.05,1,100)).toBeCloseTo(6,12);expect(new Set(P.matrixWalk(6,'block',8,4).map(x=>x.address)).size).toBe(36);
 });
 it('fully associative LRU agrees with stack distances (Mattson) on random traces',()=>{
  const g=createRng(3);for(let r=0;r<30;r++){const trace=Array.from({length:200},()=>integer(g,12)),ways=1+integer(g,8);let hits=0;trace.forEach((x,i)=>{const p=trace.lastIndexOf(x,i-1);if(i&&p>=0&&new Set(trace.slice(p,i)).size<=ways)hits++;});expect(P.runCache({sets:1,ways,lineBytes:1},trace).hits).toBe(hits);}
 });
 it('direct-mapped conflict: two lines in one set evict each other, two ways fix it',()=>{const t=[0,128,0,128,0,128];expect(P.runCache({sets:2,ways:1,lineBytes:64},t).misses).toBe(6);expect(P.runCache({sets:2,ways:2,lineBytes:64},t).misses).toBe(2);});
 it('a loop branch taken 9 times then not: one-bit misses twice per run, two-bit once',()=>{const loop=Array.from({length:50},(_,i)=>i%10!==9);const w=(k:P.Predictor)=>P.predictBranches(k,loop,3).wrong;expect(w('two-bit')).toBe(5);expect(w('one-bit')).toBe(9);expect(w('always')).toBe(5);});
 it('pipeline: textbook stall counts for a load followed by its use',()=>{
  const code:P.PipeInstr[]=[{text:'lw r1',kind:'load',dst:'r1',src:['r2']},{text:'add r3',kind:'alu',dst:'r3',src:['r1','r4']},{text:'sub r5',kind:'alu',dst:'r5',src:['r3','r1']}];
  expect(P.pipeline(code,true)).toMatchObject({stalls:1,cycles:8});expect(P.pipeline(code,false)).toMatchObject({stalls:4,cycles:11});
  expect(P.pipeline(code.map(c=>({...c,src:[]})),false)).toMatchObject({stalls:0,cycles:7});
  for(const r of P.pipeline(code,false).rows)expect(r.stages.slice(-3)).toEqual(['EX','MEM','WB']);
 });
});
describe('scheduling and threads',()=>{
 it('Gantt charts worked by hand',()=>{
  const j=(xs:[string,number,number][])=>xs.map(([id,arrival,burst])=>({id,arrival,burst})),a=(x:S.Job[],p:S.Policy,q?:number)=>S.runSchedule(x,p,q).averages.waiting;
  const three=j([['A',0,24],['B',0,3],['C',0,3]]);expect(a(three,'fcfs')).toBe(17);expect(a(three,'sjf')).toBe(3);expect(a(three,'rr',4)).toBeCloseTo(17/3,12);
  const four=j([['A',0,8],['B',1,4],['C',2,9],['D',3,5]]);expect(a(four,'srtf')).toBe(6.5);expect(a(four,'sjf')).toBe(7.75);
  expect(S.runSchedule(j([['A',2,1]]),'fcfs').slices).toEqual([{id:null,from:0,to:2},{id:'A',from:2,to:3}]);
 });
 it('no policy loses work, and SRTF has the least mean waiting time',()=>{const g=createRng(9);for(let r=0;r<200;r++){const jobs=Array.from({length:4},(_,i)=>({id:'ABCD'[i],arrival:integer(g,6),burst:1+integer(g,6)})),all=(['fcfs','sjf','srtf','rr'] as const).map(p=>S.runSchedule(jobs,p));for(const x of all)for(const j of jobs)expect(x.slices.filter(s=>s.id===j.id).reduce((s,y)=>s+y.to-y.from,0)).toBe(j.burst);const best=all[2].averages.waiting;for(const x of all)expect(best).toBeLessThanOrEqual(x.averages.waiting+1e-12);}});
 it('two plain increments: 20 schedules, only 2 of them give 2',()=>{const r=S.allInterleavings(S.INCREMENTS.plain,2);expect([...r].map(([v,x])=>[v,x.count]).sort()).toEqual([[1,18],[2,2]]);for(const [v,x] of r)expect(S.runOrder(S.INCREMENTS.plain,2,x.example).at(-1)!.memory).toBe(v);});
 it('atomic, compare-and-swap and locked increments always give the right count',()=>{for(const k of ['atomic','cas','lock'] as const)for(const n of [2,3])expect([...S.allInterleavings(S.INCREMENTS[k],n).keys()],k).toEqual([n]);});
 it('speed-up laws',()=>{expect(S.amdahl(.95,20)).toBeCloseTo(10.2564,4);expect(S.amdahlLimit(.95)).toBeCloseTo(20,10);expect(S.gustafson(.95,20)).toBeCloseTo(19.05,12);expect(S.amdahl(.5,1)).toBe(1);});
});
describe('network',()=>{
 it('without loss the window model keeps the link busy as the formula says',()=>{for(const [w,d] of [[1,4],[4,4],[9,4],[12,4]]){const n=180,r=N.slidingWindow({packets:n,window:w,delay:d,lost:[],timeout:20,mode:'selective'});expect(r.transmissions).toBe(n);expect(n/r.finish).toBeCloseTo(N.utilisation(w,d),1);}});
 it('one loss: selective repeat resends one packet, go-back-N the rest of the window; both deliver everything',()=>{
  const o={packets:12,window:4,delay:3,lost:[2],timeout:8},s=N.slidingWindow({...o,mode:'selective'}),g=N.slidingWindow({...o,mode:'go-back-n'});expect(s.transmissions).toBe(13);expect(g.transmissions).toBe(16);expect(g.finish).toBeGreaterThanOrEqual(s.finish);
  for(const r of [s,g])for(let i=0;i<12;i++)expect(r.messages.some(m=>m.label===String(i)&&m.received!==null)).toBe(true);expect(()=>N.slidingWindow({...o,timeout:6,mode:'selective'})).toThrow(N.NetworkError);
 });
 it('Reno: doubling, +1, halving, restart',()=>{const r=N.congestion({rounds:14,capacity:18,ssthresh:16,timeouts:[10]});expect(r.map(x=>x.cwnd)).toEqual([1,2,4,8,16,17,18,19,9,10,11,1,2,4]);expect(r[7].event).toBe('triple-dup');expect(r[11].ssthresh).toBe(5);});
 it('AIMD converges to a fair share; without the multiplicative cut the gap never closes',()=>{const gap=(c:number)=>{const [a,b]=N.shareLink(1,41,50,400,c).at(-1)!;return Math.abs(a-b);};expect(gap(.5)).toBeLessThan(.1);expect(gap(1)).toBe(40);});
 it('distance vector agrees with Dijkstra and Floyd–Warshall on random networks',()=>{const g=createRng(5);for(let r=0;r<60;r++){const ns=[...'ABCDEF'],links:N.Link[]=[];ns.forEach((a,i)=>ns.slice(i+1).forEach(b=>{if(integer(g,2))links.push({a,b,cost:1+integer(g,4)});}));if(!links.length)continue;
  const d=Object.fromEntries(ns.map(a=>[a,Object.fromEntries(ns.map(b=>[b,a===b?0:Infinity]))])) as Record<string,Record<string,number>>;for(const l of links)d[l.a][l.b]=d[l.b][l.a]=l.cost;for(const k of ns)for(const a of ns)for(const b of ns)d[a][b]=Math.min(d[a][b],d[a][k]+d[k][b]);
  const t=N.distanceVector(links,{nodes:ns}).at(-1)!;for(const a of ns){const ls=N.linkState(links,a);for(const b of ns){expect(t[a][b].cost).toBe(Math.min(16,d[a][b]));expect(ls.find(x=>x.node===b)?.cost??Infinity).toBe(d[a][b]);}}}});
 it('count to infinity after a failure; poison reverse fixes the two-router loop',()=>{const line=[{a:'A',b:'B',cost:1},{a:'B',b:'C',cost:1}],ok=N.distanceVector(line).at(-1)!,after=(poison:boolean)=>N.distanceVector(line.slice(0,1),{from:ok,poison});const bad=after(false),good=after(true);expect(bad.slice(1,4).map(t=>t.B.C.cost)).toEqual([3,3,5]);expect(bad.at(-1)!.A.C.cost).toBe(16);expect(bad.length).toBeGreaterThan(12);expect(good.length).toBeLessThanOrEqual(3);});
 it('DNS: root, top level, authoritative; then the cache answers; then only the last server is asked',()=>{
  const z:Record<string,N.Zone>={root:{server:'root',refer:{example:'tld'},answers:{}},tld:{server:'tld',refer:{'shop.example':'auth'},answers:{}},auth:{server:'auth',refer:{},answers:{'www.shop.example':{ip:'192.0.2.7',ttl:60}}}};
  const a=N.resolve('www.shop.example',z,{},0),b=N.resolve('www.shop.example',z,a.cache,30),c=N.resolve('www.shop.example',z,a.cache,61),d=N.resolve('x.shop.example',z,a.cache,1);
  expect(a.steps.map(s=>s.ask)).toEqual(['root','tld','auth']);expect(b.steps.map(s=>s.reply)).toEqual(['cached']);expect(c.steps.map(s=>s.ask)).toEqual(['auth']);expect(c.ip).toBe('192.0.2.7');expect(d.ip).toBeNull();
 });
 it('handshake numbers',()=>{expect(N.handshake(100,300).map(m=>m.label)).toEqual(['SYN seq=100','SYN+ACK seq=300 ack=101','ACK seq=101 ack=301']);});
});
