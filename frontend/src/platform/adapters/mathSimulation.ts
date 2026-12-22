import {validateFunction,defaultFunction,valueAt,derivativeAt,finite,type FunctionModel} from '../../math/core/functions';
import type {SimulationAdapter} from '../contracts';
export interface InspectionState {parameters:FunctionModel;x:number}
export type InspectionAction={type:'inspect';x:number};
function state(input:InspectionState):InspectionState{if(!input||Object.keys(input).sort().join()!=='parameters,x')throw Error('invalid_inspection');return {parameters:validateFunction(input.parameters),x:finite(input.x,-20,20)};}
/** Thin pure adapter over the existing allowlisted Math model, not a new numerical engine. */
export const mathSimulation:SimulationAdapter<FunctionModel,InspectionState,InspectionAction,{value:number|null;derivative:number|null}>={
 id:'math-function-inspection-v1',version:1,capabilities:['parameter-adjustment'],validateParameters:validateFunction,
 initial(parameters){return {parameters:validateFunction(parameters),x:1};},
 transition(previous,action){const s=state(previous);if(!action||Object.keys(action).sort().join()!=='type,x'||action.type!=='inspect')throw Error('invalid_inspection_action');return {...s,x:finite(action.x,-20,20)};},
 snapshot:state,
 observe(input){const s=state(input);return {value:valueAt(s.parameters,s.x),derivative:derivativeAt(s.parameters,s.x)};},
 warnings(input){const s=this.observe(input);return [...(s.value===null?['undefined_value']:[]),...(s.derivative===null?['undefined_derivative']:[])];},
 reset(parameters=defaultFunction){return this.initial(parameters);},
 setParameters(input,parameters){return {...state(input),parameters:validateFunction(parameters)};}
};
export function validateSimulationContract<P,S,A,O>(adapter:SimulationAdapter<P,S,A,O>){const optional={ 'time-step':'step',replay:'replay','parameter-adjustment':'setParameters','prediction-check':'checkPrediction',visualization:'visualization'} as const;if(adapter.version!==1||!/^[-a-z0-9]+-v1$/.test(adapter.id)||new Set(adapter.capabilities).size!==adapter.capabilities.length||adapter.capabilities.some(c=>!Object.hasOwn(optional,c)||typeof adapter[optional[c]]!=='function')||['validateParameters','initial','transition','snapshot','observe','warnings','reset'].some(k=>typeof adapter[k as keyof typeof adapter]!=='function'))throw Error('invalid_simulation_contract');}
validateSimulationContract(mathSimulation);
