import {topics as mathTopics,type Stage} from '../math/curriculum';
import {LESSONS,type Lesson} from '../learning/contracts';
export type Subject='physics'|'cs'|'math';
export type Concept='function-translations'|'secant-derivative'|'signed-area'|'charge-direction'|'saved-successor';
export type KnowledgeTopicId='math-functions'|'math-derivatives'|'math-integrals'|'uniform-electric-field'|'reverse-linked-list';
export interface KnowledgeTopic {id:KnowledgeTopicId;subject:Subject;titleKey:string;descriptionKey:string;educationStages:readonly Stage[];prerequisiteIds:readonly KnowledgeTopicId[];conceptIds:readonly Concept[];objectiveKeys:readonly string[];lessonIds:readonly Lesson[];relatedTopicIds:readonly KnowledgeTopicId[];resourceIds:readonly string[];available:boolean}
const mathLinks={
 'math-functions':{concept:'function-translations',resources:['ka-shifts','cn-transformations']},
 'math-derivatives':{concept:'secant-derivative',resources:['3b1b-derivative']},
 'math-integrals':{concept:'signed-area',resources:['3b1b-integration']}
} as const;
/** Project the M3 registry, retaining its IDs, stages, prerequisites and lesson ownership. */
export const knowledgeTopics:readonly KnowledgeTopic[]=[...mathTopics.map(topic=>({id:topic.id,subject:topic.subject,titleKey:topic.titleKey,descriptionKey:topic.descriptionKey,educationStages:topic.stages,prerequisiteIds:topic.prerequisites,conceptIds:[mathLinks[topic.id].concept],objectiveKeys:[`math:${topic.lessonIds[0]}_objective`],lessonIds:topic.lessonIds,relatedTopicIds:mathTopics.filter(t=>t.id!==topic.id).map(t=>t.id),resourceIds:mathLinks[topic.id].resources,available:topic.availability==='implemented'})),
 {id:'uniform-electric-field',subject:'physics',titleKey:'intelligence:topic_physics',descriptionKey:'common:journey_physics_objective',educationStages:['high','undergraduate'],prerequisiteIds:[],conceptIds:['charge-direction'],objectiveKeys:['common:journey_physics_objective'],lessonIds:['physics'],relatedTopicIds:['math-functions'],resourceIds:['ka-electric-field'],available:true},
 {id:'reverse-linked-list',subject:'cs',titleKey:'intelligence:topic_cs',descriptionKey:'common:journey_cs_objective',educationStages:['high','undergraduate'],prerequisiteIds:[],conceptIds:['saved-successor'],objectiveKeys:['common:journey_cs_objective'],lessonIds:['cs'],relatedTopicIds:[],resourceIds:['neetcode-reverse'],available:true}
];
export const concepts:readonly Concept[]=['function-translations','secant-derivative','signed-area','charge-direction','saved-successor'];
export function validateKnowledge(topics:readonly KnowledgeTopic[]){const ids=new Set(topics.map(t=>t.id)),lessons=new Set<string>();if(ids.size!==topics.length)throw Error('duplicate_topic');for(const t of topics){if(!t.available||!t.conceptIds.length||t.conceptIds.some(c=>!concepts.includes(c))||[...t.prerequisiteIds,...t.relatedTopicIds].some(id=>!ids.has(id)))throw Error('invalid_topic_reference');for(const l of t.lessonIds){if(!LESSONS.includes(l)||lessons.has(l))throw Error('invalid_lesson_reference');lessons.add(l);}}if(lessons.size!==LESSONS.length)throw Error('missing_lesson');}
validateKnowledge(knowledgeTopics);
export function knowledgeForLesson(lesson:Lesson){const t=knowledgeTopics.find(t=>t.lessonIds.includes(lesson));if(!t)throw Error('unsupported_lesson');return t;}
export function knowledgeTopic(id:unknown){const t=knowledgeTopics.find(t=>t.id===id);if(!t)throw Error('unsupported_topic');return t;}
