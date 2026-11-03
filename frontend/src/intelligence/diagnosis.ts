import type {Lesson} from '../learning/progress';
import type {Concept,KnowledgeTopicId} from './knowledge';
import {knowledgeForLesson} from './knowledge';
import {validateEvidence,RETENTION_MS,type LearningEvidence,type Source} from './evidence';
export type MisconceptionId='translation-sign'|'finite-secant-exact'|'signed-vs-geometric'|'negative-charge-field'|'successor-before-reversal';
export interface Rule {id:MisconceptionId;lesson:Lesson;source:Source;conceptId:Concept;explanationKey:string;objectiveKey:string}
export const rules:readonly Rule[]=[
 {id:'translation-sign',lesson:'mathFunctions',source:'prediction',conceptId:'function-translations',explanationKey:'intelligence:rule_translation',objectiveKey:'intelligence:objective_translation'},
 {id:'finite-secant-exact',lesson:'mathDerivatives',source:'comprehension',conceptId:'secant-derivative',explanationKey:'intelligence:rule_secant',objectiveKey:'intelligence:objective_secant'},
 {id:'signed-vs-geometric',lesson:'mathIntegrals',source:'comprehension',conceptId:'signed-area',explanationKey:'intelligence:rule_area',objectiveKey:'intelligence:objective_area'},
 {id:'negative-charge-field',lesson:'physics',source:'prediction',conceptId:'charge-direction',explanationKey:'intelligence:rule_charge',objectiveKey:'intelligence:objective_charge'},
 {id:'successor-before-reversal',lesson:'cs',source:'prediction',conceptId:'saved-successor',explanationKey:'intelligence:rule_successor',objectiveKey:'intelligence:objective_successor'}
];
export interface Hypothesis {rule:Rule;conceptId:Concept;misconceptionId:MisconceptionId;supportingEvidenceIds:readonly string[];status:'possible'|'corrected';resourceTags:readonly MisconceptionId[]}
export interface Diagnosis {state:'hypotheses'|'insufficient';topicId:KnowledgeTopicId;hypotheses:Hypothesis[];analyzedAt:number;evidenceCount:number}
export function analyzeEvidence(events:readonly LearningEvidence[],lesson:Lesson,now=Date.now()):Diagnosis{
 // Caller-supplied history is validated too. Repeated IDs count once; repeated clicks never increase confidence.
 const seen=new Set<string>(),valid=events.map(e=>validateEvidence(e,now)).filter(e=>e.lessonId===lesson&&e.recordedAt>=now-RETENTION_MS&&!seen.has(e.id)&&!!seen.add(e.id)).sort((a,b)=>a.recordedAt-b.recordedAt);
 const hypotheses:Hypothesis[]=[];
 for(const rule of rules.filter(r=>r.lesson===lesson)){
  const matching=valid.filter(e=>e.source===rule.source),incorrect=matching.filter(e=>e.outcome==='incorrect');if(!incorrect.length)continue;const latest=matching.at(-1)!;
  hypotheses.push({rule,conceptId:rule.conceptId,misconceptionId:rule.id,supportingEvidenceIds:[incorrect.at(-1)!.id,...(latest.outcome==='correct'?[latest.id]:[])],status:latest.outcome==='correct'?'corrected':'possible',resourceTags:[rule.id]});
 }
 return {state:hypotheses.length?'hypotheses':'insufficient',topicId:knowledgeForLesson(lesson).id,hypotheses,analyzedAt:now,evidenceCount:valid.length};
}
