import {learningOwner,learningStorage} from '../sync/scope';
/** Supplemental, bounded local process records. Never issues old reassessment checkpoints,
 * trusted grades, mastery or cloud synchronization. Existing journey owners still advance stages.
 */
import {createStore} from 'zustand/vanilla';
import {validateContext,type LearningContext,type ActivityId} from '../learningContext/context';
import policy from '../../../shared/learning-context-policy.json';
import {recordLearning} from '../review/evidence';
export const ACTIVITY_RECORDS_KEY='vibelearning.activity-process.v1';
export interface ActivityRecord {id:string;sessionId:string;at:number;kind:'prediction'|'exploration'|'practice'|'completion';outcome:'correct'|'incorrect'|'observed';value:number|'correct'|'wrong'|null;itemId:string|null;context:LearningContext}
interface Envelope {version:1;sessions:Record<string,string>;events:ActivityRecord[];truncated:boolean}
const empty=():Envelope=>({version:1,sessions:{},events:[],truncated:false});
const exact=(v:object,keys:string[])=>Object.keys(v).sort().join()===[...keys].sort().join();
const uuid=(v:unknown)=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
function validate(raw:string):Envelope{
 if(new TextEncoder().encode(raw).length>65536)throw Error('process_record_limit');
 const v=JSON.parse(raw) as Envelope;
 if(!v||!exact(v,['version','sessions','events','truncated'])||v.version!==1||typeof v.truncated!=='boolean'||!v.sessions||typeof v.sessions!=='object'||Array.isArray(v.sessions)||Object.keys(v.sessions).length>64||Object.entries(v.sessions).some(([id,s])=>!Object.hasOwn(policy.activities,id)||!uuid(s))||!Array.isArray(v.events)||v.events.length>80)throw Error('invalid_process_records');
 for(const e of v.events){
  if(!e||!exact(e,['id','sessionId','at','kind','outcome','value','itemId','context'])||!uuid(e.id)||!uuid(e.sessionId)||!Number.isSafeInteger(e.at)||e.at<0||e.at>Date.now()+300000||!['prediction','exploration','practice','completion'].includes(e.kind)||!['correct','incorrect','observed'].includes(e.outcome)||['exploration','completion'].includes(e.kind)&&e.outcome!=='observed'||!['exploration','completion'].includes(e.kind)&&e.outcome==='observed'||!(e.value===null||['correct','wrong'].includes(e.value as string)||typeof e.value==='number'&&Number.isFinite(e.value)&&Math.abs(e.value)<=1e6)||e.itemId!==null&&(typeof e.itemId!=='string'||!/^[-a-zA-Z0-9:]{1,100}$/.test(e.itemId)))throw Error('invalid_process_event');
  e.context=validateContext(e.context);if(v.sessions[e.context.activityId]!==e.sessionId)throw Error('process_owner_mismatch');
 }
 if(new Set(v.events.map(e=>e.id)).size!==v.events.length)throw Error('duplicate_process_event');return v;
}
export function createActivityRecords(storage:()=>Pick<Storage,'getItem'|'setItem'>=()=>localStorage){
 const store=createStore(()=>({data:empty(),loaded:false,blocked:false,saveError:false}));
 function save(data:Envelope){let saveError=false;try{storage().setItem(ACTIVITY_RECORDS_KEY,JSON.stringify(data));}catch{saveError=true;}store.setState({data,saveError});return !saveError;}
 const api={store,
  load(){if(store.getState().loaded)return;let raw:string|null;try{raw=storage().getItem(ACTIVITY_RECORDS_KEY);}catch{store.setState({loaded:true,saveError:true});return;}try{store.setState({data:raw===null?empty():validate(raw),loaded:true});}catch{store.setState({loaded:true,blocked:true});}},
  append(context:LearningContext,kind:ActivityRecord['kind'],outcome:ActivityRecord['outcome'],value:ActivityRecord['value']=null,itemId:string|null=null){
   api.load();if(store.getState().blocked)return false;const c=validateContext(context),old=store.getState().data;
   const sessionId=old.sessions[c.activityId]??crypto.randomUUID();let data:Envelope={...old,sessions:{...old.sessions,[c.activityId]:sessionId},events:[...old.events,{id:crypto.randomUUID(),sessionId,at:Date.now(),kind,outcome,value,itemId,context:c}]};
   while(data.events.length>80||new TextEncoder().encode(JSON.stringify(data)).length>65536){data={...data,truncated:true,events:data.events.slice(1)};}
   data=validate(JSON.stringify(data));const saved=save(data);
   if(saved&&(kind==='practice'||kind==='prediction')&&outcome!=='observed')recordLearning(kind==='practice'?{eventType:'answer_submitted',contentId:c.activityId,correct:outcome==='correct',attempts:1,hintUsed:false}:{eventType:'prediction_made',contentId:c.activityId,correct:outcome==='correct',attempts:1});
   return saved;
  },
  forActivity(id:ActivityId){return store.getState().data.events.filter(e=>e.context.activityId===id);},
  reset(id?:string){if(id){api.load();if(store.getState().blocked||!Object.hasOwn(policy.activities,id))return;const old=store.getState().data,sessions={...old.sessions};delete sessions[id];save({...old,sessions,events:old.events.filter(e=>e.context.activityId!==id)});}else{store.setState({blocked:false,loaded:true});save(empty());}},
 };return api;
}
const anonymousRecords=createActivityRecords(),accountRecords=new Map<string,ReturnType<typeof createActivityRecords>>();
/** Supplemental local evidence uses the existing store factory in an isolated cache.
 * This cache is never imported into the authoritative PostgreSQL event stream. */
export const activityRecords=new Proxy(anonymousRecords,{get(target,key,receiver){const owner=learningOwner();if(!owner)return Reflect.get(target,key,receiver);let scoped=accountRecords.get(owner);if(!scoped){const storage=learningStorage();scoped=createActivityRecords(()=>storage);if(accountRecords.size>=8)accountRecords.delete(accountRecords.keys().next().value!);accountRecords.set(owner,scoped);}return Reflect.get(scoped,key);}});
