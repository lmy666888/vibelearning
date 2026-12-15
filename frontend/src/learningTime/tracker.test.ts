// @vitest-environment jsdom
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {installLearningTime,JOURNAL_PREFIX,type LearningTimeTracker} from './tracker';
import {createMemoryStore} from './store';
import {createCalendar} from './calendar';
import type {ChannelLike} from './leader';

const T0=Date.parse('2026-12-15T09:00:00+08:00'),S=1000;
const cal=createCalendar('Asia/Shanghai');
let focused=true,visibility:DocumentVisibilityState='visible';
beforeEach(()=>{
 vi.useFakeTimers({now:T0});focused=true;visibility='visible';localStorage.clear();
 vi.spyOn(document,'hasFocus').mockImplementation(()=>focused);
 Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>visibility});
 history.replaceState(null,'','/?demo=local&lab=cs&course=bst&topic=bst');
});
const trackers:LearningTimeTracker[]=[];
afterEach(()=>{for(const t of trackers.splice(0))t.dispose();vi.useRealTimers();vi.restoreAllMocks();});

function bus(){const members=new Set<ChannelLike>();return ()=>{const c:ChannelLike={onmessage:null,postMessage(m){for(const o of members)if(o!==c)o.onmessage?.({data:structuredClone(m)});},close(){members.delete(c);}};members.add(c);return c;};}
function track(store=createMemoryStore(),channel=bus(),id='tab-a'){
 let n=0;const tracker=installLearningTime({win:window,doc:document,store:Promise.resolve(store),calendar:cal,channel,scope:()=>'anonymous',newId:()=>`${id}-${++n}-xxxx`});
 trackers.push(tracker);return {tracker,store};
}
const input=(type='pointerdown')=>window.dispatchEvent(new Event(type));
async function run(ms:number,every=10*S){for(let t=0;t<ms;t+=every){input();await vi.advanceTimersByTimeAsync(Math.min(every,ms-t));}}

describe('learning time tracker wiring (jsdom + fake timers)',()=>{
 it('counts a learning page while the learner interacts, persisting on heartbeats',async()=>{
  const {tracker,store}=track();
  expect(tracker.status().state).toBe('counting');
  await run(45*S);
  const [day]=await store.days('anonymous');
  expect(day.activeMs).toBe(45*S); // the 15 s heartbeat persisted the open segment
  expect(day.bySubject).toEqual({cs:45*S});
 });
 it('pauses on idle and never counts the catalog',async()=>{
  const {tracker,store}=track();
  await vi.advanceTimersByTimeAsync(5*60*S);expect(tracker.status().state).toBe('idle');
  history.pushState(null,'','/catalog');tracker.refresh();await run(30*S);
  window.dispatchEvent(new Event('pagehide'));await vi.advanceTimersByTimeAsync(0);
  expect((await store.days('anonymous'))[0].activeMs).toBe(60*S);
 });
 it('stops when the tab is hidden and journals the open segment synchronously',async()=>{
  const {store}=track();await run(20*S);
  visibility='hidden';document.dispatchEvent(new Event('visibilitychange'));
  const journal=Object.keys(localStorage).filter(k=>k.startsWith(JOURNAL_PREFIX));
  expect(journal).toHaveLength(1);expect(JSON.parse(localStorage.getItem(journal[0])!)[0].activeMs).toBe(20*S);
  await vi.advanceTimersByTimeAsync(60*S);
  expect((await store.days('anonymous'))[0].activeMs).toBe(20*S);
  expect(Object.keys(localStorage).filter(k=>k.startsWith(JOURNAL_PREFIX))).toHaveLength(0); // acknowledged by the store
 });
 it('replays journals left by a closed tab exactly once',async()=>{
  const store=createMemoryStore(()=>Date.now());
  const seg={v:1,id:'dead-tab-1-xxxx',scope:'anonymous',day:'2026-12-15',tz:'Asia/Shanghai',activityId:'bst',subjectId:'cs',kind:'interactive',startedAt:T0-60*S,endedAt:T0-30*S,activeMs:30*S};
  localStorage.setItem(JOURNAL_PREFIX+'dead-tab',JSON.stringify([seg,{...seg,id:'bad',activeMs:-1}]));
  track(store);await vi.advanceTimersByTimeAsync(0);
  track(store,bus(),'tab-b');await vi.advanceTimersByTimeAsync(0);
  expect((await store.days('anonymous'))[0].activeMs).toBe(30*S);
  expect(localStorage.getItem(JOURNAL_PREFIX+'dead-tab')).toBeNull();
 });
 it('deleting data in one tab drops unsaved time in the others (no resurrection on the next heartbeat)',async()=>{
  const store=createMemoryStore(()=>Date.now()),channel=bus();
  const a=track(store,channel,'tab-a');await run(40*S); // persisted at 15 s and 30 s heartbeats
  const b=track(store,channel,'tab-b');a.tracker.refresh();
  await b.tracker.clear('anonymous');await vi.advanceTimersByTimeAsync(0);
  expect(await store.days('anonymous')).toEqual([]);
  b.tracker.dispose();await run(20*S);window.dispatchEvent(new Event('pagehide'));await vi.advanceTimersByTimeAsync(0);
  const [day]=await store.days('anonymous');expect(day.activeMs).toBeLessThanOrEqual(20*S+10*S);
 });
 it('two tabs in one document context share time through leader election, not double counting',async()=>{
  const store=createMemoryStore(),channel=bus();
  const a=track(store,channel,'tab-a');await run(20*S);
  const b=track(store,channel,'tab-b'); // newly opened tab in front claims leadership
  expect(a.tracker.status().state).toBe('follower');expect(b.tracker.status().state).toBe('counting');
  await run(20*S);window.dispatchEvent(new Event('pagehide'));await vi.advanceTimersByTimeAsync(0);
  expect((await store.days('anonymous'))[0].activeMs).toBe(40*S);
 });
});
