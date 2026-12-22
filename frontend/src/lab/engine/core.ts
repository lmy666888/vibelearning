import type {ExperimentDefinition,LabError} from './types';
/** Mulberry32: tiny seeded PRNG; deterministic across platforms. Returns [value in [0,1), next seed]. */
export function rng(seed:number):[number,number]{
 let t=(seed+0x6d2b79f5)>>>0;const next=t;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);
 return [((t^(t>>>14))>>>0)/4294967296,next];
}

/** Undoable run: initial state + applied actions. Every state is recomputed from the log, so a run can be replayed exactly. */
export interface Run<S,A> {seed:number;params:unknown;initial:S;actions:A[];cursor:number;state:S}
export function startRun<S,A>(def:ExperimentDefinition<S,A>,seed:number,params?:unknown):Run<S,A>{const s=def.init(seed,params);return {seed,params,initial:s,actions:[],cursor:0,state:s};}
export function act<S,A>(def:ExperimentDefinition<S,A>,run:Run<S,A>,action:A):{run:Run<S,A>;error:LabError|null}{
 const r=def.apply(run.state,action);if(!r.ok)return {run,error:r.error};
 const actions=[...run.actions.slice(0,run.cursor),action];return {run:{...run,actions,cursor:actions.length,state:r.value},error:null};
}
function replay<S,A>(def:ExperimentDefinition<S,A>,run:Run<S,A>,cursor:number):Run<S,A>{
 let s=run.initial;for(const a of run.actions.slice(0,cursor)){const r=def.apply(s,a);if(!r.ok)throw Error('replay_diverged');s=r.value;}
 return {...run,cursor,state:s};
}
export const canUndo=(run:Run<unknown,unknown>)=>run.cursor>0;
export const canRedo=(run:Run<unknown,unknown>)=>run.cursor<run.actions.length;
export const undo=<S,A>(def:ExperimentDefinition<S,A>,run:Run<S,A>)=>canUndo(run)?replay(def,run,run.cursor-1):run;
export const redo=<S,A>(def:ExperimentDefinition<S,A>,run:Run<S,A>)=>canRedo(run)?replay(def,run,run.cursor+1):run;
export function evaluateChecks<S,A>(def:ExperimentDefinition<S,A>,state:S){return def.checks.map(c=>({id:c.id,label:c.label,...c.check(state)}));}
