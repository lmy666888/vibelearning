// @vitest-environment jsdom
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {accountStore} from '../account/state';
import {learningTimeStore} from '../learningTime/runtime';
import {currentScope,readLog,readOutbox,recordLearning,toEvidence,validEvent} from './evidence';
import {flush,queueSegments} from './upload';
import {localReview,parseServer,examAtFrom} from './useReview';
import {reasonText} from './text';
import {reviewStart} from '../interactive/player/LessonPlayer';
import {DAY} from './model';

const A='11111111-1111-4111-8111-111111111111',U='22222222-2222-4222-8222-222222222222';
const signIn=(generation=0)=>accountStore.setState({state:'authenticated',account:{accountId:`${A}/${U}`,generation,expiresAt:0,csrfToken:'csrf'}});
const json=(status:number,body:unknown)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json'}});
beforeEach(()=>{localStorage.clear();sessionStorage.clear();accountStore.setState({state:'anonymous',account:null});});
afterEach(()=>{vi.unstubAllGlobals();});

describe('events v3 evidence',()=>{
 it('records only bounded facts about catalog content, and never queues anonymous facts for upload',()=>{
  expect(recordLearning({eventType:'answer_submitted',contentId:'pl-stack-heap',correct:true,attempts:1,hintUsed:false})).toBe(true);
  expect(recordLearning({eventType:'answer_submitted',contentId:'not-a-concept',correct:true,attempts:1,hintUsed:false})).toBe(false);
  expect(recordLearning({eventType:'answer_submitted',contentId:'pl-stack-heap',correct:true,attempts:21,hintUsed:false})).toBe(false);
  expect(recordLearning({eventType:'experiment_check_passed',contentId:'acid-base-titration',check:'Free text!'})).toBe(false);
  expect(recordLearning({...{eventType:'step_completed',contentId:'pl-stack-heap',step:2},note:'x'} as never)).toBe(false);
  expect(currentScope()).toBe('anonymous');expect(readLog()).toHaveLength(1);expect(readOutbox()).toHaveLength(0);
  signIn();recordLearning({eventType:'prediction_made',contentId:'pl-stack-heap',correct:false,attempts:2});
  expect(readOutbox()).toHaveLength(1);expect(readLog()).toHaveLength(1);           // the account scope starts empty
  expect(readLog('anonymous')).toHaveLength(1);                                     // and anonymous facts stay put
 });
 it('drops tampered storage entries and keeps the log bounded',()=>{
  for(let i=0;i<405;i++)recordLearning({eventType:'step_completed',contentId:'pl-stack-heap',step:i%10});
  expect(readLog()).toHaveLength(400);
  localStorage.setItem('vibelearning.learning-evidence.v1:anonymous',JSON.stringify([...readLog().slice(0,2),{id:'x',eventVersion:3,eventType:'answer_submitted',occurredAt:1,payload:{contentId:'pl-stack-heap'}}]));
  expect(readLog()).toHaveLength(2);
 });
 it('turns answers, predictions and checks into model evidence; steps and time do not move mastery',()=>{
  recordLearning({eventType:'answer_submitted',contentId:'pl-stack-heap',correct:false,attempts:1,hintUsed:true});
  recordLearning({eventType:'experiment_check_passed',contentId:'acid-base-titration',check:'main'});
  recordLearning({eventType:'step_completed',contentId:'pl-stack-heap',step:1});
  expect(toEvidence(readLog()).map(e=>[e.concept,e.kind,e.correct,e.hint])).toEqual([['pl-stack-heap','answer',false,true],['acid-base-titration','check',true,false]]);
  const view=localReview('anonymous',Date.now()+2*DAY,null);
  expect(view.source).toBe('local');expect(view.items.map(i=>i.concept).sort()).toEqual(['acid-base-titration','pl-stack-heap']);
 });
});

describe('upload',()=>{
 it('removes an event only once the server lists it in receipts; retries later on outages; drops on erased generations',async()=>{
  signIn(3);for(let i=0;i<45;i++)recordLearning({eventType:'step_completed',contentId:'pl-stack-heap',step:i%10});
  const bodies:{generation:number;events:{id:string}[]}[]=[];
  vi.stubGlobal('fetch',vi.fn(async(_url:string,init:RequestInit)=>{const b=JSON.parse(String(init.body));bodies.push(b);return json(200,{version:3,generation:3,receipts:b.events.map((e:{id:string})=>e.id)});}));
  expect(await flush()).toBe('uploaded');expect(bodies.map(b=>b.events.length)).toEqual([40,5]);expect(bodies[0].generation).toBe(3);expect(readOutbox()).toHaveLength(0);
  recordLearning({eventType:'step_completed',contentId:'pl-stack-heap',step:1});
  vi.stubGlobal('fetch',vi.fn(async()=>json(503,{detail:{code:'migration_required'}})));
  expect(await flush()).toBe('retry_later');expect(readOutbox()).toHaveLength(1);
  vi.stubGlobal('fetch',vi.fn(async()=>json(410,{detail:{code:'generation_invalidated'}})));
  expect(await flush()).toBe('dropped');expect(readOutbox()).toHaveLength(0);
  accountStore.setState({state:'anonymous',account:null});expect(await flush('anonymous')).toBe('anonymous');
 });
 it('reports learning-time segments once per growth, as time_segment events',async()=>{
  signIn();const scope=currentScope(),store=await learningTimeStore(),now=Date.now(),id=crypto.randomUUID();
  const seg={v:1 as const,id,scope,day:'2026-12-16',tz:'UTC',activityId:'pl-stack-heap',subjectId:'cs',kind:'interactive' as const,startedAt:now-120_000,endedAt:now-60_000,activeMs:60_000};
  await store.upsert(seg);expect(await queueSegments(scope,now)).toBe(1);expect(await queueSegments(scope,now)).toBe(0);
  await store.upsert({...seg,endedAt:now,activeMs:90_000});expect(await queueSegments(scope,now)).toBe(1);
  const events=readOutbox(scope);expect(events.map(e=>(e.payload as {activeMs:number}).activeMs)).toEqual([60_000,90_000]);
  expect(events.every(e=>e.eventType==='time_segment'&&validEvent(e))).toBe(true);
 });
});

describe('review view',()=>{
 it('keeps only well-formed server items about known concepts',()=>{
  const item={concept:'pl-stack-heap',score:1,recall:.4,mastery:.6,halfLifeHours:24,lastAt:1,reasons:[{code:'forgetting',days:3,retention:40}]};
  const v=parseServer({version:3,now:5,items:[item,{...item,concept:'evil'},{...item,reasons:[{code:'trust_me'}]}],concepts:[],shadow:[{concept:'pl-stack-heap',model:'m',failureProbability:.3,bktFailureProbability:.4,features:[]}],pendingEvidence:2,computedAt:null},null)!;
  expect(v.items).toHaveLength(1);expect(v.shadow).toHaveLength(1);expect(v.pending).toBe(2);expect(parseServer({version:2},null)).toBeNull();
 });
 it('explains every reason with the numbers behind it, in both languages',()=>{
  expect(reasonText({code:'forgetting',days:3,retention:55},'zh-CN')).toBe('3 天没练，预计记忆保持率 55%');
  expect(reasonText({code:'forgetting',days:1,retention:70},'en')).toBe('1 day since you practised; estimated recall 70%');
  expect(reasonText({code:'exam',daysToExam:5,retentionAtExam:30},'en')).toContain('Exam in 5 days');
  expect(examAtFrom({goal:'exam',examDate:'2027-01-10'})).toBe(new Date(2027,0,10).getTime());expect(examAtFrom({goal:'daily',examDate:'2027-01-10'})).toBeNull();
 });
 it('?review=1 reopens the first practice question unanswered',()=>{
  const lesson={id:'pl-stack-heap',steps:[{id:'a',kind:'predict',question:{}},{id:'b',kind:'explore'},{id:'c',kind:'practice',question:{}}]} as never;
  const p={step:0,done:true,answers:{a:{choice:'x',attempts:1,firstTryCorrect:true,correct:true},c:{choice:'y',attempts:2,firstTryCorrect:false,correct:true}}};
  expect(reviewStart(lesson,p)).toBe(p);
  history.replaceState(null,'','/interactive/pl-stack-heap?review=1');
  expect(reviewStart(lesson,p)).toEqual({step:2,done:true,answers:{a:p.answers.a}});
 });
});

describe('account check race',()=>{
 it('files a fact recorded before /auth/me settles under the account it settles to',async()=>{
  vi.resetModules();localStorage.clear();
  const state=await import('../account/state');state.accountStore.setState({state:'anonymous',account:null,epoch:0});const ev=await import('./evidence');
  expect(ev.accountSettled()).toBe(false);
  expect(ev.recordLearning({eventType:'answer_submitted',contentId:'pl-stack-heap',correct:true,attempts:1,hintUsed:false})).toBe(true);
  expect(ev.readLog('anonymous')).toHaveLength(0);
  state.accountStore.setState({state:'authenticated',account:{accountId:`${A}/${U}`,generation:0,expiresAt:0,csrfToken:'c'}});
  expect(ev.accountSettled()).toBe(true);
  expect(ev.readOutbox(`account:${A}/${U}:0`)).toHaveLength(1);expect(ev.readLog('anonymous')).toHaveLength(0);
 });
 it('treats an account check that finished before the module loaded as settled',async()=>{
  vi.resetModules();const state=await import('../account/state');state.accountStore.setState({state:'anonymous',account:null,epoch:1});
  expect((await import('./evidence')).accountSettled()).toBe(true);
 });
});
