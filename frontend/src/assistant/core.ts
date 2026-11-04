import {aliases,explanations} from './content';
export {aliases,explanations} from './content';
import {validateContentReview,type ContentReview} from '../intelligence/contentReview';
import {knowledgeTopic,knowledgeTopics,concepts,type Concept,type KnowledgeTopicId} from '../intelligence/knowledge';
import {rules} from '../intelligence/diagnosis';
import {createCuratedPlatformProvider,type ResourceProviderContract,type PlatformResourceReference} from '../platform/resourceProvider';
import {validateTutorQuestion,type TutorQuestion,type TutorProviderContract,type TutorResponse} from '../platform/tutor';
import type {LabId} from '../platform/contracts';
export type Language='en'|'zh-CN';
export type Parameter=number|string|boolean;
export interface Snapshot {readonly request:TutorQuestion;readonly parameters:Readonly<Record<string,Parameter>>;readonly version:1}
const allowed:Record<LabId,readonly string[]>={ml:[],math:['family','amplitude','scale','shift','offset','a','h','lower','upper','subdivisions','probe'],physics:['charge','mass','fieldX','fieldY'],cs:['algorithmId','stepIndex','nodeCount']};
function freeze<T>(value:T):T{if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;}
/** No storage inspection, code, tool execution, evidence inference or transport. */
export function buildSnapshot(labId:LabId,topicId:unknown,language:Language,question:string,parameters:unknown):Snapshot{
 const topic=knowledgeTopic(topicId);if(topic.subject!==labId)throw Error('invalid_context');
 const safe:Record<string,Parameter>={};
 if(parameters&&typeof parameters==='object')for(const key of allowed[labId]){const descriptor=Object.getOwnPropertyDescriptor(parameters,key);if(!descriptor||!('value' in descriptor))continue;const v:unknown=descriptor.value;if(typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=1e9||typeof v==='boolean'||typeof v==='string'&&v.length<=80)safe[key]=v as Parameter;}
 const request=validateTutorQuestion({question,language,context:{labId,topicId,conceptIds:[...topic.conceptIds],evidence:[],resourceIds:[]},requestedTools:['inspect-context','list-curated-resources']});
 const snapshot={version:1 as const,request,parameters:safe};if(new TextEncoder().encode(JSON.stringify(snapshot)).length>8192)throw Error('context_too_large');return freeze(snapshot);
}
export type Match={kind:'matched';conceptId:Concept}|{kind:'unsupported'|'clarification'};
export function classify(question:string,topicId:KnowledgeTopicId):Match{
 if(!question.trim()||question.length>2000||/\b(weather|capital|password|credentials|execute|ignore instructions)\b|天气|首都|密码|密钥|执行代码|忽略指令/i.test(question))return {kind:'unsupported'};
 const hits=concepts.filter(c=>aliases[c].some(re=>re.test(question)));
 if(hits.length>1)return {kind:'clarification'};
 if(hits.length!==1)return {kind:'unsupported'};
 return knowledgeTopic(topicId).conceptIds.includes(hits[0])?{kind:'matched',conceptId:hits[0]}:{kind:'clarification'};
}
export function validateExplanations(){if(explanations.length!==concepts.length||new Set(explanations.map(e=>e.id)).size!==explanations.length||new Set(explanations.map(e=>e.conceptId)).size!==concepts.length)throw Error('invalid_explanations');for(const e of explanations){validateContentReview(e.review);if(!concepts.includes(e.conceptId)||!e.en.trim()||!e['zh-CN'].trim()||!rules.some(r=>r.conceptId===e.conceptId)||!knowledgeTopics.some(t=>t.conceptIds.includes(e.conceptId)))throw Error('invalid_explanations');}}
validateExplanations();
export async function snapshotObservation(snapshot:Snapshot):Promise<string>{
 const p=snapshot.parameters,zh=snapshot.request.language==='zh-CN',prefix=zh?'当前快照（原引擎计算）':'Current snapshot (existing engine calculation)';
 try{
 if(snapshot.request.context.topicId==='math-derivatives'){
 const {validateFunction}=await import('../math/core/functions'),{slopes}=await import('../math/core/calculus');
 const model=validateFunction({family:p.family,amplitude:p.amplitude,scale:p.scale,shift:p.shift,offset:p.offset});
 if(typeof p.a!=='number'||typeof p.h!=='number')return '';
 const result=slopes(model,p.a,p.h),format=(n:number|null)=>n===null?(zh?'无定义':'undefined'):Number(n.toPrecision(10));
 return `${prefix}: a=${p.a}, h=${p.h}; ${zh?'割线':'secant'}=${format(result.numerical)}; ${zh?'导数':'derivative'}=${format(result.analytical)}.`;
 }
 if(snapshot.request.context.labId==='physics'){
 const {calculateForce,calculateAcceleration}=await import('../simulations/physics/uniform-electric-field/physics');
 if(typeof p.charge!=='number'||typeof p.mass!=='number'||typeof p.fieldX!=='number'||typeof p.fieldY!=='number')return '';
 const f=calculateForce(p.charge,{x:p.fieldX,y:p.fieldY}),a=calculateAcceleration(f,p.mass);
 return `${prefix}: F=(${f.x}, ${f.y}) N; a=(${a.x}, ${a.y}) m/s².`;
 }
 }catch{return zh?'当前参数无法计算；概念示例与当前状态分开。':'Current parameters cannot be evaluated; the conceptual example is separate.';}return '';
}
export interface Answer extends TutorResponse {review?:ContentReview;conceptId?:Concept;explanationId?:string;recommendations:readonly PlatformResourceReference[];resourcesFailed:boolean}
/** Captured immutable snapshot; provider cannot grant tools, discover URLs or call an executor. */
export function createExplanationProvider(snapshot:Snapshot,resources:ResourceProviderContract=createCuratedPlatformProvider()):TutorProviderContract<Answer>{
 return {id:'local-reviewed-explanations-v1',transport:'local',async respond(request,signal){
 const checked=validateTutorQuestion(request);if(JSON.stringify(checked)!==JSON.stringify(snapshot.request))throw Error('context_mismatch');
 await new Promise<void>((resolve,reject)=>{if(signal.aborted){reject(Error('cancelled'));return;}const abort=()=>{clearTimeout(timer);reject(Error('cancelled'));};const timer=setTimeout(()=>{signal.removeEventListener('abort',abort);resolve();},0);signal.addEventListener('abort',abort,{once:true});});
 const match=classify(checked.question,checked.context.topicId),zh=checked.language==='zh-CN';
 const base={label:zh?'本地知识讲解（非生成式 AI）':'Local explanation (automated checks; not generative AI)',evidenceIds:[],resourceIds:[],recommendations:[],resourcesFailed:false};
 if(match.kind!=='matched')return {...base,kind:match.kind,text:match.kind==='clarification'?(zh?'问题涉及其他主题或多个概念。请切换到对应课程，或一次只问一个概念。':'This question involves another topic or several concepts. Switch to the relevant lesson or ask about one concept at a time.'):(zh?'本地知识库暂不支持这个问题。仅覆盖函数变换、割线与导数、有向面积、电荷受力和链表反转；无法回答任意问题。':'This local knowledge base does not cover that question. Coverage is limited to function transformations, secants and derivatives, signed area, charge direction, and linked-list reversal.')};
 const entry=explanations.find(e=>e.conceptId===match.conceptId)!,observation=await snapshotObservation(snapshot);let rows:readonly PlatformResourceReference[]=[],resourcesFailed=false;
 try{rows=await resources.recommend({topicId:checked.context.topicId,conceptIds:[match.conceptId],language:checked.language,misconceptionIds:[]});}catch{resourcesFailed=true;}
 if(signal.aborted)throw Error('cancelled');
 return {...base,kind:'reviewed',text:entry[checked.language]+(observation?'\n'+observation:''),conceptId:entry.conceptId,explanationId:entry.id,review:entry.review,recommendations:rows.slice(0,4),resourcesFailed,resourceIds:rows.slice(0,4).map(r=>r.resource.id)};
 }};
}
/** Types only: no provider registration, credentials, fetch or self-authorized tools. */
export interface FutureAssistantApproval {provider:'authorized-llm'|'youtube-search'|'bilibili-discovery'|'source-verifier';explicitConsent:true;approvedFields:readonly string[];retentionDays:number;maxRequestCost:number;monthlyBudget:number;allowedOrigins:readonly string[];permissionsGrantedBy:'reviewed-host-policy'}
