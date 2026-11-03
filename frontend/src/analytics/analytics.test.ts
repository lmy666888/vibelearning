import {describe,it,expect,vi} from 'vitest';
import {createAnalytics,noop,localDebug} from './client';
import {acquisition,scopeFor,validateEvent} from './privacy';
import {createActiveSession} from './session';
import {saveFeedback,FEEDBACK_KEY,validFeedback,type Feedback} from '../demo/feedbackState';
const scope=scopeFor('mathDerivatives')!;
const feedback:Feedback={version:1,understanding:'clear',confusing:'none',reuse:'yes',delivery:'local_only'};
describe('closed analytics privacy boundary',()=>{
 it('accepts scoped stable IDs and known event shapes only',()=>{
  expect(validateEvent({name:'concept_opened',data:scope})).toBe(true);
  expect(validateEvent({name:'resource_opened',data:{...scope,resourceId:'3b1b-derivative'}})).toBe(true);
  expect(validateEvent({name:'practice_started',data:{...scope,activityId:'mathDerivatives'}})).toBe(true);
  expect(validateEvent({name:'concept_opened',data:{...scope,labId:'cs'}})).toBe(false);
  expect(validateEvent({name:'resource_opened',data:{...scope,resourceId:'ka-electric-field'}})).toBe(false);
  expect(validateEvent({name:'practice_started',data:{...scope,activityId:'cs'}})).toBe(false);
 });
 it.each(['prompt','response','code','answer','token','email','url','storage','history','ip','latitude'])('rejects extra sensitive %s without forwarding',field=>{
  const capture=vi.fn(),c=createAnalytics({capture});
  expect(c.track('concept_opened',{...scope,[field]:'SYNTHETIC_PRIVATE_SENTINEL'})).toBe(false);expect(capture).not.toHaveBeenCalled();
 });
 it('rejects unknown names, missing data, symbols, accessors, prototype keys and unbounded numbers',()=>{
  for(const x of [null,{name:'unknown',data:{}},{name:'constructor',data:{}},{name:'lab_opened',data:{}},{name:'lab_opened',data:{labId:'https://invalid.test'}},{name:'session_activity_summary',data:{pageOpenSeconds:5,activeSeconds:6,completedActivities:0}},{name:'session_activity_summary',data:{pageOpenSeconds:Infinity,activeSeconds:0,completedActivities:0}},{name:'landing_viewed',data:{source:'direct',[Symbol()]:true}}])expect(validateEvent(x)).toBe(false);
  const getter=vi.fn();expect(validateEvent({name:'lab_opened',data:Object.defineProperty({},'labId',{get:getter,enumerable:true})})).toBe(false);expect(getter).not.toHaveBeenCalled();
 });
 it('sanitizes UTM without carrying raw query, unknown campaigns or duplicated values',()=>{
  expect(acquisition('')).toBe('direct');expect(acquisition('?utm_source=douyin&email=SYNTHETIC')).toBe('douyin');expect(acquisition('?utm_source=instagram')).toBe('instagram');
  expect(acquisition('?utm_source=direct')).toBe('direct');expect(acquisition('?utm_source=private')).toBe('other');expect(acquisition('?utm_source=douyin&utm_source=instagram')).toBe('other');expect(acquisition('x'.repeat(3000))).toBe('other');
 });
 it('noop has no side effect; sync and async provider failures stay isolated',async()=>{
  expect(noop.capture({name:'landing_viewed',data:{source:'direct'}})).toBeUndefined();
  expect(createAnalytics({capture(){throw Error('synthetic failure');}}).track('lab_opened',{labId:'math'})).toBe(false);
  expect(createAnalytics({capture:()=>Promise.reject(Error('synthetic failure'))}).track('lab_opened',{labId:'math'})).toBe(true);await Promise.resolve();
 });
 it('deduplicates semantic events, throttles repeat interactions and bounds event volume',()=>{
  let now=0;const capture=vi.fn(),c=createAnalytics({capture},()=>now);
  c.track('lab_opened',{labId:'math'});c.track('lab_opened',{labId:'math'});expect(capture).toHaveBeenCalledTimes(1);
  for(let i=0;i<50;i++)c.track('experiment_interacted',{...scope,action:'parameter_commit'});expect(capture).toHaveBeenCalledTimes(2);
  now=5000;c.track('experiment_interacted',{...scope,action:'parameter_commit'});expect(capture).toHaveBeenCalledTimes(3);
  for(let i=0;i<500;i++){now+=1000;c.track('tutor_prompt_submitted',{...scope,lengthBucket:'short'});}expect(capture).toHaveBeenCalledTimes(300);
 });
 it('does not retain the caller object or permit a provider to change it',()=>{
  const capture=vi.fn(),c=createAnalytics({capture});const data={...scope};c.track('concept_opened',data);
  expect(capture.mock.calls[0][0].data).not.toBe(data);expect(Object.isFrozen(capture.mock.calls[0][0].data)).toBe(true);
 });
 it('debug inspection is bounded and contains only safe events',()=>{
  const d=localDebug(),c=createAnalytics(d.provider);c.track('tutor_prompt_submitted',{...scope,lengthBucket:'short'});
  expect(JSON.stringify(d.events)).not.toContain('question');expect(d.events).toHaveLength(1);
 });
});
describe('conservative per-document anonymous active time',()=>{
 it('counts no activity from an open or animating page, caps idle and resumes only on a meaningful action',()=>{
  let t=0;const s=createActiveSession(()=>t);t=20000;expect(s.summary()).toEqual({pageOpenSeconds:20,activeSeconds:0,completedActivities:0});
  s.interact();t=90000;expect(s.summary().activeSeconds).toBe(30);s.interact();t=100000;expect(s.summary().activeSeconds).toBe(40);
  expect(s.summary().activeSeconds).toBe(40);s.complete();expect(s.summary().completedActivities).toBe(1);
 });
 it('excludes hidden time and does not resume just from making the tab visible',()=>{
  let t=0;const s=createActiveSession(()=>t);s.interact();t=10000;s.visibility(false);t=100000;s.interact();s.visibility(true);t=120000;expect(s.summary().activeSeconds).toBe(10);
  s.interact();t=125000;expect(s.summary().activeSeconds).toBe(15);
 });
 it('is bounded, monotonic and starts a new anonymous ledger on reload without storage or identity',()=>{
  let t=0;const s=createActiveSession(()=>t,30000,60000);s.interact();t=20000;s.interact();t=40000;s.interact();t=200000;expect(s.summary()).toEqual({pageOpenSeconds:60,activeSeconds:60,completedActivities:0});
  t=100000;expect(s.summary().activeSeconds).toBe(60);expect(createActiveSession(()=>t).summary().activeSeconds).toBe(0);expect(Object.keys(s)).not.toContain('id');
 });
});
describe('local-only fixed-choice feedback',()=>{
 it('saves only the closed envelope, never acknowledges a server and rejects extra answers',()=>{
  const m=new Map<string,string>(),storage={getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>{m.set(k,v);}};
  expect(validFeedback(feedback)).toBe(true);expect(saveFeedback(feedback,storage)).toBe('local_saved');expect(JSON.parse(m.get(FEEDBACK_KEY)!)).toEqual(feedback);
  expect(validFeedback({...feedback,email:'synthetic'})).toBe(false);expect(saveFeedback({...feedback,delivery:'server_received'} as unknown as Feedback,storage)).toBe('blocked');
 });
 it('preserves unknown data and tolerates denied storage',()=>{
  const setItem=vi.fn();expect(saveFeedback(feedback,{getItem:()=>'{"version":99}',setItem})).toBe('blocked');expect(setItem).not.toHaveBeenCalled();
  expect(saveFeedback(feedback,{getItem:()=>{throw Error();},setItem})).toBe('save_failed');
 });
});
