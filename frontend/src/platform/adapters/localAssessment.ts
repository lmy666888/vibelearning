import {reassessment,type createReassessmentStore} from '../../intelligence/reassessment';
import {assessmentItem,itemsFor} from '../../intelligence/reassessmentItems';
import {evidence,type LearningEvidence} from '../../intelligence/evidence';
import {learningFeedback} from '../../intelligence/learningFeedback';
import {rules} from '../../intelligence/diagnosis';
import {PlatformContractError,type AssessmentProvider} from '../contracts';
export function createLocalAssessmentProvider(api:ReturnType<typeof createReassessmentStore>=reassessment,events:()=>readonly LearningEvidence[]=()=>evidence.store.getState().events):AssessmentProvider{return {
 id:'local-reassessment-v1',mode:'deterministic',transport:'local',
 questions(id){if(!rules.some(r=>r.id===id))throw new PlatformContractError('unknown_misconception');return itemsFor(id);},
 evaluate(id,version,answer){const q=assessmentItem(id);if(version!==q.version||!['a','b','c'].includes(answer as string))throw new PlatformContractError('invalid_assessment_answer');const correct=answer===q.correct;return {kind:'deterministic',outcome:correct?'correct':'incorrect',explanation:correct?q.correctExplanation:q.incorrectExplanation,trustedExam:false};},
 start(id){return api.start(id);},
 recordAttempt(id,answer){api.load();const s=api.store.getState().sessions.find(s=>s.id===id);if(!s)return {recorded:false};this.evaluate(s.currentItemId,1,answer);if(!api.select(id,answer)||!api.submit(id))return {recorded:false};const result=api.store.getState(),updated=result.sessions.find(s=>s.id===id)!;return {recorded:true,attempt:structuredClone(updated.attempts.at(-1)!),evidenceIds:[...updated.sourceEvidenceIds],durability:result.saveError?'memory-only':'saved'};},
 feedback(id){const s=api.store.getState().sessions.find(s=>s.id===id);if(!s)throw new PlatformContractError('unknown_session');return learningFeedback(s,events());}
};}
export const localAssessmentProvider=createLocalAssessmentProvider();
