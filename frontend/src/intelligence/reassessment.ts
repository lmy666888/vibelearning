import {createStore} from 'zustand/vanilla';
import {analyzeEvidence,rules,type MisconceptionId} from './diagnosis';
import {evidence,validateEvidence,RETENTION_MS,type LearningEvidence} from './evidence';
import {assessmentItem,itemsFor,type AnswerId} from './reassessmentItems';
export const REASSESSMENT_KEY='vibelearning.reassessment.v1',MAX_SESSIONS=20,MAX_ATTEMPTS=6,MAX_RETRIES=3,SESSION_BYTES=65536;
export interface ReassessmentAttempt {id:string;itemId:string;itemVersion:1;answer:AnswerId;outcome:'correct'|'incorrect';submittedAt:number}
export interface ReassessmentSession {id:string;misconceptionId:MisconceptionId;sourceEvidenceIds:string[];diagnosedAt:number;createdAt:number;updatedAt:number;status:'active'|'completed'|'exited';phase:'question'|'feedback';currentItemId:string;selection:AnswerId|null;attempts:ReassessmentAttempt[]}
const uuid=(id:unknown,prefix:string)=>typeof id==='string'&&new RegExp(`^${prefix}-[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$`).test(id);
const exact=(x:object,keys:string[])=>!!x&&typeof x==='object'&&Object.keys(x).sort().join()===keys.sort().join();
const timestamp=(value:number,now:number)=>Number.isSafeInteger(value)&&value>=0&&value<=now+300000;
export function validateSession(value:unknown,now=Date.now()):ReassessmentSession{
 const s=value as ReassessmentSession;
 if(!s||!exact(s,['id','misconceptionId','sourceEvidenceIds','diagnosedAt','createdAt','updatedAt','status','phase','currentItemId','selection','attempts'])||!uuid(s.id,'rs')||!rules.some(r=>r.id===s.misconceptionId)||!Array.isArray(s.sourceEvidenceIds)||s.sourceEvidenceIds.length<1||s.sourceEvidenceIds.length>2||new Set(s.sourceEvidenceIds).size!==s.sourceEvidenceIds.length||s.sourceEvidenceIds.some(id=>!uuid(id,'ev'))||![s.diagnosedAt,s.createdAt,s.updatedAt].every(t=>timestamp(t,now))||s.diagnosedAt>s.createdAt||s.createdAt>s.updatedAt||!['active','completed','exited'].includes(s.status)||!['question','feedback'].includes(s.phase)||s.selection!==null&&!['a','b','c'].includes(s.selection)||!Array.isArray(s.attempts)||s.attempts.length>MAX_ATTEMPTS)throw Error('invalid_session');
 const current=assessmentItem(s.currentItemId);if(current.misconceptionId!==s.misconceptionId)throw Error('invalid_session_item');
 const ids=new Set<string>(),counts=new Map<string,number>();let previous=s.createdAt,seenTargeted=false,seenTransfer=false;
 for(const a of s.attempts){const q=assessmentItem(a.itemId);if(!exact(a,['id','itemId','itemVersion','answer','outcome','submittedAt'])||!uuid(a.id,'at')||ids.has(a.id)||q.misconceptionId!==s.misconceptionId||q.version!==a.itemVersion||!['a','b','c'].includes(a.answer)||a.outcome!==(a.answer===q.correct?'correct':'incorrect')||!timestamp(a.submittedAt,now)||a.submittedAt<previous||a.submittedAt>s.updatedAt)throw Error('invalid_attempt');if(q.role==='transfer'&&!seenTargeted||q.role==='targeted'&&seenTransfer)throw Error('invalid_attempt_order');seenTargeted ||= q.role==='targeted';seenTransfer ||= q.role==='transfer';ids.add(a.id);counts.set(a.itemId,(counts.get(a.itemId)??0)+1);if(counts.get(a.itemId)!>MAX_RETRIES)throw Error('attempt_limit');previous=a.submittedAt;}
 if(s.phase==='question'&&(s.attempts.length>=MAX_ATTEMPTS||(counts.get(s.currentItemId)??0)>=MAX_RETRIES))throw Error('invalid_exhausted_question');
 const last=s.attempts.at(-1);if(last&&last.itemId!==s.currentItemId&&(current.role!=='transfer'||assessmentItem(last.itemId).role!=='targeted'||s.phase!=='question'))throw Error('invalid_current_item');if(s.phase==='feedback'&&(!last||last.itemId!==s.currentItemId||s.selection!==last.answer)||s.status==='completed'&&s.phase!=='feedback')throw Error('invalid_transition');
 // A transfer item must follow a submitted targeted item, never open from an empty session.
 if(current.role==='transfer'&&!s.attempts.some(a=>assessmentItem(a.itemId).role==='targeted'))throw Error('invalid_transfer');
 return {...s,sourceEvidenceIds:[...s.sourceEvidenceIds],attempts:s.attempts.map(a=>({...a}))};
}
export function decodeSessions(raw:string|null,now=Date.now()):ReassessmentSession[]{
 if(raw===null)return [];if(new TextEncoder().encode(raw).length>SESSION_BYTES)throw Error('session_size');const data=JSON.parse(raw);
 if(!data||!exact(data,['version','sessions'])||data.version!==1||!Array.isArray(data.sessions)||data.sessions.length>MAX_SESSIONS)throw Error('unsupported_sessions');
 const sessions:ReassessmentSession[]=data.sessions.map((s:unknown)=>validateSession(s,now));const ids=sessions.flatMap(s=>[s.id,...s.attempts.map(a=>a.id)]);if(new Set(ids).size!==ids.length)throw Error('duplicate_session_ids');return sessions.filter(s=>s.createdAt>=now-RETENTION_MS);
}
export function sourceEvidence(session:ReassessmentSession,events:readonly LearningEvidence[],now=Date.now()):LearningEvidence[]{
 const rule=rules.find(r=>r.id===session.misconceptionId);if(!rule)return [];
 try{
  const linked=session.sourceEvidenceIds.map(id=>events.find(e=>e.id===id)).filter((e):e is LearningEvidence=>!!e).map(e=>validateEvidence(e,now));
  if(linked.length!==session.sourceEvidenceIds.length||linked.some(e=>e.lessonId!==rule.lesson||e.source!==rule.source||e.recordedAt>session.createdAt||e.recordedAt<now-RETENTION_MS)||linked[0]?.outcome!=='incorrect'||linked.length===2&&(linked[1].outcome!=='correct'||linked[1].recordedAt<linked[0].recordedAt))return [];return linked;
 }catch{return [];}
}
export function createReassessmentStore(storage:()=>Pick<Storage,'getItem'|'setItem'>=()=>localStorage,getEvidence:()=>readonly LearningEvidence[]=()=>evidence.store.getState().events,now=()=>Date.now()){
 const store=createStore(()=>({sessions:[] as ReassessmentSession[],loaded:false,blocked:false,conflict:false,saveError:false,actionError:false,epoch:0}));let expectedRaw:string|null|undefined;
 function persist(sessions:ReassessmentSession[],force=false):boolean{
  const state=store.getState();if((state.blocked||state.conflict)&&!force)return false;
  sessions=sessions.filter(s=>s.createdAt>=now()-RETENTION_MS).slice(-MAX_SESSIONS);const raw=JSON.stringify({version:1,sessions});decodeSessions(raw,now());
  if(!force){try{const raw=storage().getItem(REASSESSMENT_KEY);try{decodeSessions(raw,now());}catch{store.setState({blocked:true});return false;}if(expectedRaw!==undefined&&raw!==expectedRaw){store.setState({conflict:true});return false;}expectedRaw=raw;}catch{store.setState({sessions,saveError:true,actionError:false});return true;}}
  let saveError=false;try{storage().setItem(REASSESSMENT_KEY,raw);expectedRaw=raw;}catch{saveError=true;}
  store.setState({sessions,saveError,actionError:false});return true;
 }
 function update(id:string,change:(s:ReassessmentSession)=>ReassessmentSession|null){api.load();const s=store.getState().sessions.find(s=>s.id===id);if(!s)return false;const changed=change(s);if(!changed){store.setState({actionError:true});return false;}return persist(store.getState().sessions.map(old=>old.id===id?validateSession({...changed,updatedAt:now()},now()):old));}
 const api={store,
  load(){if(store.getState().loaded)return;let raw:string|null;try{raw=storage().getItem(REASSESSMENT_KEY);expectedRaw=raw;}catch{store.setState({loaded:true,saveError:true});return;}try{const sessions=decodeSessions(raw,now());store.setState({loaded:true,sessions});if(raw!==null&&JSON.parse(raw).sessions.length!==sessions.length)persist(sessions);}catch{store.setState({loaded:true,blocked:true});}},
  start(id:MisconceptionId){api.load();const rule=rules.find(r=>r.id===id),q=itemsFor(id).find(q=>q.role==='targeted');if(!rule||!q)return null;const d=analyzeEvidence(getEvidence(),rule.lesson,now()),h=d.hypotheses.find(h=>h.misconceptionId===id);if(!h)return null;
   const s:ReassessmentSession={id:`rs-${crypto.randomUUID()}`,misconceptionId:id,sourceEvidenceIds:[...h.supportingEvidenceIds],diagnosedAt:d.analyzedAt,createdAt:now(),updatedAt:now(),status:'active',phase:'question',currentItemId:q.id,selection:null,attempts:[]};return persist([...store.getState().sessions,validateSession(s,now())])?s.id:null;
  },
  select(id:string,answer:AnswerId){return update(id,s=>s.status==='active'&&s.phase==='question'&&sourceEvidence(s,getEvidence(),now()).length&&['a','b','c'].includes(answer)?{...s,selection:answer}:null);},
  submit(id:string){return update(id,s=>{if(s.status!=='active'||s.phase!=='question'||!s.selection||!sourceEvidence(s,getEvidence(),now()).length||s.attempts.length>=MAX_ATTEMPTS||s.attempts.filter(a=>a.itemId===s.currentItemId).length>=MAX_RETRIES)return null;const q=assessmentItem(s.currentItemId);return {...s,phase:'feedback',attempts:[...s.attempts,{id:`at-${crypto.randomUUID()}`,itemId:q.id,itemVersion:q.version,answer:s.selection,outcome:s.selection===q.correct?'correct':'incorrect',submittedAt:now()}]};});},
  retry(id:string){return update(id,s=>s.status==='active'&&s.phase==='feedback'&&s.attempts.length<MAX_ATTEMPTS&&s.attempts.filter(a=>a.itemId===s.currentItemId).length<MAX_RETRIES?{...s,phase:'question',selection:null}:null);},
  transfer(id:string){return update(id,s=>{const q=itemsFor(s.misconceptionId).find(q=>q.role==='transfer'&&!s.attempts.some(a=>a.itemId===q.id));return s.status==='active'&&s.phase==='feedback'&&assessmentItem(s.currentItemId).role==='targeted'&&q&&s.attempts.length<MAX_ATTEMPTS?{...s,currentItemId:q.id,phase:'question',selection:null}:null;});},
  exit(id:string){return update(id,s=>s.status==='active'?{...s,status:'exited'}:null);},
  resume(id:string){return update(id,s=>s.status==='exited'?{...s,status:'active'}:null);},
  finish(id:string){return update(id,s=>s.status==='active'&&s.phase==='feedback'?{...s,status:'completed'}:null);},
  reset(){store.setState(s=>({blocked:false,conflict:false,epoch:s.epoch+1}));persist([],true);}
 };return api;
}
export const reassessment=createReassessmentStore();
