import {topic,type Topic} from './curriculum';
import type {MathState} from './state';
import {buildScene,convergenceScene} from './visualization/scene';
import {analyze} from './core/analysis';
export interface MathOutput {scene:ReturnType<typeof buildScene>;analysis:ReturnType<typeof analyze>;convergence:ReturnType<typeof convergenceScene>|null}
export interface MathModelAdapter {id:Topic['modelId'];compute:(state:MathState)=>MathOutput}
function adapter(id:Topic['modelId']):MathModelAdapter{return {id,compute(state){if(topic(state.topic).modelId!==id)throw Error('cross_topic_model');return {scene:buildScene(state),analysis:analyze(state),convergence:id==='quadrature-v1'?convergenceScene(state):null};}};}
/** Small static registry; no dynamic plugin loading or optional provider activation. */
export const mathModels:Readonly<Record<Topic['modelId'],MathModelAdapter>>={
 'function-transform-v1':adapter('function-transform-v1'),
 'differential-v1':adapter('differential-v1'),
 'quadrature-v1':adapter('quadrature-v1')
};
export function computeMath(state:MathState):MathOutput{return mathModels[topic(state.topic).modelId].compute(state);}
