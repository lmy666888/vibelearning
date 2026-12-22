import type {AlgorithmTrace,TraceStep} from '../core/contracts';
import {algorithm} from '../algorithms/registry';
import {freeze} from '../core/trace';
export interface CSExecutionContext {
 readonly schemaVersion:1;readonly algorithmId:AlgorithmTrace['algorithmId'];readonly algorithmVersion:1;
 readonly input:AlgorithmTrace['input'];readonly traceId:string;readonly stepIndex:number;
 readonly sourceLine:number;readonly event:TraceStep['event'];readonly variables:TraceStep['variables'];
 readonly visualizationState:TraceStep['state'];readonly frames:TraceStep['frames'];readonly learningQuestion:string;
}
/** Local trusted facts only. This is NOT accepted by the physics API or dispatched to a model. */
export function executionContext(trace:AlgorithmTrace,index:number,learningQuestion:string):CSExecutionContext {
 if(!Number.isInteger(index)||index<0||index>=trace.steps.length||learningQuestion.length>500)throw new Error('Invalid execution context request.');
 const s=trace.steps[index];const c:CSExecutionContext={schemaVersion:1,algorithmId:trace.algorithmId,algorithmVersion:1,input:trace.input,traceId:trace.traceId,stepIndex:index,sourceLine:s.sourceLine,event:s.event,variables:s.variables,visualizationState:s.state,frames:s.frames,learningQuestion};
 if(new TextEncoder().encode(JSON.stringify(c)).length>16000)throw new Error('Execution context exceeds 16 KiB.');
 return freeze(structuredClone(c));
}
/** Recompute local facts; server-side equivalent replay is a prerequisite for future live AI. */
export function validateExecutionContext(value:CSExecutionContext):void {
 const d=algorithm(value.algorithmId);if(value.schemaVersion!==1||value.algorithmVersion!==1)throw new Error('Unsupported context version.');
 const trace=d.generateTrace(d.validateInput(value.input));const expected=executionContext(trace,value.stepIndex,value.learningQuestion);
 if(JSON.stringify(value)!==JSON.stringify(expected))throw new Error('Execution context differs from deterministic replay.');
}
