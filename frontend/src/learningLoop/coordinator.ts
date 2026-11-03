import {classify,type Language} from '../assistant/core';
import {knowledgeTopic,type Concept,type KnowledgeTopicId} from '../intelligence/knowledge';
import {resources} from '../intelligence/resources';
import type {PlatformResourceReference} from '../platform/resourceProvider';
export type LoopState='Exploring'|'Asking'|'Explaining'|'ResourcesAvailable'|'WatchingOrNavigating'|'ReadyToPractice'|'Practicing'|'Reassessing'|'Completed'|'NeedsReview'|'Unavailable';
export type LoopEvent='ask'|'explain'|'resources'|'navigate'|'return'|'practice'|'reassess'|'correct'|'review'|'unavailable'|'cancel';
const transitions:Partial<Record<LoopState,Partial<Record<LoopEvent,LoopState>>>>={
 Exploring:{ask:'Asking'},Asking:{explain:'Explaining',cancel:'Exploring',unavailable:'Unavailable'},Explaining:{resources:'ResourcesAvailable',unavailable:'Unavailable',cancel:'Exploring'},
 ResourcesAvailable:{navigate:'WatchingOrNavigating',practice:'Practicing',reassess:'Reassessing'},WatchingOrNavigating:{practice:'Practicing',reassess:'Reassessing',return:'ReadyToPractice',cancel:'ReadyToPractice'},
 ReadyToPractice:{resources:'ResourcesAvailable',practice:'Practicing',navigate:'WatchingOrNavigating',reassess:'Reassessing'},Practicing:{return:'ReadyToPractice',reassess:'Reassessing'},
 Reassessing:{resources:'ResourcesAvailable',correct:'Completed',review:'NeedsReview',return:'ReadyToPractice'},Completed:{resources:'ResourcesAvailable',review:'NeedsReview',practice:'Practicing',reassess:'Reassessing'},NeedsReview:{practice:'Practicing',resources:'ResourcesAvailable',reassess:'Reassessing'},Unavailable:{ask:'Asking',practice:'Practicing'}
};
export function transition(state:LoopState,event:LoopEvent):LoopState{return transitions[state]?.[event]??state;}
/** Existing aliases plus explicit, topic-owned selection. Never infer new concept IDs. */
export function resolveConcept(question:string,topic:KnowledgeTopicId,selected?:Concept){
 if(selected)return knowledgeTopic(topic).conceptIds.includes(selected)?{kind:'matched' as const,conceptId:selected}:{kind:'clarification' as const};
 return classify(question,topic);
}
/** No network or new catalog. Metadata review and instructional human review remain distinct. */
export function rankResources(rows:readonly PlatformResourceReference[],concept:Concept,topic:KnowledgeTopicId,locale:Language,humanOnly=false){
 return rows.filter(row=>resources.includes(row.resource)&&row.resource.sourceVerification==='primary_metadata_checked'&&row.resource.humanReview!=='rejected'&&row.resource.instructionalReview!=='unreviewed'&&row.resource.conceptIds.includes(concept)&&row.resource.topicIds.includes(topic)&&(!humanOnly||row.resource.humanReview==='reviewed'&&row.resource.instructionalReview==='human_reviewed'))
 .map(row=>({...row,crossLanguage:row.resource.language!==locale})).sort((a,b)=>{
  const score=(r:PlatformResourceReference)=>[r.resource.conceptIds.includes(concept),r.resource.topicIds.includes(topic),r.resource.language===locale,r.resource.humanReview==='reviewed'&&r.resource.instructionalReview==='human_reviewed'];
  const x=score(a),y=score(b);for(let i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]?-1:1;return a.resource.id.localeCompare(b.resource.id);
 });
}
