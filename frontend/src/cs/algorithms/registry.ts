import type {AlgorithmId} from '../core/contracts';
import {listDefinition} from './list';
import {treeDefinition} from './tree';
import {heapDefinition} from './heap';
export const algorithms=Object.freeze([listDefinition,treeDefinition,heapDefinition]);
export function algorithm(id:unknown){const d=algorithms.find(d=>d.id===id);if(!d)throw new Error('Unknown built-in algorithm.');return d;}
export function isAlgorithmId(id:unknown):id is AlgorithmId{return algorithms.some(a=>a.id===id);}
