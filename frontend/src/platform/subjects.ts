import {courses} from '../learning/courses/catalog';
/** Read-only catalog projection from the single pure Lab metadata source. */
import {labMetadata as labs,validateLabMetadata as validateLabs} from './labMetadata';
import type {LabId,LabMetadata} from './labContracts';
import {extensionTopics} from './extensionCurriculum';
import {knowledgeTopics} from '../intelligence/knowledge';
import {i18n} from '../i18n/index';
import {interactions} from './domain/interactions';
import {createSubjectRegistry} from './domain/registry';
import type {LearningCatalog,Localized} from './domain/contracts';
function localized(key:string):Localized{
 const result={en:i18n.t(key,{lng:'en'}),'zh-CN':i18n.t(key,{lng:'zh-CN'})};
 if(Object.values(result).some(value=>!value||value===key))throw Error('missing_domain_translation');return result;
}
/** Organizational modules/paths project existing Lab/lesson order; no new educational prerequisites. */
export function projectExistingCatalog(entries:readonly LabMetadata[]=labs):LearningCatalog{
 validateLabs(entries);
 const original=knowledgeTopics.filter(t=>entries.some(l=>l.id===t.subject&&l.topicIds.includes(t.id)));
 const topics:{id:string;subject:LabId;name:Localized;description:Localized;conceptIds:readonly string[];prerequisiteIds:readonly string[];objectiveKeys:readonly string[];objectives:readonly Localized[];lessonIds:readonly string[];available:boolean}[]=[...original.map(t=>({id:t.id,subject:t.subject,name:localized(t.titleKey),description:localized(t.descriptionKey),conceptIds:t.conceptIds,prerequisiteIds:t.prerequisiteIds,objectiveKeys:t.objectiveKeys,objectives:t.objectiveKeys.map(id=>localized(id)),lessonIds:t.lessonIds,available:t.available})),...extensionTopics.filter(t=>entries.some(l=>l.id===t.subject&&l.topicIds.includes(t.id))).map(t=>({id:t.id,subject:t.subject,name:t.name,description:t.description,conceptIds:t.conceptIds,prerequisiteIds:[],objectiveKeys:[`${t.id}:objective`],objectives:[t.objective],lessonIds:[t.id],available:true}))];
 const known=new Set(topics.map(t=>t.id));
 for(const c of courses)if(!known.has(c.id)&&entries.some(l=>l.id===c.lab&&l.topicIds.includes(c.id)))topics.push({id:c.id,subject:c.lab,name:c.name,description:c.explanation,conceptIds:c.conceptIds,prerequisiteIds:c.prerequisites,objectiveKeys:c.objectives.map((_,i)=>`${c.id}:objective:${i}`),objectives:c.objectives,lessonIds:[c.id],available:true});
 const availability=(id:string,active=true)=>active&&entries.some(l=>l.id===id&&l.availability==='implemented')?'implemented' as const:'supported-unavailable' as const;
 return {
  schemaVersion:1,interactions,
  subjects:entries.map(l=>({schemaVersion:1,id:l.id,name:localized(l.titleKey),description:localized(l.descriptionKey),languages:['en','zh-CN'],conceptIds:topics.filter(t=>l.topicIds.includes(t.id)).flatMap(t=>[...t.conceptIds]),moduleIds:[`${l.id}:module`],pathIds:[`${l.id}:existing-lessons`],interactionIds:[l.primaryInteraction!,...(l.capabilities.includes('guided-learning')?['guided-practice' as const]:[]),...(l.capabilities.includes('reassessment')?['reassessment' as const]:[])],availability:l.availability==='implemented'?'implemented':'supported-unavailable',resources:'curated-local',assessment:'deterministic-local',clients:{web:l.availability==='implemented'?'implemented':'supported-unavailable',ios:'planned'}})),
  modules:entries.map(l=>({id:`${l.id}:module`,subjectId:l.id,name:localized(l.titleKey),topicIds:l.topicIds,availability:availability(l.id)})),
  topics:topics.map(t=>({id:t.id,subjectId:t.subject,moduleId:`${t.subject}:module`,name:t.name,description:t.description,conceptIds:t.conceptIds,prerequisiteIds:t.prerequisiteIds,objectiveIds:t.objectiveKeys,availability:availability(t.subject,t.available)})),
  concepts:topics.flatMap(t=>t.conceptIds.map(id=>({id,subjectId:t.subject,topicId:t.id,name:t.name,prerequisiteIds:[],objectiveIds:t.objectiveKeys,availability:availability(t.subject,t.available)}))),
  objectives:topics.flatMap(t=>t.objectiveKeys.map((id,i)=>({id,subjectId:t.subject,conceptIds:t.conceptIds,description:t.objectives[i]}))),
  activities:topics.flatMap(t=>t.lessonIds.map(id=>({id,subjectId:t.subject,topicId:t.id,conceptIds:t.conceptIds,objectiveIds:t.objectiveKeys,interactionId:'guided-practice' as const,availability:availability(t.subject,t.available)}))),
  paths:entries.map(l=>({id:`${l.id}:existing-lessons`,subjectId:l.id,name:localized(l.titleKey),activityIds:topics.filter(t=>t.subject===l.id).flatMap(t=>[...t.lessonIds]),optional:true,availability:availability(l.id,topics.filter(t=>t.subject===l.id).every(t=>t.available))}))
 };
}
export const subjectRegistry=createSubjectRegistry(projectExistingCatalog());
export const webLearningCatalog=subjectRegistry.catalog;
/** Web availability reads metadata only; renderer bindings live in webWorkspaces. */
export function availableWebSubjects(){return labs.flatMap(l=>{const subject=subjectRegistry.get(l.id);return subject.availability==='implemented'&&subject.clients.web==='implemented'?[{subject,labId:l.id as LabId}]:[];});}
