/** Reviewer inventory derived from existing owners. Not a second curriculum, evaluator or learner store. */
import {knowledgeTopics} from './knowledge';
import {explanations,aliases} from '../assistant/content';
import {resources,isRecommendableResource} from './resources';
import {rules} from './diagnosis';
import {itemsFor} from './reassessmentItems';
import {webLearningCatalog} from '../platform/subjects';
import {topics as mathTopics} from '../math/curriculum';
export function educationalCoverage() {
 return knowledgeTopics.flatMap(topic=>topic.conceptIds.map(conceptId=>{
  const explanation=explanations.find(e=>e.conceptId===conceptId),rule=rules.find(r=>r.conceptId===conceptId);
  const concept=webLearningCatalog.concepts.find(c=>c.id===conceptId)!;
  const videos=resources.filter(r=>r.conceptIds.includes(conceptId)&&r.topicIds.includes(topic.id));
  return {
   subjectId:topic.subject,labId:topic.subject,topicId:topic.id,conceptId,title:concept.name,
   objectives:webLearningCatalog.objectives.filter(o=>concept.objectiveIds.includes(o.id)),
   explanation:explanation?{id:explanation.id,review:explanation.review}:null,
   aliases:aliases[conceptId].map(pattern=>pattern.source),
   interaction:topic.subject==='math'?mathTopics.find(t=>t.id===topic.id)!.modelId:topic.subject==='physics'?'uniform-electric-field':'reference-linked-list-trace',
   practice:{kind:'existing-guided-lesson',lessonIds:topic.lessonIds},
   reassessment:rule?itemsFor(rule.id).map(q=>({id:q.id,role:q.role,version:q.version})):[],
   resources:videos.map(r=>({id:r.id,provider:r.provider,language:r.language,title:r.title,
    objectiveKeys:topic.objectiveKeys,review:r.review,metadataVerification:r.sourceVerification,
    playback:r.embedding,difficulty:'unknown',durationSeconds:null})),
   coverage:'partially-supported',
   gaps:[...(videos.some(r=>r.review.status==='human_approved')?[]:['human-approved-resource-missing']),
    ...(!explanation?['explanation-missing']:explanation.review.status!=='human_approved'?['human-explanation-review-required']:[])],
  };
 }));
}
export function educationalReviewQueue() {
 return [...educationalCoverage().flatMap(c=>[
  ...(c.explanation?[{kind:'explanation',id:c.explanation.id,conceptId:c.conceptId,review:c.explanation.review,
   eligibleForRecommendation:false,reason:'Automated numeric/invariant checks cover examples only; bilingual instructional approval remains absent.'}]:[]),
  ...c.resources.map(r=>({kind:'resource',id:r.id,conceptId:c.conceptId,review:r.review,
   eligibleForRecommendation:isRecommendableResource(resources.find(resource=>resource.id===r.id)!),
   reason:'Historically recorded source metadata and internal topic association only; video content, difficulty, duration and educational suitability need human review.'})),
 ]),...resources.filter(r=>!r.topicIds.length&&r.activityMappings?.length).map(r=>({kind:'resource',id:r.id,conceptId:r.activityMappings![0].conceptId,review:r.review,eligibleForRecommendation:isRecommendableResource(r),reason:'Publisher page and English transcript checked; instructional suitability, exact segments and playback remain subject to human review.'}))];
}
