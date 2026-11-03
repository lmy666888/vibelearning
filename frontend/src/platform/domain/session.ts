import type {LearningCatalog,LearningProgress,LearningResourceReference,LearningSessionSnapshot,AssessmentRecord} from './contracts';
import {DomainContractError,validateProgress,validateAssessment} from './validation';
const fail=(code:string):never=>{throw new DomainContractError(code);};
const MAX_AGE_MS=30*24*60*60*1000;
function record(value:unknown):Record<string,unknown> {
 if(!value||typeof value!=='object'||Array.isArray(value)||![Object.prototype,null].includes(Object.getPrototypeOf(value)))return fail('invalid_session_object');
 for(const d of Object.values(Object.getOwnPropertyDescriptors(value)))if(!('value' in d))fail('accessor_not_allowed');
 return value as Record<string,unknown>;
}
function exact(value:unknown,keys:readonly string[]) {
 const v=record(value);if(Object.keys(v).sort().join()!==[...keys].sort().join())fail('unexpected_session_fields');return v;
}
function canonical(value:unknown):string {
 if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';
 if(value&&typeof value==='object')return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical((value as Record<string,unknown>)[k])).join(',')+'}';
 return JSON.stringify(value);
}
function parsed(raw:string):unknown {
 if(typeof raw!=='string'||new TextEncoder().encode(raw).length>32768)fail('session_too_large');
 try{return JSON.parse(raw);}catch{return fail('invalid_session_json');}
}
function freeze<T>(v:T):T {if(v&&typeof v==='object'){Object.values(v).forEach(freeze);Object.freeze(v);}return v;}
/** `known` is independently supplied by the host content registry, not taken from the payload. */
export function validateResourceReference(value:unknown,catalog:LearningCatalog,known:readonly LearningResourceReference[]):LearningResourceReference {
 const v=exact(value,['schemaVersion','id','subjectId','conceptId','language','sourceVersion','reviewStatus','metadataVerification']);
 if(v.schemaVersion!==1||v.sourceVersion!==1)fail('unsupported_resource_version');
 if((typeof v.id!=='string'||!/^[A-Za-z0-9][A-Za-z0-9._:-]{0,119}$/.test(v.id))
  ||[v.subjectId,v.conceptId].some(id=>typeof id!=='string'||!/^[A-Za-z][A-Za-z0-9._:-]{0,119}$/.test(id))
  ||!['en','zh-CN'].includes(v.language as string)
  ||!['unreviewed','automated_checked','human_review_required','human_approved'].includes(v.reviewStatus as string)
  ||!['historical-metadata-record','unverified'].includes(v.metadataVerification as string))fail('invalid_resource_reference');
 const concept=catalog.concepts.find(c=>c.id===v.conceptId&&c.subjectId===v.subjectId);
 const expected=known.find(r=>r.id===v.id&&r.subjectId===v.subjectId&&r.conceptId===v.conceptId);
 if(!concept||!expected||canonical(v)!==canonical(expected))fail('untrusted_resource_reference');
 return freeze(structuredClone(value)) as LearningResourceReference;
}
export function decodeResourceReference(raw:string,catalog:LearningCatalog,known:readonly LearningResourceReference[]) {
 return validateResourceReference(parsed(raw),catalog,known);
}
export interface SessionVerification {
 // Original engine projection rebuilt independently from current validated local evidence.
 currentProgress:LearningProgress;
 resources:readonly LearningResourceReference[];
 assessments:readonly AssessmentRecord[];
 now?:number;
}
/** Validation is not authentication. JSON claims alone never confer completion or mastery.
 * Current source records must be revalidated by the existing host adapter before this call.
 */
export function validateSessionSnapshot(value:unknown,catalog:LearningCatalog,verification:SessionVerification):LearningSessionSnapshot {
 const raw=record(value),v=exact(raw,['schemaVersion','subjectId','activityId','progress','durability','contentVersion','capturedAt',...('resourceIds' in raw?['resourceIds']:[])]);
 if(v.schemaVersion!==1||v.contentVersion!==1)fail('unsupported_session_version');
 const now=verification.now??Date.now();
 if(!Number.isSafeInteger(now)||!Number.isSafeInteger(v.capturedAt)||Number(v.capturedAt)<0
   ||Number(v.capturedAt)>now+300000||Number(v.capturedAt)<now-MAX_AGE_MS)fail('stale_learning_session');
 if(v.durability!=='derived-in-memory')fail('unauthorized_session_authority');
 const progress=validateProgress(v.progress,catalog,now),current=validateProgress(verification.currentProgress,catalog,now);
 if(v.subjectId!==progress.subjectId||v.activityId!==progress.activityId||canonical(progress)!==canonical(current))fail('stale_or_forged_progress');
 const ids='resourceIds' in v?v.resourceIds:[];
 const resourceIds:unknown[]=Array.isArray(ids)?ids:fail('invalid_session_resources');
 if(resourceIds.length>8||new Set(resourceIds).size!==resourceIds.length)fail('invalid_session_resources');
 const validatedIds:string[]=[];
 for(const id of resourceIds){
  const reference=verification.resources.find(r=>r.id===id&&r.subjectId===progress.subjectId&&r.conceptId===progress.conceptId);
  if(!reference)fail('cross_subject_resource');
  validateResourceReference(reference,catalog,verification.resources);
  validatedIds.push(reference!.id);
 }
 if(progress.assessmentReference){
  const ref=progress.assessmentReference;
  const assessment=verification.assessments.find(a=>a.kind==='deterministic'&&canonical(a.reference)===canonical(ref));
  if(!assessment)fail('stale_assessment_reference');
  const checked=validateAssessment(assessment,catalog,now);
  if(checked.subjectId!==progress.subjectId||checked.activityId!==progress.activityId||checked.conceptId!==progress.conceptId
    ||checked.recordedAt!==progress.lastInteractionAt||checked.recordedAt<now-MAX_AGE_MS)fail('stale_assessment_reference');
 }
 return freeze({...structuredClone(value as LearningSessionSnapshot),progress,resourceIds:validatedIds}) as LearningSessionSnapshot;
}
export function decodeSessionSnapshot(raw:string,catalog:LearningCatalog,verification:SessionVerification) {
 return validateSessionSnapshot(parsed(raw),catalog,verification);
}
export function serializeSessionSnapshot(value:LearningSessionSnapshot,catalog:LearningCatalog,verification:SessionVerification) {
 return JSON.stringify(validateSessionSnapshot(value,catalog,verification));
}
