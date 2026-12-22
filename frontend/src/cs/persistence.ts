import {algorithm,isAlgorithmId} from './algorithms/registry';
import {createPlayback,SPEEDS,type PlaybackStore} from './playback/store';
import {inputRecord} from './core/trace';
export const CS_STORAGE_KEY='vibelearning.cs.workspace.v1';
/** Validated setup metadata only; never regenerate an algorithm trace on each autosave. */
export function decodeCSSetup(text:string|null){
 if(!text)return null;if(text.length>4000)throw new Error('Oversized setup.');
 const v=inputRecord(JSON.parse(text),['schemaVersion','algorithmId','algorithmVersion','input','stepIndex','speed']);
 if(typeof v.stepIndex!=='number'||!Number.isInteger(v.stepIndex)||v.schemaVersion!==1||v.algorithmVersion!==1||!isAlgorithmId(v.algorithmId)||!SPEEDS.some(n=>n===v.speed))throw new Error('Incompatible setup.');
 const definition=algorithm(v.algorithmId);return {definition,input:definition.validateInput(v.input),stepIndex:v.stepIndex,speed:Number(v.speed)};
}
export function restoreCS(storage:Pick<Storage,'getItem'>):{store:PlaybackStore;notice:string;writeBlocked:boolean} {
 try{const data=decodeCSSetup(storage.getItem(CS_STORAGE_KEY));if(!data)return {store:createPlayback(),notice:'',writeBlocked:false};const store=createPlayback(data.definition.id,data.input);store.getState().setSpeed(data.speed);store.getState().seek(data.stepIndex);return {store,notice:'Restored validated CS setup. Playback is stopped.',writeBlocked:false};}
 catch{return {store:createPlayback(),notice:'Saved CS setup was incompatible or invalid. Loaded paused defaults.',writeBlocked:true};}
}
export function persistCS(store:PlaybackStore,storage:Pick<Storage,'setItem'>&Partial<Pick<Storage,'getItem'>>):void {
 const prior=storage.getItem?.(CS_STORAGE_KEY);if(prior!==undefined&&prior!==null){decodeCSSetup(prior);}
 const s=store.getState();const text=JSON.stringify({schemaVersion:1,algorithmId:s.trace.algorithmId,algorithmVersion:1,input:s.trace.input,stepIndex:s.stepIndex,speed:s.speed});
 if(text.length>4000)throw new Error('Setup storage limit exceeded.');storage.setItem(CS_STORAGE_KEY,text);
}
