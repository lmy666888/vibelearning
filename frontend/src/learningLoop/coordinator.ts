import {classify,type Language} from '../assistant/core';
import {knowledgeTopic,type Concept,type KnowledgeTopicId} from '../intelligence/knowledge';
import {resources,isRecommendableResource} from '../intelligence/resources';
import type {PlatformResourceReference} from '../platform/resourceProvider';
export {transition,type LoopState,type LoopEvent} from './stateMachine';
/** Existing aliases plus explicit, topic-owned selection. Never infer new concept IDs. */
export function resolveConcept(question:string,topic:KnowledgeTopicId,selected?:Concept){
 if(selected)return knowledgeTopic(topic).conceptIds.includes(selected)?{kind:'matched' as const,conceptId:selected}:{kind:'clarification' as const};
 return classify(question,topic);
}
/** No network or new catalog. Metadata review and instructional human review remain distinct. */
export function rankResources(rows:readonly PlatformResourceReference[],concept:Concept,topic:KnowledgeTopicId,locale:Language,humanOnly=false,crossLanguageOptIn=false){
 return rows.filter(row=>(row.resource.language===locale||crossLanguageOptIn)&&resources.includes(row.resource)&&isRecommendableResource(row.resource)&&row.resource.conceptIds.includes(concept)&&row.resource.topicIds.includes(topic)&&(!humanOnly||row.resource.humanReview==='reviewed'&&row.resource.instructionalReview==='human_reviewed'))
 .map(row=>({...row,crossLanguage:row.resource.language!==locale})).sort((a,b)=>{
  const score=(r:PlatformResourceReference)=>[r.resource.conceptIds.includes(concept),r.resource.topicIds.includes(topic),r.resource.language===locale,r.resource.humanReview==='reviewed'&&r.resource.instructionalReview==='human_reviewed'];
  const x=score(a),y=score(b);for(let i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]?-1:1;return a.resource.id.localeCompare(b.resource.id);
 });
}
