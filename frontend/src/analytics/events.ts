import type {Concept, KnowledgeTopicId} from '../intelligence/knowledge';
import type {LabId} from '../platform/labContracts';
export interface Scope {labId:LabId;topicId:KnowledgeTopicId;conceptId:Concept}
export type Source='direct'|'douyin'|'instagram'|'other';
export type LengthBucket='short'|'medium'|'long';
export type LatencyBucket='under100ms'|'under1s'|'over1s';
export interface EventData {
  landing_viewed:{source:Source};
  lab_opened:{labId:LabId};
  concept_opened:Scope;
  experiment_started:Scope;
  experiment_interacted:Scope & {action:'parameter_commit'|'graph_gesture'|'reference_step'|'simulation_play'};
  tutor_prompt_submitted:Scope & {lengthBucket:LengthBucket};
  tutor_response_received:Scope & {result:'supported'|'unsupported'|'clarification'|'failure';latencyBucket:LatencyBucket;provider:'local_deterministic'};
  resource_recommended:Scope & {resourceId:string};
  resource_opened:Scope & {resourceId:string};
  practice_started:Scope & {activityId:string};
  practice_submitted:Scope & {activityId:string;result:'correct'|'incorrect'};
  learning_loop_completed:Scope & {activityId:string;kind:'ordinary_lesson'|'source_linked_reassessment'};
  feedback_submitted:{destination:'local_only'};
  session_activity_summary:{pageOpenSeconds:number;activeSeconds:number;completedActivities:number};
}
export type EventName=keyof EventData;
export type AnalyticsEvent={[K in EventName]:{name:K;data:EventData[K]}}[EventName];
export const lengthBucket=(n:number):LengthBucket=>n<=80?'short':n<=500?'medium':'long';
export const latencyBucket=(n:number):LatencyBucket=>n<100?'under100ms':n<1000?'under1s':'over1s';
