/**
 * Events v3: one bounded, structured record per learning fact (no free text, answers or pointer data).
 * Every fact goes to the current scope's local log (it feeds the local model, so anonymous learners
 * get the loop too). Signed in, the fact is also queued for upload; anonymous facts
 * leave this browser only through the learner-started import (importLocal.ts).
 */
import contract from '../../../shared/learning-loop-v3.json';
import {taxonomy} from '../catalog/taxonomy';
import {accountStore} from '../account/state';
import {scopeOf} from '../learningTime/runtime';
import type {Evidence} from './model';

export type LoopPayload=
 |{eventType:'step_completed';contentId:string;step:number}
 |{eventType:'prediction_made';contentId:string;correct:boolean;attempts:number}
 |{eventType:'answer_submitted';contentId:string;correct:boolean;attempts:number;hintUsed:boolean}
 |{eventType:'experiment_check_passed';contentId:string;check:string};
export interface LoopEvent {id:string;eventVersion:3;eventType:string;occurredAt:number;payload:Record<string,unknown>}

const L=contract.limits,TOKEN=new RegExp(L.tokenPattern);
export const CONCEPTS=new Set(taxonomy.content.filter(c=>c.availability==='available').map(c=>c.id));
const LOG_LIMIT=400,OUTBOX_LIMIT=500;
export const logKey=(scope:string)=>`vibelearning.learning-evidence.v1:${scope}`;
export const outboxKey=(scope:string)=>`vibelearning.loop-outbox.v1:${scope}`;
export const currentScope=()=>scopeOf(accountStore.getState().account);
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

/** Strict shape check for anything read back from storage. */
export function validEvent(v:unknown,now=Date.now()):v is LoopEvent{
 const e=v as LoopEvent;if(!e||typeof e!=='object'||Object.keys(e).sort().join()!=='eventType,eventVersion,id,occurredAt,payload')return false;
 if(!uuid.test(e.id)||e.eventVersion!==3||!Number.isSafeInteger(e.occurredAt)||e.occurredAt>now+L.futureMs||!e.payload||typeof e.payload!=='object')return false;
 const p=e.payload as Record<string,unknown>,keys=Object.keys(p).sort().join(),c=p.contentId,bool=(x:unknown)=>typeof x==='boolean',count=(x:unknown,max:number,min=1)=>Number.isSafeInteger(x)&&(x as number)>=min&&(x as number)<=max;
 if(e.eventType==='time_segment')return keys==='activeMs,contentId,day,kind,segmentId,startedAt,subjectId'&&uuid.test(String(p.segmentId))&&count(p.activeMs,L.segmentMaxMs)&&(c===null||CONCEPTS.has(c as string));
 if(typeof c!=='string'||!CONCEPTS.has(c))return false;
 switch(e.eventType){
  case 'step_completed':return keys==='contentId,step'&&count(p.step,L.stepMax,0);
  case 'prediction_made':return keys==='attempts,contentId,correct'&&bool(p.correct)&&count(p.attempts,L.attemptsMax);
  case 'answer_submitted':return keys==='attempts,contentId,correct,hintUsed'&&bool(p.correct)&&bool(p.hintUsed)&&count(p.attempts,L.attemptsMax);
  case 'experiment_check_passed':return keys==='check,contentId'&&typeof p.check==='string'&&TOKEN.test(p.check);
  default:return false;
 }
}
function read(key:string):LoopEvent[]{try{const raw=localStorage.getItem(key);if(!raw||raw.length>400_000)return [];const v=JSON.parse(raw);return Array.isArray(v)?v.filter(x=>validEvent(x)):[];}catch{return [];}}
function write(key:string,events:LoopEvent[]){try{localStorage.setItem(key,JSON.stringify(events));return true;}catch{return false;}}
export const readLog=(scope=currentScope())=>read(logKey(scope));
export const readOutbox=(scope=currentScope())=>read(outboxKey(scope));
export function writeOutbox(events:LoopEvent[],scope=currentScope()){write(outboxKey(scope),events.slice(-OUTBOX_LIMIT));}

const listeners=new Set<()=>void>();
export function onEvidence(fn:()=>void){listeners.add(fn);return ()=>{listeners.delete(fn);};}
let uploadHook:(()=>void)|null=null;
export const setUploadHook=(fn:(()=>void)|null)=>{uploadHook=fn;};

/**
 * The account check (/auth/me) runs on every page load. A fact recorded before it settles would be filed
 * as anonymous and never reach the account, so such facts are held and filed once the check settles
 * (or after a short timeout, or when the page is hidden).
 */
const HELD='vibelearning.loop-held.v1';
// This module is often loaded lazily (with a lesson), after the check already ran: any state other than the
// initial one, or a bumped epoch, means it has settled.
let settled=(()=>{const a=accountStore.getState();return a.state!=='anonymous'||a.epoch>0;})();const held:LoopEvent[]=[];
// Facts held when the previous page was left before its account check settled (same tab only).
try{const raw=typeof sessionStorage!=='undefined'?sessionStorage.getItem(HELD):null;if(raw){sessionStorage.removeItem(HELD);const v=JSON.parse(raw);if(Array.isArray(v))held.push(...v.filter(x=>validEvent(x)).slice(0,50));}}catch{/* storage unavailable */}
function settle(){if(settled)return;settled=true;for(const e of held.splice(0))commit(e);}
// The check may have finished before this module loaded. Nothing would call settle() then, so file those facts now.
if(settled)for(const e of held.splice(0))commit(e);
// Leaving a page also breaks off the check, which looks like a server that cannot be reached. Wait a moment before filing the
// facts as anonymous: if the page is really going away, `pagehide` hands them to the next page instead.
accountStore.subscribe(s=>{if(s.state==='unavailable'||s.state==='offline')setTimeout(settle,300);else settle();});
if(typeof window!=='undefined'){setTimeout(settle,8000);window.addEventListener('pagehide',()=>{if(!settled&&held.length)try{sessionStorage.setItem(HELD,JSON.stringify(held));}catch{/* lost with the page */}});}
export const accountSettled=()=>settled;
function commit(event:LoopEvent){
 const scope=currentScope();
 write(logKey(scope),[...readLog(scope),event].slice(-LOG_LIMIT));
 if(scope!=='anonymous'){writeOutbox([...readOutbox(scope),event],scope);uploadHook?.();}
 for(const fn of listeners)fn();
}
/** Record one fact. Returns false (and records nothing) when the fact is outside the contract. */
export function recordLearning(fact:LoopPayload,at=Date.now()):boolean{
 const {eventType,...payload}=fact;const event:LoopEvent={id:crypto.randomUUID(),eventVersion:3,eventType,occurredAt:at,payload};
 if(!validEvent(event))return false;
 if(settled)commit(event);else held.push(event);
 return true;
}
/** Adds facts the server already holds to a scope's local log (no upload). De-duplicated by id, newest kept. */
export function mergeIntoLog(events:readonly LoopEvent[],scope=currentScope()){
 const old=readLog(scope),ids=new Set(old.map(e=>e.id)),fresh=events.filter(e=>!ids.has(e.id));if(!fresh.length)return;
 write(logKey(scope),[...old,...fresh].sort((a,b)=>a.occurredAt-b.occurredAt).slice(-LOG_LIMIT));for(const fn of listeners)fn();
}
export function clearEvidence(scope=currentScope()){try{localStorage.removeItem(logKey(scope));localStorage.removeItem(outboxKey(scope));}catch{/* storage unavailable */}for(const fn of listeners)fn();}

/** Local facts → model evidence (steps and time do not move mastery). */
export function toEvidence(events:readonly LoopEvent[]):Evidence[]{
 return events.flatMap((e):Evidence[]=>{const p=e.payload as {contentId:string;correct?:boolean;hintUsed?:boolean};
  if(e.eventType==='answer_submitted')return [{concept:p.contentId,at:e.occurredAt,correct:!!p.correct,hint:!!p.hintUsed,kind:'answer' as const}];
  if(e.eventType==='prediction_made')return [{concept:p.contentId,at:e.occurredAt,correct:!!p.correct,hint:false,kind:'prediction' as const}];
  if(e.eventType==='experiment_check_passed')return [{concept:p.contentId,at:e.occurredAt,correct:true,hint:false,kind:'check' as const}];
  return [];});
}
