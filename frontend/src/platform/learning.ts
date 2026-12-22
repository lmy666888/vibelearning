/** Compatibility projections, never alternate curriculum/evidence databases. */
import {knowledgeTopics,knowledgeForLesson,validateKnowledge,concepts} from '../intelligence/knowledge';
import type {LearningActivity} from './contracts';
export {knowledgeTopics,knowledgeForLesson,validateKnowledge,concepts};
export {validateEvidence,decodeEvidence} from '../intelligence/evidence';
export {validateSession,decodeSessions} from '../intelligence/reassessment';
export {decodeProgress} from '../learning/progress';
export const learningActivities:readonly LearningActivity[]=knowledgeTopics.flatMap(t=>t.lessonIds.map(id=>({id,topicId:t.id,conceptIds:t.conceptIds,kind:'guided-lesson' as const,evidenceVersion:1 as const})));
