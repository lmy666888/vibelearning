import type {InteractionDefinition} from './contracts';
/** Capabilities describe existing renderers, not permission to run arbitrary code or AI. */
export const interactions:readonly InteractionDefinition[]=Object.freeze([
 ...(['numeric-simulation','algorithm-visualization','scientific-experiment','guided-practice','reassessment'] as const).map(id=>Object.freeze({id,availability:'implemented' as const,renderer:'existing-web' as const})),
 ...(['argument-mapping','scenario-decision','guided-reflection'] as const).map(id=>Object.freeze({id,availability:'planned' as const,renderer:'none' as const}))
]);
