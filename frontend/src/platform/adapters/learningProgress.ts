/** Read-only projection. No storage reads, writes, accounts, scoring or network. */
import {knowledgeForLesson} from '../../intelligence/knowledge';
import {validateEvidence,RETENTION_MS,type LearningEvidence} from '../../intelligence/evidence';
import {validateSession,sourceEvidence,type ReassessmentSession} from '../../intelligence/reassessment';
import type {Lesson} from '../../learning/progress';
import {webLearningCatalog} from '../subjects';
import {validateProgress,validateAssessment} from '../domain/validation';
import type {LearningProgress,AssessmentRecord} from '../domain/contracts';
export function projectExistingAssessment(session:ReassessmentSession,events:readonly LearningEvidence[],now=Date.now()):AssessmentRecord|null{
 try{
  const checked=validateSession(session,now),linked=sourceEvidence(checked,events,now),last=checked.attempts.at(-1);if(!linked.length||!last)return null;
  const owner=knowledgeForLesson(linked[0].lessonId);
  return validateAssessment({schemaVersion:1,id:last.id,subjectId:owner.subject,conceptId:owner.conceptIds[0],activityId:linked[0].lessonId,recordedAt:last.submittedAt,trustedExam:false,masteryAuthority:false,kind:'deterministic',authority:'local-practice',outcome:last.outcome,reference:{sessionId:checked.id,attemptId:last.id,itemId:last.itemId,itemVersion:last.itemVersion},provenance:{kind:'local-engine',engineId:'local-reassessment-v1',referenceIds:linked.map(e=>e.id),trust:'local-practice-only'}},webLearningCatalog,now);
 }catch{return null;}
}
export function projectLearningProgress(lesson:Lesson,events:readonly LearningEvidence[],session?:ReassessmentSession,now=Date.now()):LearningProgress{
 const owner=knowledgeForLesson(lesson),base={schemaVersion:1 as const,subjectId:owner.subject,conceptId:owner.conceptIds[0],activityId:lesson,nextActivityId:null};
 // Copies only existing validated metadata, never code, answers or browser-wide history.
 const valid=events.filter(e=>e.lessonId===lesson).flatMap(e=>{try{return [validateEvidence(e,now)];}catch{return [];}}).filter(e=>e.recordedAt>=now-RETENTION_MS).sort((a,b)=>a.recordedAt-b.recordedAt);
 const record=session?projectExistingAssessment(session,valid,now):null;
 if(session?.status==='completed'&&record&&record.activityId===lesson&&record.kind==='deterministic')return validateProgress({...base,state:'reassessment-completed',provenance:record.provenance,assessmentReference:record.reference,lastInteractionAt:record.recordedAt},webLearningCatalog,now);
 const last=valid.at(-1);
 return validateProgress({...base,state:last?'practice-attempted':'not-started',provenance:last?{kind:'local-engine',engineId:'existing-lesson-v1',referenceIds:[last.id],trust:'local-practice-only'}:null,assessmentReference:null,lastInteractionAt:last?.recordedAt??null},webLearningCatalog,now);
}
