import {checkpointAnswer} from './checkpoint';
import {useCallback,useEffect,useRef,useState} from 'react';
import {useStore} from 'zustand';
import {accountStore,accountRequest,refreshAccount,type Progress} from './state';
import {createAccountQueue,type LearningFact} from '../sync/queue';
import {LearningHttpError} from '../sync/http';
export const emptyProgress=(id:string):Progress=>({activity_id:id,content_revision:'1',assessment_revision:'1',stage:0,completed_stages:[],prediction_attempts:0,practice_attempts:0,prediction_correct:false,practice_correct:false,explored:false,completed:false,checkpoint:{},revision:0,last_activity_at:0});
interface Dashboard {generation:number;progress:Progress[]}
type Ack={version:number;generation:number;revision:number;progress:Progress;receipts:{id:string;sequence:number}[]};
export function useAccountLearning(id:string){
 const {account,epoch}=useStore(accountStore),[progress,setProgress]=useState(()=>emptyProgress(id)),[status,setStatus]=useState('loading'),[ready,setReady]=useState(false),[pending,setPending]=useState(0),[error,setError]=useState('');
 const queue=useRef<ReturnType<typeof createAccountQueue>|null>(null),busy=useRef(false),alive=useRef(true),retry=useRef(0),timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined),baseline=useRef<Progress>(emptyProgress(id)),tick=useRef<()=>Promise<void>>(async()=>{});
 const valid=()=>alive.current&&epoch===accountStore.getState().epoch&&account?.accountId===accountStore.getState().account?.accountId&&account?.generation===accountStore.getState().account?.generation&&accountStore.getState().state!=='signing-out';
 const project=useCallback((base:Progress,events:LearningFact[])=>{const p=structuredClone(base);for(const e of events){const x=e.payload;
 if(x.checkpoint)p.checkpoint=x.checkpoint;
 if(e.eventType==='stage_completed')p.stage=x.stage??0;
 if(e.eventType==='exploration_observed')p.explored=true;
 if(e.eventType==='lesson_completed')p.completed=true;
 // Numerical results remain provisional until independently acknowledged by the backend.
 if(e.eventType==='prediction_submitted'){p.prediction_attempts++;try{const n=checkpointAnswer(id,x.checkpoint!,false);p.prediction_correct||=Number.isFinite(n)&&Math.abs(n-x.answer!)<=1e-6*Math.max(1,Math.abs(n));}catch{/* unavailable model */}}
 if(e.eventType==='practice_submitted'){p.practice_attempts++;try{const n=checkpointAnswer(id,x.checkpoint!,true);p.practice_correct||=Number.isFinite(n)&&Math.abs(n-x.answer!)<=1e-6*Math.max(1,Math.abs(n));}catch{/* unavailable model */}}
 }return p;},[id]);
 useEffect(()=>{
  alive.current=true;baseline.current=emptyProgress(id);setReady(false);setStatus('loading');setProgress(emptyProgress(id));
  if(!account)return;
  try{queue.current=createAccountQueue(account.accountId,account.generation,id,localStorage);setPending(queue.current.snapshot().events.length);}catch{setStatus('storage-error');setError('queue_unavailable');return;}
  const refresh=async()=>{try{const data=await accountRequest<Dashboard>('/v1/learning/progress/'+id);if(!valid())return;
   if(data.generation!==account.generation){setStatus('generation-conflict');return;}
   baseline.current=data.progress[0]??emptyProgress(id);if(queue.current!.snapshot().revision===0)queue.current!.rebase(0,baseline.current.revision);setProgress(project(baseline.current,queue.current!.snapshot().events));setReady(true);setStatus(queue.current!.snapshot().events.length?'pending':'server-acknowledged');void tick.current();
   }catch{if(valid()){setStatus('unavailable');setError('server_state_required');}}};
  tick.current=async()=>{
   const q=queue.current;if(!q||busy.current||!valid())return;
   if(!navigator.onLine){setStatus('pending');return;}
   const s=q.snapshot();if(!s.events.length)return;busy.current=true;let blocked=false;setStatus('syncing');
   try{await accountRequest('/v1/learning/sessions','POST',{version:2,sessionId:s.sessionId,generation:s.generation,activityId:id,contentRevision:'1',assessmentRevision:'1'});if(!valid())return;
    const events=s.events.slice(0,2);const ack=await accountRequest<Ack>('/v1/learning/events','POST',{version:2,sessionId:s.sessionId,generation:s.generation,expectedRevision:s.revision,progressRevision:s.progressRevision,events});if(!valid())return;
    try{q.acknowledge(ack,events);}catch{blocked=true;setStatus('storage-error');setError('ack_storage_failed');return;}baseline.current=ack.progress;setProgress(project(ack.progress,q.snapshot().events));setPending(q.snapshot().events.length);setStatus(q.snapshot().events.length?'pending':'server-acknowledged');retry.current=0;
   }catch(e){if(!valid())return;
    if(e instanceof LearningHttpError&&e.status===409){blocked=true;
     // Rebase sequence metadata only; backend still validates every pending semantic fact.
     try{const [data,session]=await Promise.all([accountRequest<Dashboard>('/v1/learning/progress/'+id),accountRequest<{session:{revision:number}}>('/v1/learning/sessions/'+s.sessionId)]);if(!valid())return;q.rebase(session.session.revision,data.progress[0]?.revision??0);baseline.current=data.progress[0]??emptyProgress(id);setStatus('conflict-review');setError('concurrent_progress_retry_required');}catch{setStatus('unavailable');}
    }else if(e instanceof LearningHttpError&&[401,403,410,422].includes(e.status)){blocked=true;setStatus('blocked');setError(e.code);if(e.status===401)void refreshAccount();}
    else{setStatus('pending');retry.current++;}
   }finally{busy.current=false;if(valid()&&!blocked&&retry.current>0&&queue.current?.snapshot().events.length){clearTimeout(timer.current);timer.current=setTimeout(()=>{if(retry.current)void tick.current();},Math.min(30000,1000*2**Math.min(retry.current,5)*(.75+Math.random()*.5)));}}
   if(valid()&&!blocked&&q.snapshot().events.length&&retry.current===0)timer.current=setTimeout(()=>void tick.current(),50);
  };
  const online=()=>{retry.current=1;void tick.current();};window.addEventListener('online',online);void refresh();
  return()=>{alive.current=false;queue.current=null;clearTimeout(timer.current);window.removeEventListener('online',online);};
 },[id,account?.accountId,account?.generation,epoch,project]);
 const append=(eventType:LearningFact['eventType'],payload:LearningFact['payload'])=>{
  if(!ready||!valid()||!queue.current||['blocked','storage-error','generation-conflict','conflict-review'].includes(status))return false;
  try{queue.current.append({id:crypto.randomUUID(),idempotencyKey:crypto.randomUUID(),eventVersion:2,eventType,occurredAt:Date.now(),payload});setPending(queue.current.snapshot().events.length);setProgress(project(baseline.current,queue.current.snapshot().events));setStatus('pending');void tick.current();return true;}catch{setStatus('storage-error');setError('offline_write_failed');return false;}
 };
 return {progress,status,pending,error,ready,append,retry:()=>void tick.current()};
}
