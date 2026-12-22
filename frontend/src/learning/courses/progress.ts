import policy from '../../../../shared/learning-context-policy.json';
import {createStore} from 'zustand/vanilla';
import {validateContext,type LearningContext} from '../../learningContext/context';
export const COURSE_PROGRESS_KEY='vibelearning.course-progress.v1';
export interface Receipt {id:string;role:'prediction'|'exploration'|'practice';outcome:'correct'|'incorrect'|'observed';itemId:string;value:number|null;context:LearningContext}
export interface CourseProgress {version:1;mode:'guided'|'free';stage:number;explorationBaseline:string|null;receipts:Receipt[];completed:boolean}
interface Envelope {version:1;courses:Record<string,CourseProgress>}
export const emptyCourse=():CourseProgress=>({version:1,mode:'free',stage:0,explorationBaseline:null,receipts:[],completed:false});
const keys=(v:object,expected:string[])=>Object.keys(v).sort().join()===expected.sort().join();
export function requirements(p:CourseProgress){const prediction=p.receipts.some(r=>r.role==='prediction'&&r.outcome==='correct'),exploration=p.receipts.some(r=>r.role==='exploration'&&r.outcome==='observed'),practice=p.receipts.some(r=>r.role==='practice'&&r.outcome==='correct');return {prediction,exploration,practice,complete:prediction&&exploration&&practice};}
function decode(raw:string|null):Envelope{
 if(raw===null)return {version:1,courses:{}};if(new TextEncoder().encode(raw).length>262144)throw Error('PROGRESS_TOO_LARGE');
 const e=JSON.parse(raw) as Envelope;if(!e||!keys(e,['version','courses'])||e.version!==1||!e.courses||typeof e.courses!=='object'||Array.isArray(e.courses)||Object.keys(e.courses).length>64)throw Error('UNKNOWN_COURSE_PROGRESS');
 for(const [id,p] of Object.entries(e.courses)){
  if(!Object.hasOwn(policy.activities,id)||!/^[a-z0-9-]{1,80}$/.test(id)||!p||!keys(p,['version','mode','stage','explorationBaseline','receipts','completed'])||p.version!==1||!['guided','free'].includes(p.mode)||!Number.isInteger(p.stage)||p.stage<0||p.stage>6||typeof p.completed!=='boolean'||p.explorationBaseline!==null&&(typeof p.explorationBaseline!=='string'||p.explorationBaseline.length>8192)||!Array.isArray(p.receipts)||p.receipts.length>24)throw Error('INVALID_COURSE_PROGRESS');
  for(const r of p.receipts){if(!r||!keys(r,['id','role','outcome','itemId','value','context'])||!/^[0-9a-f-]{36}$/.test(r.id)||!['prediction','exploration','practice'].includes(r.role)||!(r.role==='exploration'?r.outcome==='observed':['correct','incorrect'].includes(r.outcome))||!/^[-a-z0-9:]{1,100}$/.test(r.itemId)||r.value!==null&&(!Number.isFinite(r.value)||Math.abs(r.value)>1e9)||validateContext(r.context).activityId!==id)throw Error('INVALID_RECEIPT');}
  if(new Set(p.receipts.map(r=>r.id)).size!==p.receipts.length)throw Error('DUPLICATE_RECEIPT');
  const q=requirements(p);if(p.stage>2&&!q.prediction||p.stage>3&&!q.exploration||p.stage>4&&!q.practice||p.completed&&!q.complete)throw Error('UNSUPPORTED_COMPLETION');
 }
 return e;
}
/** New formative course progress, never old reassessment eligibility or trusted grades. */
export function createCourseProgress(storage:()=>Pick<Storage,'getItem'|'setItem'>=()=>localStorage){
 const store=createStore(()=>({data:{version:1,courses:{}} as Envelope,loaded:false,blocked:false,saveError:false}));
 const api={store,load(){if(store.getState().loaded)return;try{store.setState({data:decode(storage().getItem(COURSE_PROGRESS_KEY)),loaded:true});}catch{store.setState({loaded:true,blocked:true});}},
  read(id:string){api.load();return store.getState().data.courses[id]??emptyCourse();},
  update(id:string,change:(p:CourseProgress)=>CourseProgress){api.load();if(store.getState().blocked)return false;const old=store.getState().data;const data={...old,courses:{...old.courses,[id]:change(old.courses[id]??emptyCourse())}};try{decode(JSON.stringify(data));}catch{store.setState({saveError:true});return false;}let saveError=false;try{storage().setItem(COURSE_PROGRESS_KEY,JSON.stringify(data));}catch{saveError=true;}store.setState({data,saveError});return !saveError;},
  record(id:string,receipt:Receipt){return api.update(id,p=>{const q={...p,receipts:[...p.receipts,receipt]};if(q.receipts.length>24){const keep=new Set(['prediction','exploration','practice'].flatMap(role=>{const r=q.receipts.filter(r=>r.role===role&&r.outcome!=='incorrect').at(-1);return r?[r.id]:[];}));q.receipts=q.receipts.filter((r,i)=>i>=q.receipts.length-20||keep.has(r.id));}return q;});},
  reset(id:string){return api.update(id,()=>emptyCourse());},
 };return api;
}
export const courseProgress=createCourseProgress();
