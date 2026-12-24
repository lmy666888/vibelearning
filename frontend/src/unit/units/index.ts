import type {UnitModule} from '../player/types';
/** Each unit is its own download. */
export const unitLoaders:Record<string,()=>Promise<UnitModule>>={
 'min-heap':()=>import('./minHeap').then(m=>m.module),
 'dl-datapath':()=>import('./processor').then(m=>m.module),
 'math-bayes':()=>import('./bayes').then(m=>m.module),
 'uniform-electric-field':()=>import('./electricField').then(m=>m.module),
 'digital-logic-adder':()=>import('./logic').then(m=>m.module),
 'line-robot':()=>import('./lineRobot').then(m=>m.module),
};
