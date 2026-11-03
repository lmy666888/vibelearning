import type {InteractionId} from './domain/contracts';
import type {ComponentType} from 'react';
import type {KnowledgeTopicId,Concept} from '../intelligence/knowledge';
import type {Lesson,Progress} from '../learning/progress';
import type {LearningEvidence} from '../intelligence/evidence';
import type {ReassessmentSession,ReassessmentAttempt} from '../intelligence/reassessment';
import type {ReassessmentItem,AnswerId,LocalText} from '../intelligence/reassessmentItems';
import type {LearningFeedback} from '../intelligence/learningFeedback';
export type LabId='physics'|'cs'|'math';
/** Reserved type names are not registrations or available routes. */
export type ReservedLabId='computer-systems'|'ai'|'language'|'humanities';
export type Capability='guided-learning'|'simulation'|'local-evidence'|'curated-resources'|'reassessment'|'browser-practice'|'tutor-context';
export type TopicId=KnowledgeTopicId;
export type ConceptId=Concept;
export type ActivityId=Lesson;
export type Evidence=LearningEvidence;
export type LearningProgress=Progress;
export type AssessmentRecord=ReassessmentAttempt;
export type AssessmentSession=ReassessmentSession;
export interface LearningActivity {id:ActivityId;topicId:TopicId;conceptIds:readonly ConceptId[];kind:'guided-lesson';evidenceVersion:1}
export type WorkspaceModule={default:ComponentType};
export interface LabDefinition {primaryInteraction?:InteractionId;id:LabId;titleKey:string;descriptionKey:string;availability:'implemented'|'disabled';capabilities:readonly Capability[];topicIds:readonly TopicId[];loadWorkspace:()=>Promise<WorkspaceModule>;simulationAdapterId?:string;assessmentProviderId?:string}
export type SimulationCapability='time-step'|'replay'|'parameter-adjustment'|'prediction-check'|'visualization';
/** No mandatory clock or React lifecycle; caller retains state/storage ownership. */
export interface SimulationAdapter<P,S,A,O> {
 id:string;version:1;capabilities:readonly SimulationCapability[];
 validateParameters(value:unknown):P;initial(parameters:P):S;transition(state:S,action:A):S;
 snapshot(state:S):Readonly<S>;observe(state:S):O;warnings(state:S):readonly string[];reset(parameters?:P):S;
 step?:(state:S,dt:number)=>S;replay?:(state:S,index:number)=>S;setParameters?:(state:S,parameters:P)=>S;
 checkPrediction?:(state:S,answer:unknown)=>boolean;visualization?:(state:S)=>unknown;
}
export type AssessmentEvaluation={kind:'deterministic';outcome:'correct'|'incorrect';explanation:LocalText;trustedExam:false}|{kind:'ai-rubric';advisory:true;criteria:readonly {id:string;feedback:string}[];trustedExam:false};
export interface AssessmentProvider {
 id:string;mode:'deterministic';transport:'local';questions(misconceptionId:ReassessmentItem['misconceptionId']):readonly ReassessmentItem[];
 evaluate(itemId:string,version:number,answer:unknown):Extract<AssessmentEvaluation,{kind:'deterministic'}>;
 start(misconceptionId:ReassessmentItem['misconceptionId']):string|null;
 recordAttempt(sessionId:string,answer:AnswerId):{recorded:false}|{recorded:true;attempt:AssessmentRecord;evidenceIds:readonly string[];durability:'saved'|'memory-only'};
 feedback(sessionId:string):LearningFeedback;
}
/** A future rubric provider needs a separate reviewed implementation; no such runtime is registered. */
export interface AdvisoryAssessmentProvider {id:string;mode:'ai-rubric';requiresAuthorization:true;evaluate(input:unknown,signal:AbortSignal):Promise<Extract<AssessmentEvaluation,{kind:'ai-rubric'}>>}
export class PlatformContractError extends Error {constructor(readonly code:string){super(code);this.name='PlatformContractError';}}
export function builtInId(value:unknown):value is string{return typeof value==='string'&&/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(value)&&value.length<=80;}
