import {createStore} from 'zustand/vanilla';
import {simulate,defaultInput,type SystemInput} from './engine';
import type {SystemId} from './definitions';
export function createSystemTimeline(id:SystemId,input:SystemInput=defaultInput){return createStore(()=>({trace:simulate(id,input),index:0,speed:1,playing:false,selected:null as string|null}));}
export type SystemStore=ReturnType<typeof createSystemTimeline>;
export function seekSystem(store:SystemStore,index:number){if(!Number.isInteger(index)||index<0||index>=store.getState().trace.steps.length)throw Error('Invalid timeline index');store.setState({index,playing:false});}
export function loadSystem(store:SystemStore,input:SystemInput){store.setState({trace:simulate(store.getState().trace.scenarioId,input),index:0,playing:false});}
export function setSystemSpeed(store:SystemStore,speed:number){if(![.5,1,2,4].includes(speed))throw Error('Invalid playback speed');store.setState({speed});}
export function connectSystemClock(store:SystemStore){let timer:ReturnType<typeof setInterval>|undefined,last='';const sync=()=>{const s=store.getState(),key=s.playing?`${s.trace.id}:${s.speed}`:'';if(key===last)return;last=key;clearInterval(timer);if(key)timer=setInterval(()=>{const s=store.getState();store.setState({index:Math.min(s.index+1,s.trace.steps.length-1),playing:s.index+1<s.trace.steps.length-1});},700/s.speed);};const off=store.subscribe(sync);sync();return()=>{off();clearInterval(timer);store.setState({playing:false});};}
export const systemStorageKey=(id:SystemId)=>`vibelearning.system.${id}.v1`;
export function restoreSystem(id:SystemId,storage:Pick<Storage,'getItem'>){const store=createSystemTimeline(id);let blocked=false;try{const raw=storage.getItem(systemStorageKey(id));if(raw){if(raw.length>2048)throw Error();const x=JSON.parse(raw);if(x.version!==1||Object.keys(x).sort().join()!=='index,input,version')throw Error();loadSystem(store,x.input);seekSystem(store,x.index);}}catch{blocked=true;}return {store,blocked};}
