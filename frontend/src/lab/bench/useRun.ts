import {useCallback,useEffect,useMemo,useState,useRef} from 'react';
import {act,canRedo,canUndo,evaluateChecks,redo,startRun,undo,type Run} from '../engine/core';
import type {ExperimentDefinition,LabError} from '../engine/types';
import {recordLabEvent} from './events';
import {recordLearning} from '../../review/evidence';

export const LAB_RUNS_KEY='vibelearning.lab-runs.v1';
interface Saved {seed:number;params:unknown;actions:unknown[];cursor:number;hypothesis:string;conclusion:string}
const MAX_ACTIONS=3000,MAX_TEXT=4000;
function load(key:string):Saved|null{try{const all=JSON.parse(localStorage.getItem(LAB_RUNS_KEY)??'{}') as Record<string,Saved>;const s=all[key];
 if(!s||!Number.isSafeInteger(s.seed)||!Array.isArray(s.actions)||s.actions.length>MAX_ACTIONS||!Number.isSafeInteger(s.cursor)||typeof s.hypothesis!=='string'||typeof s.conclusion!=='string')return null;return s;}catch{return null;}}
function save(key:string,s:Saved){try{const all=JSON.parse(localStorage.getItem(LAB_RUNS_KEY)??'{}') as Record<string,Saved>;all[key]=s;const keys=Object.keys(all);for(const k of keys.slice(0,Math.max(0,keys.length-20)))delete all[k];localStorage.setItem(LAB_RUNS_KEY,JSON.stringify(all));}catch{/* memory only */}}
/** Rebuilds a run by replaying saved actions; any divergence starts fresh rather than showing a wrong state. */
function restore<S,A>(def:ExperimentDefinition<S,A>,saved:Saved):Run<S,A>|null{
 try{let run=startRun(def,saved.seed,saved.params);for(const a of saved.actions){const r=act(def,run,a as A);if(r.error)return null;run=r.run;}
  while(run.cursor>Math.min(saved.cursor,run.actions.length))run=undo(def,run);return run;}catch{return null;}
}

/** One experiment run with undo/redo, explanatory errors, notebook text and browser-local persistence. */
export function useRun<S,A>(def:ExperimentDefinition<S,A>,key:string,params?:unknown,seed=1){
 const [state,setState]=useState(()=>{const saved=load(key);const run=(saved&&restore(def,saved))??startRun(def,seed,params);
  return {run,hypothesis:saved?.hypothesis??'',conclusion:saved?.conclusion??'',error:null as LabError|null};});
 const {run}=state;
 useEffect(()=>{save(key,{seed:run.seed,params:run.params,actions:run.actions as unknown[],cursor:run.cursor,hypothesis:state.hypothesis,conclusion:state.conclusion});},[key,run,state.hypothesis,state.conclusion]);
 useEffect(()=>{recordLabEvent(def.id,'experiment_started');},[def.id]);
 const checks=useMemo(()=>evaluateChecks(def,run.state),[def,run.state]);
 const passedKey=checks.every(c=>c.passed)?'all':'';
 const passedAtMount=useRef(passedKey);
 useEffect(()=>{if(!passedKey)return;recordLabEvent(def.id,'experiment_check_passed',key.split(':')[1]??null);
  // Learning evidence only for a pass that happens now, not for a restored run that had already passed.
  if(passedAtMount.current!==passedKey)recordLearning({eventType:'experiment_check_passed',contentId:def.id,check:key.split(':')[1]??'all'});
  passedAtMount.current=passedKey;},[passedKey,def.id,key]);
 const dispatch=useCallback((a:A)=>{setState(s=>{const r=act(def,s.run,a);return {...s,run:r.run,error:r.error};});},[def]);
 return {
  run,state:run.state,checks,error:state.error,hypothesis:state.hypothesis,conclusion:state.conclusion,dispatch,
  canUndo:canUndo(run),canRedo:canRedo(run),
  undo:useCallback(()=>setState(s=>({...s,run:undo(def,s.run),error:null})),[def]),
  redo:useCallback(()=>setState(s=>({...s,run:redo(def,s.run),error:null})),[def]),
  dismiss:useCallback(()=>setState(s=>({...s,error:null})),[]),
  restart:useCallback((p?:unknown,sd=seed)=>setState(s=>({...s,run:startRun(def,sd,p),error:null})),[def,seed]),
  setHypothesis:useCallback((t:string)=>setState(s=>({...s,hypothesis:t.slice(0,MAX_TEXT)})),[]),
  setConclusion:useCallback((t:string)=>setState(s=>({...s,conclusion:t.slice(0,MAX_TEXT)})),[]),
 };
}
export type RunApi<S,A>=ReturnType<typeof useRun<S,A>>;
