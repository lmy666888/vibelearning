/**
 * Learner-started import of this browser's signed-out records into the signed-in account.
 * Nothing here runs by itself: the page shows a preview, the learner picks what to send and confirms it is theirs.
 * Idempotent: facts keep their ids, and study-time segments get ids derived from (account, original id), so
 * repeating or resuming an import never counts anything twice. The signed-out copy is only read, never changed.
 */
import contract from '../../../shared/learning-loop-v3.json';
import {accountRequest,accountStore} from '../account/state';
import {LearningHttpError} from '../sync/http';
import {learningTimeStore,scopeOf} from '../learningTime/runtime';
import type {TimeStore} from '../learningTime/store';
import type {Segment} from '../learningTime/engine';
import {CONCEPTS,mergeIntoLog,readLog,validEvent,type LoopEvent} from './evidence';
import {markReported} from './upload';
import {DAY} from './model';

const L=contract.limits;
export interface ImportGroup {contentId:string|null;facts:LoopEvent[];segments:Segment[];activeMs:number;from:number;to:number}
export interface ImportPreview {groups:ImportGroup[];alreadyImported:number;tooOld:number}
export type ImportResult={status:'done'|'partial'|'signed-out'|'account-changed'|'rejected';sent:number;total:number};

const doneKey=(scope:string)=>`vibelearning.local-import.v1:${scope}`;
const DONE_LIMIT=5000;
/** Which local records (by original id) this account already has. Only an optimisation for the preview; the server de-duplicates. */
function readDone(scope:string):Set<string>{try{const v=JSON.parse(localStorage.getItem(doneKey(scope))??'[]');return new Set(Array.isArray(v)?v.filter((x):x is string=>typeof x==='string'&&x.length<120):[]);}catch{return new Set();}}
function addDone(scope:string,marks:string[]){try{localStorage.setItem(doneKey(scope),JSON.stringify([...readDone(scope),...marks].slice(-DONE_LIMIT)));}catch{/* the next preview lists them again; sending again is harmless */}}
const factMark=(e:LoopEvent)=>`f:${e.id}`,segmentMark=(s:Segment)=>`s:${s.id}:${s.activeMs}`;

/** Deterministic UUID (v4 layout) from text. */
export async function derivedId(text:string){
 const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))].map(b=>b.toString(16).padStart(2,'0')).join('');
 return `${h.slice(0,8)}-${h.slice(8,12)}-4${h.slice(13,16)}-${'89ab'[parseInt(h[16],16)%4]}${h.slice(17,20)}-${h.slice(20,32)}`;
}

export async function previewImport(scope:string,now=Date.now(),store?:TimeStore):Promise<ImportPreview>{
 const done=readDone(scope),oldest=now-(L.pastDays-1)*DAY,groups=new Map<string|null,ImportGroup>();let alreadyImported=0,tooOld=0;
 const group=(id:string|null,at:number)=>{let g=groups.get(id);if(!g)groups.set(id,g={contentId:id,facts:[],segments:[],activeMs:0,from:at,to:at});g.from=Math.min(g.from,at);g.to=Math.max(g.to,at);return g;};
 for(const e of readLog('anonymous')){if(done.has(factMark(e)))alreadyImported++;else if(e.occurredAt<oldest)tooOld++;else group(e.payload.contentId as string,e.occurredAt).facts.push(e);}
 for(const s of await (store??await learningTimeStore()).all('anonymous')){if(s.activeMs<=0)continue;
  if(done.has(segmentMark(s)))alreadyImported++;else if(s.startedAt<oldest)tooOld++;
  else{const g=group(s.activityId&&CONCEPTS.has(s.activityId)?s.activityId:null,s.endedAt);g.segments.push(s);g.activeMs+=s.activeMs;}}
 return {groups:[...groups.values()].sort((a,b)=>b.to-a.to),alreadyImported,tooOld};
}

/** Sends the chosen groups in contract-sized batches. Stops at the first failure; running it again continues. */
export async function runImport(groups:readonly ImportGroup[],onProgress:(sent:number,total:number)=>void=()=>{},store?:TimeStore):Promise<ImportResult>{
 const account=accountStore.getState().account,total=groups.reduce((n,g)=>n+g.facts.length+g.segments.length,0);
 if(!account)return {status:'signed-out',sent:0,total};
 const scope=scopeOf(account),same=()=>scopeOf(accountStore.getState().account)===scope,time=store??await learningTimeStore();
 const items:{event:LoopEvent;mark:string;segment?:Segment}[]=groups.flatMap(g=>g.facts.map(e=>({event:e,mark:factMark(e)})));
 for(const g of groups)for(const s of g.segments){
  const id=await derivedId(`segment|${scope}|${s.id}`);
  items.push({mark:segmentMark(s),segment:{...s,id,scope},event:{id:await derivedId(`event|${scope}|${s.id}|${s.activeMs}`),eventVersion:3,eventType:'time_segment',occurredAt:s.endedAt,
   payload:{segmentId:id,day:s.day,contentId:g.contentId,subjectId:s.subjectId,kind:s.kind,startedAt:s.startedAt,activeMs:Math.min(s.activeMs,L.segmentMaxMs)}}});
 }
 const valid=items.filter(x=>validEvent(x.event)).sort((a,b)=>a.event.occurredAt-b.event.occurredAt);let sent=0;onProgress(0,total);
 for(let i=0;i<valid.length;i+=L.batch){
  if(!same())return {status:'account-changed',sent,total};
  const batch=valid.slice(i,i+L.batch);let receipts:Set<string>;
  try{receipts=new Set((await accountRequest<{receipts:string[]}>('/v1/learning/v3/events','POST',{version:3,generation:account.generation,events:batch.map(x=>x.event)})).receipts);}
  catch(e){return {status:e instanceof LearningHttpError&&[409,410,413,422].includes(e.status)?'rejected':'partial',sent,total};}
  const ok=batch.filter(x=>receipts.has(x.event.id));
  // Show the imported facts in this browser's signed-in views too, without queueing them for a second upload.
  if(same()){mergeIntoLog(ok.filter(x=>!x.segment).map(x=>x.event),scope);
   const segments=ok.flatMap(x=>x.segment?[x.segment]:[]);markReported(segments,scope);
   for(const s of segments)await time.upsert(s).catch(()=>'rejected' as const);}
  addDone(scope,ok.map(x=>x.mark));sent+=ok.length;onProgress(sent,total);
  if(ok.length<batch.length)return {status:'partial',sent,total};
 }
 return {status:'done',sent,total};
}
