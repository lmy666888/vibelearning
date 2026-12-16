/**
 * Experiment engine contract. Pure TypeScript: no React, DOM, clocks or Math.random.
 * State must be JSON-serialisable so runs can be replayed, exported and tested.
 */
import type {Localized} from '../../platform/domain/contracts';

export type Result<T,E>={ok:true;value:T}|{ok:false;error:E};
export const ok=<T,>(value:T):Result<T,never>=>({ok:true,value});
export const err=<E,>(error:E):Result<never,E>=>({ok:false,error});

/** An explanatory error: what happened, why it is not allowed, and what to do instead. */
export interface LabError {code:string;message:Localized;why:Localized;fix:Localized}
export interface ApparatusSpec {id:string;name:Localized;detail?:Localized}
export interface InstrumentSpec {id:string;name:Localized;observable:string;unit:string;digits:number}
export type Observables=Record<string,number|string|boolean|null>;
export interface RubricCheck<S> {id:string;label:Localized;check:(state:S)=>{passed:boolean;detail:Localized}}

export interface ExperimentDefinition<S,A> {
 id:string;domain:'science'|'engineering';stage:string;title:Localized;
 objectives:Localized[];safetyRules:Localized[];
 apparatus:ApparatusSpec[];instruments:InstrumentSpec[];
 init(seed:number,params?:unknown):S;
 /** Fixed-step advance for engines with continuous time; identity for event-only engines. */
 step(state:S,dt:number):S;
 apply(state:S,action:A):Result<S,LabError>;
 observe(state:S):Observables;
 checks:RubricCheck<S>[];
 /** Short human-readable description of an action, for the notebook's step log. */
 describe(action:A):Localized;
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyExperiment=ExperimentDefinition<any,any>;
