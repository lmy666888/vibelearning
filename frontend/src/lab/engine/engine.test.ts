import {describe,expect,it} from 'vitest';
import {act,canRedo,canUndo,redo,rng,startRun,undo} from './core';
import {labExperiments,labExperiment} from './registry';
import {experiments} from '../../experiments/registry';
import type {PhysicsAction,PhysicsState} from './physicsAdapter';
import type {ExperimentDefinition} from './types';

describe('engine core',()=>{
 it('seeded RNG is deterministic and in [0,1)',()=>{
  let s=7;const a:number[]=[];for(let i=0;i<5;i++){const [v,n]=rng(s);a.push(v);s=n;}
  let t=7;const b:number[]=[];for(let i=0;i<5;i++){const [v,n]=rng(t);b.push(v);t=n;}
  expect(a).toEqual(b);expect(a.every(v=>v>=0&&v<1)).toBe(true);expect(new Set(a).size).toBe(5);
 });
 it('registry holds the new engines and every existing physics engine',()=>{
  expect(labExperiments.map(d=>d.id)).toEqual(expect.arrayContaining(['acid-base-titration','digital-logic-adder',...experiments.map(e=>e.id)]));
  for(const d of labExperiments){expect(d.title.en&&d.title['zh-CN']).toBeTruthy();expect(d.instruments.length).toBeGreaterThan(0);}
 });
});

describe('physics adapter keeps the original engines authoritative',()=>{
 for(const engine of experiments){
  it(engine.id,()=>{
   const def=labExperiment(engine.id) as ExperimentDefinition<PhysicsState,PhysicsAction>;
   let run=startRun(def,1);
   const direct=engine.evaluate(engine.validateParameters(engine.manifest.presets[0].parameters),engine.manifest.initial_query).observables;
   const via=def.observe(run.state);for(const o of engine.manifest.observables)if(typeof direct[o.id]==='number')expect(via[o.id]).toBe(direct[o.id]);
   const p=engine.manifest.parameters.find(x=>!x.readonly&&!x.choices)!;
   expect(act(def,run,{type:'set',parameter:p.id,value:p.max*10+1}).error?.code).toBe('out_of_range');
   const mid=Math.round(((p.min+p.max)/2)/p.step)*p.step,next=act(def,run,{type:'set',parameter:p.id,value:mid});
   expect(next.error).toBeNull();run=next.run;expect(canUndo(run)).toBe(true);
   const back=undo(def,run);expect(back.state).toEqual(startRun(def,1).state);expect(canRedo(back)).toBe(true);expect(redo(def,back).state).toEqual(run.state);
  });
 }
});
