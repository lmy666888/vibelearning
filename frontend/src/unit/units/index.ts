import type {UnitModule} from '../player/types';
/** Each unit is its own download. */
export const unitLoaders:Record<string,()=>Promise<UnitModule>>={
 'min-heap':()=>import('./minHeap').then(m=>m.module),
 'dl-datapath':()=>import('./processor').then(m=>m.module),
 'math-bayes':()=>import('./bayes').then(m=>m.module),
 'uniform-electric-field':()=>import('./electricField').then(m=>m.module),
 'digital-logic-adder':()=>import('./logic').then(m=>m.module),
 'line-robot':()=>import('./lineRobot').then(m=>m.module),
 'pl-evaluation-strategy':()=>import('../lessons/evaluationStrategy').then(m=>m.module),
 'pl-stack-heap':()=>import('../lessons/stackHeap').then(m=>m.module),
 'pl-garbage-collection':()=>import('../lessons/garbageCollection').then(m=>m.module),
 'pl-dynamic-dispatch':()=>import('../lessons/dynamicDispatch').then(m=>m.module),
 'compilers-lexer':()=>import('../lessons/lexer').then(m=>m.module),
 'compilers-parser':()=>import('../lessons/parser').then(m=>m.module),
 'compilers-ir':()=>import('../lessons/ir').then(m=>m.module),
 'opt-fold-dead-code':()=>import('../lessons/foldDeadCode').then(m=>m.module),
 'opt-register-allocation':()=>import('../lessons/registerAllocation').then(m=>m.module),
 'toc-subset-construction':()=>import('../lessons/subsetConstruction').then(m=>m.module),
 'toc-turing-machine':()=>import('../lessons/turingMachine').then(m=>m.module),
 'toc-halting':()=>import('../lessons/halting').then(m=>m.module),
};
