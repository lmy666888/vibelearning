/** Web projection only; all evidence validation and grading stay with their original owners. */
import type {Lesson} from '../../learning/contracts';
import type {LearningEvidence} from '../../intelligence/evidence';
import type {ReassessmentSession} from '../../intelligence/reassessment';
import {resources} from '../../intelligence/resources';
import {webLearningCatalog} from '../subjects';
import {projectLearningProgress,projectExistingAssessment} from './learningProgress';
import {validateSessionSnapshot} from '../domain/session';
import type {LearningResourceReference,LearningSessionSnapshot} from '../domain/contracts';
export function currentResourceReferences():readonly LearningResourceReference[] {
 return resources.flatMap(r=>r.conceptIds.map(conceptId=>({
  schemaVersion:1 as const,id:r.id,subjectId:webLearningCatalog.concepts.find(c=>c.id===conceptId)!.subjectId,
  conceptId,language:r.language,sourceVersion:1 as const,reviewStatus:r.review.status,
  metadataVerification:r.sourceVerification==='primary_metadata_checked'?'historical-metadata-record' as const:'unverified' as const,
 })));
}
export function projectLearningSession(lesson:Lesson,events:readonly LearningEvidence[],session?:ReassessmentSession,resourceIds:readonly string[]=[],now=Date.now()) {
 const progress=projectLearningProgress(lesson,events,session,now);
 const assessment=session?projectExistingAssessment(session,events,now):null;
 let snapshot:LearningSessionSnapshot|null=null;
 try {
  snapshot=validateSessionSnapshot({schemaVersion:1,subjectId:progress.subjectId,activityId:progress.activityId,
   progress,durability:'derived-in-memory',contentVersion:1,capturedAt:now,resourceIds},webLearningCatalog,
   {currentProgress:progress,resources:currentResourceReferences(),assessments:assessment?[assessment]:[],now});
 } catch { /* Invalid optional references never change original progress or erase learner state. */ }
 return {progress,snapshot};
}
