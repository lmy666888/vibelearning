import type {LearningCatalog,LearningProgress,AssessmentRecord,EvidenceProvenance,AssessmentReference} from './contracts';
export class DomainContractError extends Error {constructor(readonly code:string){super(code);this.name='DomainContractError';}}
const fail=(code:string):never=>{throw new DomainContractError(code);};
function object(v:unknown):Record<string,unknown>{if(!v||typeof v!=='object'||Array.isArray(v)||![Object.prototype,null].includes(Object.getPrototypeOf(v)))return fail('invalid_object');for(const d of Object.values(Object.getOwnPropertyDescriptors(v)))if(!('value' in d))fail('accessor_not_allowed');return v as Record<string,unknown>;}
function exact(v:unknown,keys:readonly string[]){const r=object(v);if(Object.keys(r).sort().join()!==[...keys].sort().join())fail('unexpected_fields');return r;}
function text(v:unknown,max=2000){if(typeof v!=='string'||!v.trim()||v.length>max)return fail('invalid_text');return v;}
function id(v:unknown){const s=text(v,120);if(!/^[A-Za-z][A-Za-z0-9._:-]*$/.test(s))fail('invalid_id');return s;}
function list(v:unknown,max=256):unknown[]{if(!Array.isArray(v)||v.length>max)return fail('invalid_list');return v;}
function ids(v:unknown){const a=list(v).map(id);if(new Set(a).size!==a.length)fail('duplicate_reference');return a;}
function localized(v:unknown){const r=exact(v,['en','zh-CN']);text(r.en);text(r['zh-CN']);}
const AVAIL=['implemented','supported-unavailable','experimental','planned'];
function availability(v:unknown){if(!AVAIL.includes(v as string))fail('invalid_availability');}
function member(v:unknown,allowed:readonly unknown[],code='invalid_value'){if(!allowed.includes(v))fail(code);}
function timestamp(v:unknown,now:number){if(!Number.isSafeInteger(v)||Number(v)<0||Number(v)>now+300000)fail('invalid_timestamp');}
function json(raw:string,max=262144){if(typeof raw!=='string'||new TextEncoder().encode(raw).length>max)fail('document_too_large');try{return JSON.parse(raw) as unknown;}catch{return fail('invalid_json');}}
function freeze<T>(v:T):T{if(v&&typeof v==='object'){Object.values(v).forEach(freeze);Object.freeze(v);}return v;}
const rows=['subjects','modules','topics','concepts','objectives','activities','paths','interactions'] as const;
function same(a:readonly string[],b:readonly string[]){return [...a].sort().join() === [...b].sort().join();}
/** General graph validation; no hardcoded subject/topic/concept IDs or grading rules. */
export function validateCatalog(input:unknown):LearningCatalog{
 const r=exact(input,['schemaVersion',...rows]);if(r.schemaVersion!==1)fail('unsupported_schema_version');
 const indexes=new Map<string,Map<string,Record<string,unknown>>>();
 for(const collection of rows){const index=new Map<string,Record<string,unknown>>();for(const row of list(r[collection])){const p=object(row),key=id(p.id);if(index.has(key))fail('duplicate_'+collection);index.set(key,p);}indexes.set(collection,index);}
 const get=(kind:string,key:unknown)=>indexes.get(kind)?.get(id(key))??fail('broken_'+kind+'_reference');
 const owned=(kind:string,subject:unknown,key:unknown)=>{const row=get(kind,key);if(row.subjectId!==subject)fail('cross_subject_reference');return row;};
 const refs=(kind:string,values:unknown,subject?:unknown)=>ids(values).map(key=>subject===undefined?get(kind,key):owned(kind,subject,key));
 for(const p of indexes.get('interactions')!.values()){
  exact(p,['id','availability','renderer']);member(p.id,['numeric-simulation','algorithm-visualization','scientific-experiment','guided-practice','reassessment','argument-mapping','scenario-decision','guided-reflection'],'unsupported_interaction');availability(p.availability);member(p.renderer,['existing-web','none']);
  if(p.availability==='implemented'&&p.renderer!=='existing-web'||p.availability!=='implemented'&&p.renderer!=='none')fail('invalid_interaction_capability');
 }
 for(const p of indexes.get('subjects')!.values()){
  exact(p,['schemaVersion','id','name','description','languages','conceptIds','moduleIds','pathIds','interactionIds','availability','resources','assessment','clients']);if(p.schemaVersion!==1)fail('unsupported_schema_version');localized(p.name);localized(p.description);availability(p.availability);
  const languages=ids(p.languages);if(!languages.length||languages.some(x=>!['en','zh-CN'].includes(x)))fail('unsupported_language');refs('concepts',p.conceptIds,p.id);refs('modules',p.moduleIds,p.id);refs('paths',p.pathIds,p.id);const used=refs('interactions',p.interactionIds);
  if(p.availability==='implemented'&&(!ids(p.conceptIds).length||!ids(p.moduleIds).length||used.some(x=>x.availability!=='implemented')))fail('unavailable_subject_capability');
  member(p.resources,['curated-local','required-unavailable']);member(p.assessment,['deterministic-local','advisory-only']);const clients=exact(p.clients,['web','ios']);availability(clients.web);if(clients.ios!=='planned'||p.availability!=='implemented'&&clients.web==='implemented')fail('unapproved_client');
  if(p.availability==='implemented'&&p.assessment!=='deterministic-local')fail('advisory_subject_not_implemented');
 }
 for(const p of indexes.get('modules')!.values()){exact(p,['id','subjectId','name','topicIds','availability']);get('subjects',p.subjectId);localized(p.name);availability(p.availability);refs('topics',p.topicIds,p.subjectId).forEach(t=>{if(t.moduleId!==p.id)fail('invalid_module_topic');});}
 for(const p of indexes.get('topics')!.values()){
  exact(p,['id','subjectId','moduleId','name','description','conceptIds','prerequisiteIds','objectiveIds','availability']);get('subjects',p.subjectId);owned('modules',p.subjectId,p.moduleId);localized(p.name);localized(p.description);availability(p.availability);refs('topics',p.prerequisiteIds);refs('objectives',p.objectiveIds,p.subjectId);
  refs('concepts',p.conceptIds,p.subjectId).forEach(c=>{if(c.topicId!==p.id)fail('invalid_topic_concept');});
 }
 for(const p of indexes.get('concepts')!.values()){
  exact(p,['id','subjectId','topicId','name','prerequisiteIds','objectiveIds','availability']);get('subjects',p.subjectId);const topic=owned('topics',p.subjectId,p.topicId);if(!ids(topic.conceptIds).includes(id(p.id)))fail('orphan_concept');localized(p.name);availability(p.availability);refs('concepts',p.prerequisiteIds);refs('objectives',p.objectiveIds,p.subjectId);
 }
 for(const p of indexes.get('objectives')!.values()){exact(p,['id','subjectId','conceptIds','description']);get('subjects',p.subjectId);localized(p.description);refs('concepts',p.conceptIds,p.subjectId);}
 for(const p of indexes.get('activities')!.values()){
  exact(p,['id','subjectId','topicId','conceptIds','objectiveIds','interactionId','availability']);const subject=get('subjects',p.subjectId),topic=owned('topics',p.subjectId,p.topicId),interaction=get('interactions',p.interactionId);availability(p.availability);
  if(!ids(subject.interactionIds).includes(id(p.interactionId)))fail('undeclared_interaction');if(p.availability==='implemented'&&(subject.availability!=='implemented'||topic.availability!=='implemented'||interaction.availability!=='implemented'))fail('unavailable_activity');
  refs('concepts',p.conceptIds,p.subjectId).forEach(c=>{if(c.topicId!==p.topicId)fail('cross_topic_activity');});refs('objectives',p.objectiveIds,p.subjectId);
 }
 for(const p of indexes.get('paths')!.values()){exact(p,['id','subjectId','name','activityIds','optional','availability']);get('subjects',p.subjectId);localized(p.name);availability(p.availability);if(typeof p.optional!=='boolean')fail('invalid_path');const activities=refs('activities',p.activityIds,p.subjectId);if(p.availability==='implemented'&&(!activities.length||activities.some(a=>a.availability!=='implemented')))fail('unavailable_path');}
 for(const s of indexes.get('subjects')!.values())for(const [kind,key] of [['concepts','conceptIds'],['modules','moduleIds'],['paths','pathIds']] as const){const ownedIds=[...indexes.get(kind)!.values()].filter(p=>p.subjectId===s.id).map(p=>id(p.id));if(!same(ids(s[key]),ownedIds))fail('incomplete_subject_index');}
 for(const m of indexes.get('modules')!.values())if(!same(ids(m.topicIds),[...indexes.get('topics')!.values()].filter(t=>t.moduleId===m.id).map(t=>id(t.id))))fail('incomplete_module_index');
 for(const kind of ['topics','concepts']){const visiting=new Set<string>(),done=new Set<string>();function visit(key:string){if(visiting.has(key))fail('circular_prerequisite');if(done.has(key))return;visiting.add(key);for(const p of ids(get(kind,key).prerequisiteIds))visit(p);visiting.delete(key);done.add(key);}for(const key of indexes.get(kind)!.keys())visit(key);}
 return freeze(structuredClone(input)) as LearningCatalog;
}
export function decodeCatalog(raw:string){return validateCatalog(json(raw));}
function scope(r:Record<string,unknown>,catalog:LearningCatalog){const s=catalog.subjects.find(s=>s.id===r.subjectId),a=catalog.activities.find(a=>a.id===r.activityId);if(!s||!a||a.subjectId!==s.id||!a.conceptIds.includes(id(r.conceptId))||!s.conceptIds.includes(id(r.conceptId)))fail('invalid_learning_scope');return {subject:s!,activity:a!};}
export function validateProvenance(input:unknown):EvidenceProvenance{
 const p=object(input);switch(p.kind){
  case 'local-engine':exact(p,['kind','engineId','referenceIds','trust']);member(p.engineId,['existing-lesson-v1','local-reassessment-v1']);if(p.trust!=='local-practice-only'||!ids(p.referenceIds).length)fail('invalid_provenance');break;
  case 'local-ui':case 'user-report':exact(p,['kind','referenceIds','trust']);if(p.trust!=='unverified')fail('invalid_provenance');break;
  case 'rubric':exact(p,['kind','referenceIds','trust','reviewStatus','humanReviewRequired']);member(p.reviewStatus,['unreviewed','pending','reviewed']);if(p.trust!=='advisory'||p.humanReviewRequired!==true)fail('invalid_provenance');break;
  case 'ai-formative':exact(p,['kind','referenceIds','trust','provider']);member(p.provider,['local-reviewed-tutor','mock','disabled-ai-gateway']);if(p.trust!=='informational')fail('invalid_provenance');break;
  default:fail('invalid_provenance');
 }ids(p.referenceIds);return structuredClone(input) as EvidenceProvenance;
}
function reference(v:unknown):AssessmentReference{const r=exact(v,['sessionId','attemptId','itemId','itemVersion']);id(r.sessionId);id(r.attemptId);id(r.itemId);if(r.itemVersion!==1)fail('unsupported_item_version');return r as unknown as AssessmentReference;}
/** Structural provenance is not proof of authorship; only existing engine adapters may issue records. */
export function validateAssessment(input:unknown,catalog:LearningCatalog,now=Date.now()):AssessmentRecord{
 const p=object(input),common=['schemaVersion','id','subjectId','conceptId','activityId','recordedAt','trustedExam','masteryAuthority','kind','authority','provenance'];if(p.schemaVersion!==1)fail('unsupported_schema_version');id(p.id);const owner=scope(p,catalog);timestamp(p.recordedAt,now);if(p.trustedExam!==false||p.masteryAuthority!==false)fail('unauthorized_assessment_authority');const provenance=validateProvenance(p.provenance);
 if(p.kind==='deterministic'){if(owner.subject.assessment!=='deterministic-local'||owner.subject.availability!=='implemented'||owner.activity.availability!=='implemented')fail('deterministic_assessment_unavailable');exact(p,[...common,'outcome','reference']);member(p.outcome,['correct','incorrect']);reference(p.reference);if(p.authority!=='local-practice'||provenance.kind!=='local-engine'||provenance.engineId!=='local-reassessment-v1')fail('unauthorized_assessment_authority');}
 else if(p.kind==='rubric'){exact(p,[...common,'criteria','confidence','limitations']);if(p.authority!=='advisory'||provenance.kind!=='rubric'||p.confidence!=='not-calibrated')fail('unauthorized_assessment_authority');const seen=new Set<string>();for(const row of list(p.criteria,16)){const c=exact(row,['id','feedback']),key=id(c.id);if(seen.has(key))fail('duplicate_criterion');seen.add(key);localized(c.feedback);}if(!seen.size)fail('missing_criteria');localized(p.limitations);}
 else if(p.kind==='ai-formative'){exact(p,[...common,'feedback','confidence','limitations']);if(p.authority!=='informational'||provenance.kind!=='ai-formative'||p.confidence!=='not-calibrated')fail('unauthorized_assessment_authority');localized(p.feedback);localized(p.limitations);}
 else fail('unsupported_assessment_kind');return freeze(structuredClone(input)) as AssessmentRecord;
}
export function validateProgress(input:unknown,catalog:LearningCatalog,now=Date.now()):LearningProgress{
 const p=exact(input,['schemaVersion','subjectId','conceptId','activityId','state','provenance','assessmentReference','lastInteractionAt','nextActivityId']);if(p.schemaVersion!==1)fail('unsupported_schema_version');const owner=scope(p,catalog);member(p.state,['not-started','activity-opened','resource-opened','user-reported-completion','practice-attempted','reassessment-completed'],'unsupported_progress_state');
 if(['practice-attempted','reassessment-completed'].includes(p.state as string)&&(owner.subject.availability!=='implemented'||owner.activity.availability!=='implemented'||p.state==='reassessment-completed'&&owner.subject.assessment!=='deterministic-local'))fail('progress_activity_unavailable');
 if(p.nextActivityId!==null&&!catalog.activities.some(a=>a.id===p.nextActivityId&&a.subjectId===p.subjectId&&a.availability==='implemented'))fail('invalid_next_activity');
 if(p.state==='not-started'){if(p.lastInteractionAt!==null||p.provenance!==null||p.assessmentReference!==null)fail('invalid_initial_progress');}
 else {timestamp(p.lastInteractionAt,now);const provenance=validateProvenance(p.provenance);
  if(['activity-opened','resource-opened'].includes(p.state as string)&&provenance.kind!=='local-ui'||p.state==='user-reported-completion'&&provenance.kind!=='user-report'||p.state==='practice-attempted'&&(provenance.kind!=='local-engine'||provenance.engineId!=='existing-lesson-v1')||p.state==='reassessment-completed'&&(provenance.kind!=='local-engine'||provenance.engineId!=='local-reassessment-v1'))fail('invalid_progress_provenance');
  if(p.state==='reassessment-completed')reference(p.assessmentReference);else if(p.assessmentReference!==null)fail('unexpected_assessment_reference');
 }return freeze(structuredClone(input)) as LearningProgress;
}
export function decodeProgress(raw:string,catalog:LearningCatalog,now=Date.now()){return validateProgress(json(raw,32768),catalog,now);}
export function serializeProgress(value:LearningProgress,catalog:LearningCatalog,now=Date.now()){return JSON.stringify(validateProgress(value,catalog,now));}
