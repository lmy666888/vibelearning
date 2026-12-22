import {experiments} from '../../experiments/registry';
import type {Data,RegisteredEngine} from '../../experiments/contract';
import {err,ok,type ExperimentDefinition,type Observables} from './types';

/**
 * Existing physics plugins behind the common ExperimentDefinition contract. The original engines,
 * renderers, workspaces and tests are untouched; this only re-exposes them to the lab registry.
 */
export interface PhysicsState {params:Data;query:Data}
export type PhysicsAction={type:'set';parameter:string;value:number}|{type:'advance';dt:number}|{type:'reset'};
const L=(en:string,zh=en)=>({en,'zh-CN':zh});
const timeKey=(q:Data)=>'time' in q?'time':'events' in q?'events':null;

export function physicsDefinition(engine:RegisteredEngine):ExperimentDefinition<PhysicsState,PhysicsAction>{
 const m=engine.manifest,defaults=m.presets[0]?.parameters??{};
 const valid=(input:unknown):Data|null=>{try{return engine.validateParameters(input) as Data;}catch{return null;}};
 const def:ExperimentDefinition<PhysicsState,PhysicsAction>={
  id:m.id,domain:'science',stage:'undergrad',title:L(m.title),
  objectives:m.presets.map(p=>L(p.objective)).slice(0,3),safetyRules:[],
  apparatus:m.parameters.map(p=>({id:p.id,name:L(p.label,p.label_zh??p.label)})),
  instruments:m.observables.map(o=>({id:o.id,name:L(o.label),observable:o.id,unit:o.unit,digits:4})),
  init:(_seed,params)=>({params:valid(params??defaults)??valid(defaults)!,query:{...m.initial_query}}),
  step:(s,dt)=>{const k=timeKey(s.query);if(!k||k==='events')return s;return {...s,query:{...s.query,[k]:Math.min(m.evolution.max_duration,Number(s.query[k])+dt)}};},
  apply(s,a){
   if(a.type==='reset')return ok({...s,query:{...m.initial_query}});
   if(a.type==='advance')return Number.isFinite(a.dt)&&a.dt>0?ok(def.step(s,a.dt)):err({code:'bad_step',message:L('Time step must be positive.','时间步长必须为正。'),why:L('The engine only moves forward in time.','引擎只能向前推进时间。'),fix:L('Use a positive step.','请使用正的步长。')});
   const p=m.parameters.find(x=>x.id===a.parameter);
   if(!p||p.readonly)return err({code:'unknown_parameter',message:L('This control cannot be changed.','这个参数不能修改。'),why:L('It is not an adjustable parameter of this experiment.','它不是本实验可调的参数。'),fix:L('Pick one of the listed controls.','请从列出的参数中选择。')});
   const next=valid({...s.params,[p.target]:a.value*p.scale});
   return next?ok({params:next,query:{...m.initial_query}}):err({code:'out_of_range',message:L(`${p.label} must be between ${p.min} and ${p.max} ${p.unit}.`),why:L('Outside this range the model’s assumptions no longer hold.','超出这个范围，模型的假设就不成立了。'),fix:L('Choose a value inside the range.','请选择范围内的值。')});
  },
  observe(s){const o=engine.evaluate(s.params,s.query).observables,out:Observables={};for(const x of m.observables){const v=o[x.id];out[x.id]=typeof v==='number'||typeof v==='string'||typeof v==='boolean'?v:null;}return out;},
  checks:[],
  describe:a=>a.type==='set'?L(`Set ${a.parameter} = ${a.value}`,`设置 ${a.parameter} = ${a.value}`):a.type==='advance'?L(`Advance ${a.dt}`,`推进 ${a.dt}`):L('Reset','重置'),
 };
 return def;
}
export const physicsDefinitions=experiments.map(physicsDefinition);
