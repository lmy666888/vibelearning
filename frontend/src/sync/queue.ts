import contract from '../../../shared/learning-sync-contract.json';
export type ReportType='activity_opened'|'interaction_recorded'|'practice_attempted'|'completion_reported';
export interface Report {id:string;idempotencyKey:string;eventVersion:1;eventType:ReportType;occurredAt:number;payload:Record<string,never>}
interface Envelope {version:1;owner:string;generation:number;sessionId:string;revision:number;invalidated:boolean;events:Report[]}
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const exact=(v:object,keys:string[])=>Object.keys(v).sort().join()===[...keys].sort().join();
function validReport(e:Report){return e&&exact(e,['id','idempotencyKey','eventVersion','eventType','occurredAt','payload'])&&uuid.test(e.id)&&uuid.test(e.idempotencyKey)&&e.eventVersion===1&&contract.eventTypes.includes(e.eventType)&&Number.isSafeInteger(e.occurredAt)&&e.occurredAt>=0&&e.payload&&typeof e.payload==='object'&&!Array.isArray(e.payload)&&Reflect.ownKeys(e.payload).length===0;}
/** Explicit account+consent required. Never reads/migrates anonymous progress or editor drafts. */
export function createSyncQueue(owner:string,generation:number,sessionId:string,consented:boolean,storage:Pick<Storage,'getItem'|'setItem'>){
 if(!consented||owner.split('/').length!==2||!owner.split('/').every(x=>uuid.test(x))||!uuid.test(sessionId)||!Number.isSafeInteger(generation)||generation<0)throw Error('account_sync_not_authorized');
 const key='vibelearning.account-sync.v1:'+owner+':'+sessionId;
 let state:Envelope={version:1,owner,generation,sessionId,revision:0,invalidated:false,events:[]},blocked=false;
 try{const raw=storage.getItem(key);if(raw!==null){if(raw.length>65536)throw Error();const v=JSON.parse(raw) as Envelope;
  if(!v||!exact(v,['version','owner','generation','sessionId','revision','invalidated','events'])||v.version!==1||v.owner!==owner||v.generation!==generation||v.sessionId!==sessionId||!Number.isSafeInteger(v.revision)||v.revision<0||typeof v.invalidated!=='boolean'||!Array.isArray(v.events)||v.events.length>100||!v.events.every(validReport)||new Set(v.events.map(e=>e.id)).size!==v.events.length||new Set(v.events.map(e=>e.idempotencyKey)).size!==v.events.length)throw Error();state=v;
 }}catch{blocked=true;}
 function save(next:Envelope){if(blocked)throw Error('queue_preserved_readonly');const raw=JSON.stringify(next);if(raw.length>65536)throw Error('queue_limit');storage.setItem(key,raw);state=next;}
 return {
  status:()=>({blocked,invalidated:state.invalidated,pending:state.events.length,revision:state.revision,generation:state.generation}),
  append(event:Report){if(blocked||state.invalidated)throw Error('queue_unavailable');if(!validReport(event)||state.events.length>=100)throw Error('invalid_report_or_limit');if(state.events.some(e=>e.id===event.id||e.idempotencyKey===event.idempotencyKey)){if(state.events.some(e=>JSON.stringify(e)===JSON.stringify(event)))return;throw Error('event_identity_conflict');}save({...state,events:[...state.events,structuredClone(event)]});},
  batch(){if(blocked||state.invalidated)throw Error('queue_unavailable');return {version:1 as const,sessionId,generation,expectedRevision:state.revision,events:structuredClone(state.events.slice(0,20))};},
  acknowledge(value:unknown,sentIds=state.events.slice(0,20).map(e=>e.id)){
   if(blocked||state.invalidated||!value||typeof value!=='object')throw Error('invalid_ack');
   const v=value as {version:number;generation:number;revision:number;receipts:{id:string;sequence:number}[];authority:string;trustedExam:boolean;masteryAuthority:boolean};
   const pending=state.events.filter(e=>sentIds.includes(e.id));
   if(v.version!==1||v.generation!==generation||!Number.isSafeInteger(v.revision)||v.revision<state.revision||v.authority!=='client-reported-only'||v.trustedExam!==false||v.masteryAuthority!==false||!Array.isArray(v.receipts)||pending.length!==sentIds.length||v.receipts.length!==pending.length||new Set(v.receipts.map(r=>r.id)).size!==pending.length||v.receipts.some(r=>!pending.some(e=>e.id===r.id)||!Number.isSafeInteger(r.sequence)||r.sequence<1||r.sequence>v.revision))throw Error('invalid_ack');
   save({...state,revision:v.revision,events:state.events.filter(e=>!v.receipts.some(r=>r.id===e.id))});
  },
  reconcile(snapshot:{version:1;sessionId:string;generation:number;revision:number;authority:'client-reported-only'}){
   if(blocked||state.invalidated||state.events.length||snapshot.version!==1||snapshot.sessionId!==sessionId||snapshot.generation!==generation||!Number.isSafeInteger(snapshot.revision)||snapshot.revision<state.revision||snapshot.authority!=='client-reported-only')throw Error('explicit_reconciliation_required');
   save({...state,revision:snapshot.revision});
  },
  invalidate(){save({...state,invalidated:true});},
 };
}
const inFlight=new WeakSet<object>();
export async function syncOnce(queue:ReturnType<typeof createSyncQueue>,request:(body:ReturnType<typeof queue.batch>)=>Promise<{status:number;body:unknown}>){
 if(inFlight.has(queue))return 'already_syncing';const batch=queue.batch();if(!batch.events.length)return 'empty';inFlight.add(queue);
 try{const response=await request(batch);if(response.status===410){queue.invalidate();return 'generation_invalidated';}if(response.status===409)return 'needs_reconcile';if(response.status!==200)return 'retry_later';queue.acknowledge(response.body,batch.events.map(e=>e.id));return 'acknowledged';}catch{return 'retry_later';}finally{inFlight.delete(queue);}
}

/** Additive v2 queue for the four model checkpoints. Uses the same bounded persisted ACK pattern. */
export interface LearningFact {id:string;idempotencyKey:string;eventVersion:2;eventType:'lesson_started'|'stage_completed'|'prediction_submitted'|'practice_submitted'|'exploration_observed'|'lesson_completed'|'learning_session_ended';occurredAt:number;payload:{stage?:number;answer?:number;checkpoint?:Record<string,unknown>}}
export interface AccountQueueState {version:2;owner:string;generation:number;activity:string;sessionId:string;revision:number;progressRevision:number;events:LearningFact[]}
export function createAccountQueue(owner:string,generation:number,activity:string,storage:Pick<Storage,'getItem'|'setItem'>){
 if(owner.split('/').length!==2||!owner.split('/').every(x=>uuid.test(x))||!Number.isSafeInteger(generation)||generation<0||!['ml-attention','math-derivatives','uniform-electric-field','reverse-linked-list'].includes(activity))throw Error('invalid_account_scope');
 const key=`vibelearning.account-sync.v2:${owner}:${generation}:${activity}`;
 let state:AccountQueueState={version:2,owner,generation,activity,sessionId:crypto.randomUUID(),revision:0,progressRevision:0,events:[]};
 const payloadShape=(e:LearningFact)=>{const p=e?.payload;if(!p||typeof p!=='object')return false;const required=e.eventType==='stage_completed'?['stage']:['prediction_submitted','practice_submitted'].includes(e.eventType)?['answer','checkpoint']:['lesson_started','exploration_observed'].includes(e.eventType)?['checkpoint']:[];if(!exact(p,required))return false;if('stage'in p&&(!Number.isInteger(p.stage)||p.stage!<0||p.stage!>6))return false;if('answer'in p&&(typeof p.answer!=='number'||!Number.isFinite(p.answer)||Math.abs(p.answer)>1e9))return false;if('checkpoint'in p){if(!p.checkpoint||typeof p.checkpoint!=='object'||Array.isArray(p.checkpoint))return false;const keys=activity==='ml-attention'?['q','k','v','causal','row']:activity==='math-derivatives'?['model','a','h','probe']:activity==='uniform-electric-field'?['parameters']:['values','step'];if(!exact(p.checkpoint,keys))return false;}return true;};
 const validFact=(e:LearningFact)=>payloadShape(e)&&e&&uuid.test(e.id)&&uuid.test(e.idempotencyKey)&&e.eventVersion===2&&['lesson_started','stage_completed','prediction_submitted','practice_submitted','exploration_observed','lesson_completed','learning_session_ended'].includes(e.eventType)&&Number.isSafeInteger(e.occurredAt)&&e.payload&&typeof e.payload==='object'&&!Array.isArray(e.payload)&&Object.keys(e.payload).every(k=>['stage','answer','checkpoint'].includes(k))&&JSON.stringify(e.payload).length<=5000;
 const raw=storage.getItem(key);
 if(raw){if(raw.length>65536)throw Error('corrupt_queue');const v=JSON.parse(raw) as AccountQueueState;
  if(!v||!exact(v,['version','owner','generation','activity','sessionId','revision','progressRevision','events'])||v.version!==2||v.owner!==owner||v.generation!==generation||v.activity!==activity||!uuid.test(v.sessionId)||![v.revision,v.progressRevision].every(x=>Number.isSafeInteger(x)&&x>=0)||!Array.isArray(v.events)||v.events.length>100||!v.events.every(validFact)||new Set(v.events.map(e=>e.id)).size!==v.events.length)throw Error('corrupt_queue');state=v;}
 function save(next:AccountQueueState){const text=JSON.stringify(next);if(text.length>65536)throw Error('queue_full');storage.setItem(key,text);state=next;}
 return {snapshot:()=>structuredClone(state),
  append(event:LearningFact){if(!validFact(event)||state.events.length>=100)throw Error('invalid_fact_or_limit');save({...state,events:[...state.events,event]});},
  rebase(revision:number,progressRevision:number){save({...state,revision,progressRevision});},
  acknowledge(value:{version:number;generation:number;revision:number;progress:{revision:number};receipts:{id:string;sequence:number}[]},sent:LearningFact[]){
   if(value.version!==2||value.generation!==generation||!Number.isSafeInteger(value.revision)||value.revision<state.revision||!value.progress||!Number.isSafeInteger(value.progress.revision)||!Array.isArray(value.receipts)||value.receipts.length!==sent.length||new Set(value.receipts.map(r=>r.id)).size!==sent.length||value.receipts.some(r=>!sent.some(e=>e.id===r.id)||!Number.isSafeInteger(r.sequence)||r.sequence<1||r.sequence>value.revision))throw Error('invalid_ack');
   save({...state,revision:value.revision,progressRevision:value.progress.revision,events:state.events.filter(e=>!value.receipts.some(r=>r.id===e.id))});
  }
 };
}
