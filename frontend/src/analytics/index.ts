import {createAnalytics,noop,localDebug} from './client';
import {createActiveSession} from './session';
import type {EventData,EventName} from './events';
export {scopeFor,acquisition} from './privacy';
export {lengthBucket,latencyBucket} from './events';
export const ANALYTICS_MODE='disabled' as const;
let client=createAnalytics(noop);
let session:ReturnType<typeof createActiveSession>|null=null;
export function track<K extends EventName>(name:K,data:EventData[K]){return client.track(name,data);}
export function meaningfulInteraction(){session?.interact();}
export function completedActivity(){session?.complete();}
/** Install on App mount, no automatic click listener. BFCache starts a fresh ledger. */
export function installActivity(){
  session=createActiveSession();session.visibility(!document.hidden);
  const visibility=()=>session?.visibility(!document.hidden);
  const summarize=()=>{if(session)track('session_activity_summary',session.summary());session=null;};
  const resume=()=>{if(!session){session=createActiveSession();session.visibility(!document.hidden);}};
  document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',summarize);window.addEventListener('pageshow',resume);
  return()=>{summarize();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',summarize);window.removeEventListener('pageshow',resume);};
}
export function inspectLocally(){const debug=localDebug();client=createAnalytics(debug.provider);return {events:debug.events,stop:()=>{client=createAnalytics(noop);}};}

/** Read-only review projection of the existing per-document activity clock. */
export function activitySummary(){return session?.summary()??null;}
