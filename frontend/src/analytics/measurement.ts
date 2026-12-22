/** Offline projections of the original taxonomy. No collection, storage, identity or transport. */
import type {AnalyticsEvent,EventName} from './events';
import {validateEvent} from './privacy';
export const funnel=Object.freeze(['landing_viewed','lab_opened','experiment_interacted','practice_started','practice_submitted','learning_loop_completed'] satisfies EventName[]);
export interface Observation {session:string;offsetSeconds:number;event:AnalyticsEvent}
export function learningFunnel(records:readonly Observation[]){
 if(records.length>10000)throw Error('measurement_limit');
 const sessions=new Map<string,Observation[]>();
 for(const r of records){
  if(!/^[0-9a-f-]{36}$/.test(r.session)||!Number.isFinite(r.offsetSeconds)||r.offsetSeconds<0||r.offsetSeconds>14400||!validateEvent(r.event))throw Error('invalid_observation');
  const rows=sessions.get(r.session)??[];if(rows.length>=300)throw Error('session_limit');rows.push(r);sessions.set(r.session,rows);
 }
 const counts=funnel.map(()=>0);
 for(const rows of sessions.values()){
  rows.sort((a,b)=>a.offsetSeconds-b.offsetSeconds);let next=0;
  for(const row of rows)if(next<funnel.length&&row.event.name===funnel[next]){counts[next]++;next++;}
 }
 return {unit:'consented-session',window:'single-session-max-4h',sessions:sessions.size,
  stages:funnel.map((event,i)=>({event,reached:counts[i],denominator:counts[0],rate:counts[0]?counts[i]/counts[0]:null})),
  interpretation:'Behavioral funnel, not learning effectiveness or cross-device retention.'};
}
/** Matched binary assessment outcomes only; equivalence/consent are study prerequisites. */
export function pairedChange(pairs:readonly {before:boolean;after:boolean}[]){
 if(pairs.length>100||pairs.some(p=>Object.keys(p).sort().join()!=='after,before'||typeof p.before!=='boolean'||typeof p.after!=='boolean'))throw Error('invalid_pairs');
 return {matchedPairs:pairs.length,meanChange:pairs.length?pairs.reduce((n,p)=>n+Number(p.after)-Number(p.before),0)/pairs.length:null,
  interpretation:'Descriptive paired binary change, not a causal effect or mastery.'};
}
