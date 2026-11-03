import type {InteractionId} from './domain/contracts';
import type {KnowledgeTopicId} from '../intelligence/knowledge';
export type LabId='physics'|'cs'|'math';
/** Reserved type names are not registrations or available routes. */
export type ReservedLabId='computer-systems'|'ai'|'language'|'humanities';
export type Capability='guided-learning'|'simulation'|'local-evidence'|'curated-resources'|'reassessment'|'browser-practice'|'tutor-context';
export interface LabMetadata {
 primaryInteraction?:InteractionId;
 id:LabId;titleKey:string;descriptionKey:string;
 availability:'implemented'|'disabled';capabilities:readonly Capability[];
 topicIds:readonly KnowledgeTopicId[];simulationAdapterId?:string;assessmentProviderId?:string;
}
export class PlatformContractError extends Error {constructor(readonly code:string){super(code);this.name='PlatformContractError';}}
export function builtInId(value:unknown):value is string{return typeof value==='string'&&/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(value)&&value.length<=80;}
