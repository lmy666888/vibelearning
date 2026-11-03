import {knowledgeTopic,concepts} from '../intelligence/knowledge';
import {validateEvidence,type LearningEvidence,RETENTION_MS} from '../intelligence/evidence';
import {resources} from '../intelligence/resources';
import {lab,requireCapability} from './labMetadata';
import {PlatformContractError,type LabId,type TopicId,type ConceptId,type ActivityId} from './contracts';
import {learningActivities} from './learning';
export type TutorPermission='inspect-context'|'list-curated-resources'|'mutate-simulation'|'execute-code'|'network-search'|'live-ai';
export interface TutorContext {labId:LabId;topicId:TopicId;conceptIds:readonly ConceptId[];activityId?:ActivityId;evidence:readonly LearningEvidence[];resourceIds:readonly string[]}
export interface TutorQuestion {question:string;language:'en'|'zh-CN';context:TutorContext;requestedTools:readonly TutorPermission[]}
export interface TutorSelection {providerId:'local-contract-tutor-v1';transport:'local';permissions:readonly TutorPermission[]}
export interface TutorResponse {kind:'simulated'|'reviewed'|'unsupported'|'clarification';label:string;text:string;evidenceIds:readonly string[];resourceIds:readonly string[]}
export interface TutorProviderContract<T extends TutorResponse=TutorResponse> {id:string;transport:'local'|'network';respond(request:TutorQuestion,signal:AbortSignal):Promise<T>}
const exact=(v:object,keys:readonly string[])=>!!v&&typeof v==='object'&&Object.keys(v).sort().join() === [...keys].sort().join();
const safePermissions=['inspect-context','list-curated-resources'];
export function validateTutorQuestion(input:unknown,now=Date.now()):TutorQuestion{
 const q=input as TutorQuestion;if(!q||!exact(q,['question','language','context','requestedTools'])||typeof q.question!=='string'||!q.question.trim()||q.question.length>2000||!['en','zh-CN'].includes(q.language)||!Array.isArray(q.requestedTools)||q.requestedTools.length>2||new Set(q.requestedTools).size!==q.requestedTools.length||q.requestedTools.some(p=>!safePermissions.includes(p)))throw new PlatformContractError('invalid_tutor_question');
 const c=q.context;if(!c||!exact(c,['labId','topicId','conceptIds','evidence','resourceIds',...(c.activityId===undefined?[]:['activityId'])])||!Array.isArray(c.conceptIds)||!c.conceptIds.length||new Set(c.conceptIds).size!==c.conceptIds.length||!Array.isArray(c.evidence)||c.evidence.length>32||!Array.isArray(c.resourceIds)||c.resourceIds.length>8||new Set(c.resourceIds).size!==c.resourceIds.length)throw new PlatformContractError('invalid_tutor_context');
 const topic=knowledgeTopic(c.topicId);requireCapability(c.labId,'tutor-context');if(topic.subject!==lab(c.labId).id||c.conceptIds.some(id=>!concepts.includes(id)||!topic.conceptIds.includes(id))||c.activityId!==undefined&&!learningActivities.some(a=>a.id===c.activityId&&a.topicId===topic.id)||c.resourceIds.some(id=>!resources.some(r=>r.id===id&&r.topicIds.includes(topic.id))))throw new PlatformContractError('invalid_tutor_context');
 const evidence=c.evidence.map(e=>validateEvidence(e,now));if(new Set(evidence.map(e=>e.id)).size!==evidence.length||evidence.some(e=>e.topicId!==topic.id||e.recordedAt<now-RETENTION_MS))throw new PlatformContractError('invalid_tutor_evidence');
 return {...q,requestedTools:[...q.requestedTools],context:{...c,conceptIds:[...c.conceptIds],resourceIds:[...c.resourceIds],evidence}};
}
/** General deadline utility; tasks are trusted local code, never loaded from AI output or a URL. */
export function withTutorDeadline<T>(task:(signal:AbortSignal)=>Promise<T>,timeoutMs:number,signal?:AbortSignal):Promise<T>{
 if(!Number.isInteger(timeoutMs)||timeoutMs<1||timeoutMs>30000)return Promise.reject(new PlatformContractError('invalid_timeout'));
 return new Promise((resolve,reject)=>{const controller=new AbortController();let done=false;
  const finish=(error:unknown,value?:T)=>{if(done)return;done=true;clearTimeout(timer);signal?.removeEventListener('abort',cancel);error?reject(error):resolve(value!);};
  const cancel=()=>{controller.abort();finish(new PlatformContractError('cancelled'));};
  const timer=setTimeout(()=>{controller.abort();finish(new PlatformContractError('timeout'));},timeoutMs);
  if(signal?.aborted){cancel();return;}signal?.addEventListener('abort',cancel,{once:true});
  Promise.resolve().then(()=>{if(controller.signal.aborted)throw new PlatformContractError('cancelled');return task(controller.signal);}).then(value=>finish(null,value),()=>finish(new PlatformContractError('provider_failure')));
 });
}
const simulated:TutorProviderContract={id:'local-contract-tutor-v1',transport:'local',async respond(request){return {kind:'simulated',label:'Local contract simulation',text:request.language==='zh-CN'?'【模拟契约响应】已验证本地学习上下文。这不是实时 AI 教学或掌握评估。':'SIMULATED CONTRACT RESPONSE: local learning context validated. This is not live AI teaching or a mastery assessment.',evidenceIds:request.context.evidence.map(e=>e.id),resourceIds:[...request.context.resourceIds]};}};
/** Not wired into the existing student Tutor. No network clients, tools/executors or credentials. */
export async function runLocalTutor(input:unknown,selection:TutorSelection,options:{signal?:AbortSignal;timeoutMs:number}):Promise<TutorResponse>{
 if(!selection||!exact(selection,['providerId','transport','permissions'])||selection.providerId!==simulated.id||selection.transport!=='local'||!Array.isArray(selection.permissions)||selection.permissions.some(p=>!safePermissions.includes(p))||new Set(selection.permissions).size!==selection.permissions.length)throw new PlatformContractError('tutor_provider_not_authorized');
 const request=validateTutorQuestion(input);if(request.requestedTools.some(p=>!selection.permissions.includes(p)))throw new PlatformContractError('tutor_permission_denied');
 // Tools are declarations only; even readonly tools are not automatically executed.
 return withTutorDeadline(signal=>simulated.respond(request,signal),options.timeoutMs,options.signal);
}
