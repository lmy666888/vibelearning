import type {ComponentType} from 'react';

/** Experiments served by the Lab Bench at /experiment/:id. Each bench is its own lazy chunk. */
export const labLoaders:Record<string,()=>Promise<{default:ComponentType}>>={
 'acid-base-titration':()=>import('./experiments/titration/TitrationBench'),
 'digital-logic-adder':()=>import('./experiments/logic/LogicBench'),
 'rc-circuit-basics':()=>import('./experiments/circuit/CircuitBench'),
 'raft-fault-injection':()=>import('./experiments/raftFaultInjection/RaftFaultInjectionBench'),
};
export const hasLab=(id:string)=>Object.hasOwn(labLoaders,id);
