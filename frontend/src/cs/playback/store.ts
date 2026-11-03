import {createStore,type StoreApi} from 'zustand/vanilla';
import {algorithm} from '../algorithms/registry';
import type {AlgorithmId,AlgorithmInput,AlgorithmTrace} from '../core/contracts';
export const SPEEDS=[0.5,1,1.5,2] as const;
export type Speed=typeof SPEEDS[number];
export interface PlaybackState {
 trace:AlgorithmTrace;stepIndex:number;status:'paused'|'playing'|'completed';speed:Speed;
 load:(id:AlgorithmId,input:AlgorithmInput)=>void;play:()=>void;pause:()=>void;
 next:()=>void;previous:()=>void;seek:(index:number)=>void;reset:()=>void;tick:()=>void;setSpeed:(speed:number)=>void;
}
export type PlaybackStore=StoreApi<PlaybackState>;
export function createPlayback(id:AlgorithmId='reverse-linked-list',input:AlgorithmInput=algorithm(id).defaultInput):PlaybackStore {
 const trace=algorithm(id).generateTrace(input);
 return createStore<PlaybackState>((set,get)=>({trace,stepIndex:0,status:'paused',speed:1,
  load:(id,input)=>{const trace=algorithm(id).generateTrace(input);set({trace,stepIndex:0,status:'paused'});},
  play:()=>{const s=get();set({status:'playing',stepIndex:s.stepIndex===s.trace.steps.length-1?0:s.stepIndex});},
  pause:()=>set(s=>({status:s.stepIndex===s.trace.steps.length-1?'completed':'paused'})),
  seek:index=>{const s=get();if(!Number.isInteger(index)||index<0||index>=s.trace.steps.length)throw new Error('Step is outside this trace.');set({stepIndex:index,status:index===s.trace.steps.length-1?'completed':'paused'});},
  next:()=>{const s=get();s.seek(Math.min(s.stepIndex+1,s.trace.steps.length-1));},
  previous:()=>{const s=get();s.seek(Math.max(0,s.stepIndex-1));},
  reset:()=>set({stepIndex:0,status:'paused'}),
  tick:()=>{const s=get();if(s.status!=='playing')return;const index=Math.min(s.stepIndex+1,s.trace.steps.length-1);set({stepIndex:index,status:index===s.trace.steps.length-1?'completed':'playing'});},
  setSpeed:speed=>{if(!SPEEDS.some(s=>s===speed))throw new Error('Unsupported playback speed.');set({speed:speed as Speed});},
 }));
}
/** One lifecycle clock for every renderer. No elapsed-time catch-up or animation reversal. */
export function connectPlaybackClock(store:PlaybackStore):()=>void {
 let timer:ReturnType<typeof setInterval>|undefined;let signature='';
 const sync=()=>{const s=store.getState(),next=s.status==='playing'?`${s.speed}:${s.trace.traceId}`:'';if(signature===next)return;signature=next;clearInterval(timer);timer=undefined;if(next)timer=setInterval(()=>store.getState().tick(),700/s.speed);};
 const unsubscribe=store.subscribe(sync);sync();
 return()=>{unsubscribe();clearInterval(timer);store.getState().pause();};
}
