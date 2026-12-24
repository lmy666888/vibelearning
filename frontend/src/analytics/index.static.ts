/** Swapped in for './index' by the static build: nothing is validated, queued or sent. The active-time clock is local. */
import {createActiveSession} from './session';
import type {EventData,EventName} from './events';
export {scopeFor,acquisition} from './privacy';
export {lengthBucket,latencyBucket} from './events';
export const ANALYTICS_MODE='disabled' as const;
let session:ReturnType<typeof createActiveSession>|null=null;
export function track<K extends EventName>(_name:K,_data:EventData[K]){return false;}
export function meaningfulInteraction(){session?.interact();}
export function completedActivity(){session?.complete();}
export function installActivity(){
 const start=()=>{if(!session){session=createActiveSession();session.visibility(!document.hidden);}},stop=()=>{session=null;},visibility=()=>session?.visibility(!document.hidden);
 start();document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',stop);window.addEventListener('pageshow',start);
 return()=>{stop();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',stop);window.removeEventListener('pageshow',start);};
}
export function inspectLocally():never{throw Error('debug_unavailable');}
export function activitySummary(){return session?.summary()??null;}
