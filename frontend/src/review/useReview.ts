/** Review queue for the current learner: the server's (signed in) or the same model run locally. */
import {hasUnit} from '../unit/units/ids';
import {useEffect,useState} from 'react';
import {useStore} from 'zustand';
import {STATIC} from '../deployment';
import {accountRequest,accountStore} from '../account/state';
import {contentById,contentHref,contentName,type ContentEntry} from '../catalog/taxonomy';
import type {Preferences} from '../settings/preferences';
import {CONCEPTS,currentScope,onEvidence,readLog,toEvidence} from './evidence';
import {fold,recall,schedule,type ReviewItem} from './model';
import {flush} from './upload';

export interface ConceptRow {concept:string;pKnown:number;recall:number;halfLifeHours:number;lastAt:number|null;attempts:number;correct:number}
export interface ShadowRow {concept:string;model:string;failureProbability:number;bktFailureProbability:number;features:number[]}
export interface ReviewView {source:'server'|'local';items:ReviewItem[];concepts:ConceptRow[];shadow:ShadowRow[];now:number;examAt:number|null;note:null|'server_unavailable';pending:number;computedAt:number|null}

/** Start of the exam day in the learner's own time zone. */
export function examAtFrom(p:Pick<Preferences,'goal'|'examDate'>):number|null{
 if(p.goal!=='exam'||!p.examDate)return null;const [y,m,d]=p.examDate.split('-').map(Number);return new Date(y,m-1,d).getTime();
}
export function localReview(scope:string,now:number,examAt:number|null):ReviewView{
 const states=fold(toEvidence(readLog(scope)));
 return {source:'local',items:schedule(states,now,examAt),now,examAt,note:null,pending:0,computedAt:null,shadow:[],
  concepts:Object.values(states).sort((a,b)=>a.concept.localeCompare(b.concept)).map(s=>({concept:s.concept,pKnown:s.pKnown,recall:recall(s,now),halfLifeHours:s.halfLifeHours,lastAt:s.lastAt,attempts:s.attempts,correct:s.correct}))};
}
const CODES=new Set(['recent_mistake','forgetting','low_mastery','exam']);
/** Server JSON is untrusted: keep only well-formed items about known concepts. */
export function parseServer(v:unknown,examAt:number|null):ReviewView|null{
 const b=v as {version?:number;items?:unknown[];concepts?:unknown[];shadow?:unknown[];now?:number;pendingEvidence?:number;computedAt?:number|null};
 if(!b||b.version!==3||!Array.isArray(b.items)||!Array.isArray(b.concepts)||!Number.isSafeInteger(b.now))return null;
 const num=(x:unknown)=>typeof x==='number'&&Number.isFinite(x);
 const items=(b.items as ReviewItem[]).filter(i=>i&&CONCEPTS.has(i.concept)&&num(i.recall)&&num(i.mastery)&&Array.isArray(i.reasons)&&i.reasons.length>0&&i.reasons.every(r=>r&&CODES.has(r.code)));
 const concepts=(b.concepts as ConceptRow[]).filter(c=>c&&CONCEPTS.has(c.concept)&&num(c.pKnown)&&num(c.recall));
 const shadow=(Array.isArray(b.shadow)?b.shadow as ShadowRow[]:[]).filter(r=>r&&CONCEPTS.has(r.concept)&&typeof r.model==='string'&&num(r.failureProbability)&&num(r.bktFailureProbability));
 return {source:'server',items,concepts,shadow,now:b.now!,examAt,note:null,pending:Number(b.pendingEvidence)||0,computedAt:num(b.computedAt)?b.computedAt!:null};
}
export function useReview(examAt:number|null):ReviewView|null{
 const account=useStore(accountStore,s=>s.account);const [view,setView]=useState<ReviewView|null>(null),[tick,setTick]=useState(0);
 useEffect(()=>onEvidence(()=>setTick(t=>t+1)),[]);
 useEffect(()=>{
  let live=true;const scope=currentScope(),local=localReview(scope,Date.now(),examAt);
  if(STATIC||!account){setView(local);return;}
  setView(v=>v??local);
  (async()=>{
   await flush(scope).catch(()=>'retry_later');
   try{const r=await accountRequest<unknown>('/v1/learning/review'+(examAt?`?examAt=${examAt}`:''));const parsed=parseServer(r,examAt);if(live)setView(parsed??{...local,note:'server_unavailable'});}
   catch{if(live)setView({...local,note:'server_unavailable'});}
  })();
  return ()=>{live=false;};
 },[account,examAt,tick]);
 return view;
}
/** Where a review item opens: lessons jump straight to their practice question. */
export function reviewHref(c:ContentEntry){const href=contentHref(c);return href&&(c.player==='lesson'||hasUnit(c.id))?href+'?review=1':href;}
export const conceptEntry=(id:string)=>contentById(id);
export {contentName};
