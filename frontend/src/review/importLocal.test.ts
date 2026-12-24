// @vitest-environment jsdom
import {beforeEach,describe,expect,it,vi} from 'vitest';
import {accountStore} from '../account/state';
import {createMemoryStore} from '../learningTime/store';
import {scopeOf} from '../learningTime/runtime';
import {logKey,outboxKey,readLog,readOutbox,validEvent,type LoopEvent} from './evidence';
import {derivedId,previewImport,runImport} from './importLocal';
import {DAY} from './model';

const now=Date.now(),account={accountId:'11111111-1111-4111-8111-111111111111/22222222-2222-4222-8222-222222222222',generation:3,expiresAt:now+DAY,csrfToken:'synthetic'},scope=scopeOf(account);
const fact=(contentId:string,daysAgo:number,correct=true):LoopEvent=>({id:crypto.randomUUID(),eventVersion:3,eventType:'answer_submitted',occurredAt:now-daysAgo*DAY,payload:{contentId,correct,attempts:1,hintUsed:false}});
const segment=(id:string,daysAgo:number,activeMs=60_000)=>({v:1 as const,id,scope:'anonymous',day:new Date(now-daysAgo*DAY).toISOString().slice(0,10),tz:'UTC',activityId:'pl-stack-heap',subjectId:'cs',kind:'interactive' as const,startedAt:now-daysAgo*DAY-activeMs,endedAt:now-daysAgo*DAY,activeMs});
let sent:LoopEvent[][],server:Set<string>,fail:number|null;
beforeEach(()=>{localStorage.clear();accountStore.setState({state:'authenticated',account,epoch:1});sent=[];server=new Set();fail=null;
 vi.stubGlobal('fetch',vi.fn(async(_url:string,init:RequestInit)=>{const body=JSON.parse(String(init.body));expect(body.generation).toBe(3);sent.push(body.events);
  if(fail!==null&&sent.length>fail)return new Response('{"detail":"unavailable"}',{status:503,headers:{'Content-Type':'application/json'}});
  body.events.forEach((e:LoopEvent)=>server.add(e.id));return new Response(JSON.stringify({version:3,generation:3,receipts:body.events.map((e:LoopEvent)=>e.id)}),{status:200,headers:{'Content-Type':'application/json'}});}));});
const seed=async(facts:LoopEvent[],segments=[segment('seg-aaaaaa',1)])=>{localStorage.setItem(logKey('anonymous'),JSON.stringify(facts));const store=createMemoryStore(()=>now);for(const s of segments)expect(await store.upsert(s)).toBe('created');return store;};

describe('import of signed-out records',()=>{
 it('previews by content without sending anything, and leaves out records the server would refuse',async()=>{
  const store=await seed([fact('pl-stack-heap',2),fact('pl-stack-heap',1),fact('bst',3),fact('bst',70)]),p=await previewImport(scope,now,store);
  expect(p.groups.map(g=>[g.contentId,g.facts.length,g.activeMs])).toEqual([['pl-stack-heap',2,60_000],['bst',1,0]]);expect(p.tooOld).toBe(1);expect(fetch).not.toHaveBeenCalled();
 });
 it('sends only the chosen groups, keeps the local copy and does not queue a second upload',async()=>{
  const facts=[fact('pl-stack-heap',2),fact('bst',3)],store=await seed(facts),before=localStorage.getItem(logKey('anonymous')),p=await previewImport(scope,now,store);
  const r=await runImport(p.groups.filter(g=>g.contentId==='pl-stack-heap'),undefined,store);
  expect(r).toEqual({status:'done',sent:2,total:2});expect(sent.flat().every(e=>validEvent(e))).toBe(true);
  expect(sent.flat().some(e=>e.payload.contentId==='bst')).toBe(false);
  expect(localStorage.getItem(logKey('anonymous'))).toBe(before);expect(await store.all('anonymous')).toHaveLength(1);
  expect(readLog(scope).map(e=>e.id)).toEqual([facts[0].id]);expect(readOutbox(scope)).toEqual([]);expect(localStorage.getItem(outboxKey(scope))).toBeNull();
  const own=await store.all(scope);expect(own).toHaveLength(1);expect(own[0].activeMs).toBe(60_000);
  expect(JSON.parse(localStorage.getItem(`vibelearning.loop-segments.v1:${scope}`)!)).toEqual({[own[0].id]:60_000});
  const next=await previewImport(scope,now,store);expect(next.groups.map(g=>g.contentId)).toEqual(['bst']);expect(next.alreadyImported).toBe(2);
 });
 it('uses the same ids when repeated, even if this browser forgot the first import',async()=>{
  const store=await seed([fact('bst',2)]),p=await previewImport(scope,now,store);await runImport(p.groups,undefined,store);const first=sent.flat();
  localStorage.removeItem(`vibelearning.local-import.v1:${scope}`);sent=[];await runImport((await previewImport(scope,now,store)).groups,undefined,store);
  expect(sent.flat()).toEqual(first);expect(server.size).toBe(2);expect(readLog(scope)).toHaveLength(1);expect(await store.all(scope)).toHaveLength(1);
 });
 it('stops on a failure and continues with the rest next time',async()=>{
  const store=await seed(Array.from({length:90},(_,i)=>fact('bst',1+i/10)),[]);fail=1;
  const r=await runImport((await previewImport(scope,now,store)).groups,undefined,store);expect(r).toEqual({status:'partial',sent:40,total:90});
  fail=null;sent=[];const rest=await previewImport(scope,now,store);expect(rest.groups[0].facts).toHaveLength(50);
  expect(await runImport(rest.groups,undefined,store)).toEqual({status:'done',sent:50,total:50});expect(server.size).toBe(90);
 });
 it('never sends after sign-out or an account switch',async()=>{
  const store=await seed(Array.from({length:50},(_,i)=>fact('bst',1+i/10)),[]),p=await previewImport(scope,now,store);
  const r=await runImport(p.groups,n=>{if(n)accountStore.setState({account:{...account,generation:4}});},store);expect(r.status).toBe('account-changed');expect(sent).toHaveLength(1);
  accountStore.setState({account:null});sent=[];expect((await runImport(p.groups,undefined,store)).status).toBe('signed-out');expect(sent).toHaveLength(0);
 });
 it('derives stable ids that differ per account',async()=>{expect(await derivedId('a')).toBe(await derivedId('a'));expect(await derivedId('a')).not.toBe(await derivedId('b'));expect(await derivedId('a')).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);});
});
