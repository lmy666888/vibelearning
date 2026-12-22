/**
 * Signed-in upload of events v3 (and learning-time segments) through the BFF session.
 * At-least-once with idempotent ids: an event leaves the outbox only after the server lists it in receipts.
 */
import contract from '../../../shared/learning-loop-v3.json';
import {accountRequest,accountStore} from '../account/state';
import {LearningHttpError} from '../sync/http';
import {learningTimeStore} from '../learningTime/runtime';
import {CONCEPTS,currentScope,readOutbox,setUploadHook,validEvent,writeOutbox,type LoopEvent} from './evidence';
import {DAY} from './model';

export type UploadResult='empty'|'uploaded'|'retry_later'|'dropped'|'anonymous'|'busy';
const reportedKey=(scope:string)=>`vibelearning.loop-segments.v1:${scope}`;
let busy=false,timer:ReturnType<typeof setTimeout>|null=null;

/** Segments the server already has (after an import), so they are not queued again. */
export function markReported(segments:readonly {id:string;activeMs:number}[],scope:string){
 if(!segments.length)return;try{const old=JSON.parse(localStorage.getItem(reportedKey(scope))??'{}')??{};for(const s of segments)old[s.id]=Math.max(old[s.id]??0,s.activeMs);localStorage.setItem(reportedKey(scope),JSON.stringify(old));}catch{/* a repeat upload is harmless: the ETL keeps one row per segment */}
}

/** Learning-time segments that grew since they were last reported become `time_segment` events. */
export async function queueSegments(scope=currentScope(),now=Date.now()){
 if(scope==='anonymous')return 0;
 let reported:Record<string,number>={};try{reported=JSON.parse(localStorage.getItem(reportedKey(scope))??'{}')??{};}catch{reported={};}
 const segments=(await (await learningTimeStore()).recent(scope,200)).filter(s=>s.activeMs>0&&now-s.startedAt<contract.limits.pastDays*DAY);
 const fresh:LoopEvent[]=[];
 for(const s of segments){
  if((reported[s.id]??0)>=s.activeMs)continue;
  const e:LoopEvent={id:crypto.randomUUID(),eventVersion:3,eventType:'time_segment',occurredAt:Math.min(now,s.endedAt),
   payload:{segmentId:s.id,day:s.day,contentId:s.activityId&&CONCEPTS.has(s.activityId)?s.activityId:null,subjectId:s.subjectId,kind:s.kind,startedAt:s.startedAt,activeMs:Math.min(s.activeMs,contract.limits.segmentMaxMs)}};
  if(validEvent(e)){fresh.push(e);reported[s.id]=s.activeMs;}
 }
 if(fresh.length){writeOutbox([...readOutbox(scope),...fresh],scope);
  const keep=Object.fromEntries(Object.entries(reported).filter(([id])=>segments.some(s=>s.id===id)));localStorage.setItem(reportedKey(scope),JSON.stringify(keep));}
 return fresh.length;
}

export async function flush(scope=currentScope()):Promise<UploadResult>{
 const account=accountStore.getState().account;
 if(!account||scope==='anonymous')return 'anonymous';
 if(busy)return 'busy';busy=true;
 try{
  await queueSegments(scope).catch(()=>0);
  let sent=false;
  for(let round=0;round<10;round++){
   const pending=readOutbox(scope);if(!pending.length)return sent?'uploaded':'empty';
   const batch=pending.slice(0,contract.limits.batch);
   try{
    const r=await accountRequest<{generation:number;receipts:string[]}>('/v1/learning/v3/events','POST',{version:3,generation:account.generation,events:batch});
    const done=new Set(r.receipts);writeOutbox(readOutbox(scope).filter(e=>!done.has(e.id)),scope);sent=true;
   }catch(e){
    if(e instanceof LearningHttpError&&[409,410,413,422].includes(e.status)){
     // Not retryable: a contract mismatch or an erased generation. Drop this batch instead of looping forever.
     const ids=new Set(batch.map(x=>x.id));writeOutbox(readOutbox(scope).filter(x=>!ids.has(x.id)),scope);return 'dropped';
    }
    return 'retry_later';
   }
  }
  return 'uploaded';
 }finally{busy=false;}
}
/** Debounced background upload; also runs when the account changes or the browser comes back online. */
export function scheduleUpload(delay=1500){if(timer)clearTimeout(timer);timer=setTimeout(()=>{timer=null;void flush();},delay);}
let installed=false;
export function installUploader(){
 if(installed||typeof window==='undefined')return;installed=true;
 setUploadHook(()=>scheduleUpload());
 accountStore.subscribe(s=>{if(s.account)scheduleUpload(500);});
 window.addEventListener('online',()=>scheduleUpload(200));
 if(accountStore.getState().account)scheduleUpload(500);
}
