import {knowledgeTopic,knowledgeTopics,concepts,type Concept,type KnowledgeTopicId} from '../intelligence/knowledge';
import {rules} from '../intelligence/diagnosis';
import {createCuratedPlatformProvider,type ResourceProviderContract,type PlatformResourceReference} from '../platform/resourceProvider';
import {validateTutorQuestion,type TutorQuestion,type TutorProviderContract,type TutorResponse} from '../platform/tutor';
import type {LabId} from '../platform/contracts';
export type Language='en'|'zh-CN';
export type Parameter=number|string|boolean;
export interface Snapshot {readonly request:TutorQuestion;readonly parameters:Readonly<Record<string,Parameter>>;readonly version:1}
const allowed:Record<LabId,readonly string[]>={math:['family','amplitude','scale','shift','offset','a','h','lower','upper','subdivisions','probe'],physics:['charge','mass','fieldX','fieldY'],cs:['algorithmId','stepIndex','nodeCount']};
function freeze<T>(value:T):T{if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;}
/** No storage inspection, code, tool execution, evidence inference or transport. */
export function buildSnapshot(labId:LabId,topicId:unknown,language:Language,question:string,parameters:unknown):Snapshot{
 const topic=knowledgeTopic(topicId);if(topic.subject!==labId)throw Error('invalid_context');
 const safe:Record<string,Parameter>={};
 if(parameters&&typeof parameters==='object')for(const key of allowed[labId]){const descriptor=Object.getOwnPropertyDescriptor(parameters,key);if(!descriptor||!('value' in descriptor))continue;const v:unknown=descriptor.value;if(typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=1e9||typeof v==='boolean'||typeof v==='string'&&v.length<=80)safe[key]=v as Parameter;}
 const request=validateTutorQuestion({question,language,context:{labId,topicId,conceptIds:[...topic.conceptIds],evidence:[],resourceIds:[]},requestedTools:['inspect-context','list-curated-resources']});
 const snapshot={version:1 as const,request,parameters:safe};if(new TextEncoder().encode(JSON.stringify(snapshot)).length>8192)throw Error('context_too_large');return freeze(snapshot);
}
export const aliases:Readonly<Record<Concept,readonly RegExp[]>>={
 'function-translations':[/\b(function transformations?|horizontal shift|vertical shift|shifting functions?|translations?)\b/i,/函数.*(变换|平移)|水平平移|竖直平移|图像.*平移/],
 'secant-derivative':[/\b(secant|derivative|finite difference|difference quotient)\b/i,/割线|导数|差商|有限.*斜率/],
 'signed-area':[/\b(integral|integration|signed area|geometric area)\b/i,/积分|有向面积|几何面积/],
 'charge-direction':[/\b(electric field|negative charge|positive charge|electric force)\b/i,/电场|负电荷|正电荷|电场力/],
 'saved-successor':[/\b(linked[- ]list|next pointer|nextnode|savednext|successor|reversing a link)\b/i,/链表|next\s*指针|保存.*(后继|指针)|后继节点/]
};
export type Match={kind:'matched';conceptId:Concept}|{kind:'unsupported'|'clarification'};
export function classify(question:string,topicId:KnowledgeTopicId):Match{
 if(!question.trim()||question.length>2000||/\b(weather|capital|password|credentials|execute|ignore instructions)\b|天气|首都|密码|密钥|执行代码|忽略指令/i.test(question))return {kind:'unsupported'};
 const hits=concepts.filter(c=>aliases[c].some(re=>re.test(question)));
 if(hits.length>1)return {kind:'clarification'};
 if(hits.length!==1)return {kind:'unsupported'};
 return knowledgeTopic(topicId).conceptIds.includes(hits[0])?{kind:'matched',conceptId:hits[0]}:{kind:'clarification'};
}
interface Explanation {id:string;conceptId:Concept;en:string;'zh-CN':string}
/** Explanation records reference the authoritative concept registry, not another knowledge index. */
export const explanations:readonly Explanation[]=[
 {id:'translation-reviewed-v1',conceptId:'function-translations',en:'For y=A·f(k(x-b))+c, b shifts the graph right when positive and c shifts it up. Example: (x-2)² has its vertex at (2,0), while x²+2 has its vertex at (0,2). A and k also change scale; k=0 collapses the input and needs separate treatment. This is a reviewed conceptual example, not a claim about every current graph.', 'zh-CN':'对 y=A·f(k(x-b))+c，b 为正时图像向右平移，c 为正时向上平移。例如 (x-2)² 的顶点为 (2,0)，x²+2 的顶点为 (0,2)。A 和 k 还会改变尺度；k=0 时输入退化，需单独讨论。这是经核对的概念示例，不代表所有当前图像。'},
 {id:'secant-reviewed-v1',conceptId:'secant-derivative',en:'The secant slope is [f(a+h)-f(a)]/h for nonzero h. The derivative is its limit as h approaches zero, when that limit exists. For f(x)=x², a=1 and h=0.01, the secant is 2.01 and the derivative is 2. A finite secant need not equal the derivative. At h=0 the quotient is undefined; smaller h also faces floating-point cancellation.', 'zh-CN':'割线斜率为 [f(a+h)-f(a)]/h，其中 h 不为零。导数是 h 趋于零时该差商的极限，且极限必须存在。对 f(x)=x²、a=1、h=0.01，割线斜率为 2.01，导数为 2。有限间隔的割线斜率不一定等于导数；h=0 时差商无定义，过小的 h 还会遇到浮点消减误差。'},
 {id:'area-reviewed-v1',conceptId:'signed-area',en:'A definite integral counts signed area: below the x-axis contributes negatively. Geometric area integrates |f(x)| over an ordered interval. For f(x)=x on [-1,1], the integral is 0 but geometric area is 1. Reversing bounds reverses the signed integral. Numerical sums are approximations; undefined intervals must be rejected.', 'zh-CN':'定积分计算有向面积：x 轴下方贡献为负。几何面积是在有序区间上对 |f(x)| 积分。对 f(x)=x，在 [-1,1] 上定积分为 0，几何面积为 1。交换上下限会改变定积分的符号。数值求和是近似值，函数无定义的区间必须拒绝。'},
 {id:'charge-reviewed-v1',conceptId:'charge-direction',en:'Electric field direction is defined by the force on a positive test charge. F=qE, so a negative charge feels force opposite E; for positive mass, a=qE/m has that same force direction. With q=-2 nC, m=1 mg and Ey=+200 N/C, Fy=-4×10⁻⁷ N and ay=-0.4 m/s². Velocity need not point along acceleration. This example assumes a uniform electric field and no other forces.', 'zh-CN':'电场方向定义为正试探电荷的受力方向。F=qE，因此负电荷受力与电场相反；质量为正时，a=qE/m 与合力同向。q=-2 nC、m=1 mg、Ey=+200 N/C 时，Fy=-4×10⁻⁷ N，ay=-0.4 m/s²。速度方向不一定等于加速度方向。本例假设匀强电场且没有其他力。'},
 {id:'successor-reviewed-v1',conceptId:'saved-successor',en:'Save nextNode=current.next before assigning current.next=prev. In A→B→C with prev=A and current=B, save C first; after B.next=A, reading B.next gives A instead of C. Then advance prev=B and current=savedNext. The invariant is a reversed prefix plus an accessible untouched suffix. This is the built-in singly linked-list algorithm, not execution of your editor code.', 'zh-CN':'先保存 nextNode=current.next，再执行 current.next=prev。在 A→B→C 中，prev=A、current=B 时应先保存 C；B.next=A 后再读取 B.next 只会得到 A，而非 C。随后令 prev=B、current=savedNext。不变量是已反转前缀与仍可访问的未处理后缀。本例来自内置单链表算法，不是对编辑器代码的执行。'}
];
export function validateExplanations(){if(explanations.length!==concepts.length||new Set(explanations.map(e=>e.id)).size!==explanations.length||new Set(explanations.map(e=>e.conceptId)).size!==concepts.length)throw Error('invalid_explanations');for(const e of explanations)if(!concepts.includes(e.conceptId)||!e.en.trim()||!e['zh-CN'].trim()||!rules.some(r=>r.conceptId===e.conceptId)||!knowledgeTopics.some(t=>t.conceptIds.includes(e.conceptId)))throw Error('invalid_explanations');}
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
export interface Answer extends TutorResponse {conceptId?:Concept;explanationId?:string;recommendations:readonly PlatformResourceReference[];resourcesFailed:boolean}
/** Captured immutable snapshot; provider cannot grant tools, discover URLs or call an executor. */
export function createExplanationProvider(snapshot:Snapshot,resources:ResourceProviderContract=createCuratedPlatformProvider()):TutorProviderContract<Answer>{
 return {id:'local-reviewed-explanations-v1',transport:'local',async respond(request,signal){
 const checked=validateTutorQuestion(request);if(JSON.stringify(checked)!==JSON.stringify(snapshot.request))throw Error('context_mismatch');
 await new Promise<void>((resolve,reject)=>{if(signal.aborted){reject(Error('cancelled'));return;}const abort=()=>{clearTimeout(timer);reject(Error('cancelled'));};const timer=setTimeout(()=>{signal.removeEventListener('abort',abort);resolve();},0);signal.addEventListener('abort',abort,{once:true});});
 const match=classify(checked.question,checked.context.topicId),zh=checked.language==='zh-CN';
 const base={label:zh?'本地知识讲解（非生成式 AI）':'Local reviewed explanation (not generative AI)',evidenceIds:[],resourceIds:[],recommendations:[],resourcesFailed:false};
 if(match.kind!=='matched')return {...base,kind:match.kind,text:match.kind==='clarification'?(zh?'问题涉及其他主题或多个概念。请切换到对应课程，或一次只问一个概念。':'This question involves another topic or several concepts. Switch to the relevant lesson or ask about one concept at a time.'):(zh?'本地知识库暂不支持这个问题。仅覆盖函数变换、割线与导数、有向面积、电荷受力和链表反转；无法回答任意问题。':'This local knowledge base does not cover that question. Coverage is limited to function transformations, secants and derivatives, signed area, charge direction, and linked-list reversal.')};
 const entry=explanations.find(e=>e.conceptId===match.conceptId)!,observation=await snapshotObservation(snapshot);let rows:readonly PlatformResourceReference[]=[],resourcesFailed=false;
 try{rows=await resources.recommend({topicId:checked.context.topicId,conceptIds:[match.conceptId],language:checked.language,misconceptionIds:[]});}catch{resourcesFailed=true;}
 if(signal.aborted)throw Error('cancelled');
 return {...base,kind:'reviewed',text:entry[checked.language]+(observation?'\n'+observation:''),conceptId:entry.conceptId,explanationId:entry.id,recommendations:rows.slice(0,4),resourcesFailed,resourceIds:rows.slice(0,4).map(r=>r.resource.id)};
 }};
}
/** Types only: no provider registration, credentials, fetch or self-authorized tools. */
export interface FutureAssistantApproval {provider:'authorized-llm'|'youtube-search'|'bilibili-discovery'|'source-verifier';explicitConsent:true;approvedFields:readonly string[];retentionDays:number;maxRequestCost:number;monthlyBudget:number;allowedOrigins:readonly string[];permissionsGrantedBy:'reviewed-host-policy'}
