import {useEffect,useState,useSyncExternalStore} from 'react';
import {useStore} from 'zustand';
import {accountStore,type Account} from '../account/state';
import {createCalendar} from './calendar';
import {summarize,type Summary} from './aggregate';
import {createIndexedDbStore,createMemoryStore,type TimeStore} from './store';
import {installLearningTime,type LearningTimeTracker,type TrackerStatus} from './tracker';
import type {Segment} from './engine';

/** Account time never mixes with anonymous time, and a new generation (after erasure) starts empty. */
export const scopeOf=(account:Pick<Account,'accountId'|'generation'>|null)=>account?`account:${account.accountId}:${account.generation}`:'anonymous';
const calendar=createCalendar();
let storePromise:Promise<TimeStore>|null=null,tracker:LearningTimeTracker|null=null;
/** IndexedDB when available; otherwise an in-memory store and the UI says nothing is saved. */
export const learningTimeStore=()=>storePromise??=createIndexedDbStore().catch(()=>createMemoryStore());
export function startLearningTime(){
 if(!tracker&&typeof window!=='undefined')tracker=installLearningTime({win:window,doc:document,store:learningTimeStore(),calendar,
  scope:()=>scopeOf(accountStore.getState().account),onScopeChange:listener=>accountStore.subscribe(listener)});
 return tracker;
}
const idle:TrackerStatus={state:'no-context',scope:'anonymous',durable:false,revision:0};
let cached=idle;
const snapshot=()=>{const next=tracker?.status()??idle;if(next.state!==cached.state||next.scope!==cached.scope||next.durable!==cached.durable||next.revision!==cached.revision)cached=next;return cached;};
const subscribe=(listener:()=>void)=>startLearningTime()?.subscribe(listener)??(()=>{});
export const useTrackerStatus=()=>useSyncExternalStore(subscribe,snapshot,()=>idle);

export interface LearningTimeView {summary:Summary;recent:Segment[];durable:boolean;scope:string}
/** Aggregates for the signed-in scope (or anonymous), refreshed whenever any tab writes. */
export function useLearningTime(goalMinutes:number):LearningTimeView|null{
 const account=useStore(accountStore,s=>s.account),scope=scopeOf(account),{revision}=useTrackerStatus();
 const [view,setView]=useState<LearningTimeView|null>(null);
 useEffect(()=>{let alive=true;
  void learningTimeStore().then(async store=>{const [days,recent]=await Promise.all([store.days(scope),store.recent(scope,20)]);
   if(alive)setView({summary:summarize(days,calendar.dayOf(Date.now()),goalMinutes),recent,durable:store.durable,scope});}).catch(()=>{});
  return()=>{alive=false;};
 },[scope,revision,goalMinutes]);
 return view?.scope===scope?view:null;
}
export async function exportLearningTime(scope:string){return (await learningTimeStore()).all(scope);}
export async function clearLearningTime(scope:string){const t=startLearningTime();if(t)await t.clear(scope);else await (await learningTimeStore()).clear(scope,Date.now());}
