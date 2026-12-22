import {createStore} from 'zustand/vanilla';
import {execute,type TwinTrace,type TwinAlgorithm} from './engine';
import {componentIds} from './hardware';
export interface TwinState {trace:TwinTrace;index:number;playing:boolean;speed:number;revision:number;component:string|null;flow:string|null;load:(id:TwinAlgorithm,input:unknown,target?:number)=>void;seek:(index:number)=>void;play:()=>void;pause:()=>void;tick:()=>void;reset:()=>void;setSpeed:(speed:number)=>void;select:(component:string|null,flow?:string|null)=>void}
export function createTwin(){return createStore<TwinState>((set,get)=>({trace:execute('quick-sort',[8,3,7,1,5]),index:0,playing:false,speed:1,revision:0,component:null,flow:null,
 load:(id,input,target)=>{const trace=execute(id,input,target);set(s=>({trace,index:0,playing:false,revision:s.revision+1,flow:null}));},
 seek:index=>{if(!Number.isInteger(index)||index<0||index>=get().trace.steps.length)throw Error('Invalid step.');set({index,playing:false,flow:null});},
 play:()=>set(s=>({playing:true,index:s.index===s.trace.steps.length-1?0:s.index,flow:null})),pause:()=>set({playing:false}),
 tick:()=>{if(!get().playing)return;set(s=>({index:Math.min(s.index+1,s.trace.steps.length-1),playing:s.index+1<s.trace.steps.length-1,flow:null}));},
 reset:()=>set(s=>({index:0,playing:false,revision:s.revision+1,flow:null})),
 setSpeed:speed=>{if(![.5,1,2,4].includes(speed))throw Error('Invalid speed.');set({speed});},
 select:(component,flow=null)=>{if(component!==null&&!componentIds.includes(component)||flow!==null&&!get().trace.steps[get().index].flows.some(f=>f.id===flow))throw Error('Invalid selection.');set({component,flow});}
}));}
export type TwinStore=ReturnType<typeof createTwin>;
export function connectTwinClock(store:TwinStore){let timer:ReturnType<typeof setInterval>|undefined,signature='';const sync=()=>{const s=store.getState(),key=s.playing?`${s.trace.id}:${s.speed}`:'';if(key===signature)return;signature=key;clearInterval(timer);if(key)timer=setInterval(()=>store.getState().tick(),700/s.speed);};const off=store.subscribe(sync);sync();return()=>{off();clearInterval(timer);store.getState().pause();};}
