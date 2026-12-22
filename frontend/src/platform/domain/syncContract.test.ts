import {it,expect} from 'vitest';
import contract from '../../../../shared/learning-sync-contract.json';
import {knowledgeTopics} from '../../intelligence/knowledge';
it('keeps the versioned server wire projection aligned with the original five lesson scopes',()=>{
 const scopes=knowledgeTopics.flatMap(t=>t.lessonIds.map(activityId=>({labId:t.subject,topicId:t.id,conceptId:t.conceptIds[0],activityId})));
 expect([...contract.scopes].sort((a,b)=>a.activityId.localeCompare(b.activityId))).toEqual(scopes.sort((a,b)=>a.activityId.localeCompare(b.activityId)));
 expect(contract.version).toBe(1);expect(contract.authority).toBe('client-reported-only');expect(contract.maxBatch).toBe(20);
});
