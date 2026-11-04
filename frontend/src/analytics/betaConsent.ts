import {validateEvent} from './privacy';
import type {AnalyticsEvent} from './events';
import type {Provider} from './client';
/** No network implementation. Consent does not enable the provider in this release. */
export function createBetaAnalytics(){
 let choice:'unset'|'granted'|'denied'|'withdrawn'='unset',session:string|null=null;
 const prepared=new Map<string,{uuid:string;event:string;properties:Record<string,unknown>}>();
 return {
  provider:Object.freeze<Provider>({capture:()=>{}}),enabled:false as const,
  choice:()=>choice,
  grant(){choice='granted';session=crypto.randomUUID();prepared.clear();},
  deny(){choice='denied';session=null;prepared.clear();},
  withdraw(){choice='withdrawn';session=null;prepared.clear();},
  /** Offline review only; same fourteen events and original validator, no SDK/transport. */
  prepare(event:AnalyticsEvent){
   if(choice!=='granted'||!session||!validateEvent(event))return null;
   const key=JSON.stringify(event);const old=prepared.get(key);if(old)return structuredClone(old);
   if(prepared.size>=300)return null;
   const value={uuid:crypto.randomUUID(),event:event.name,properties:{...event.data,session_id:session,$process_person_profile:false}};
   prepared.set(key,value);return structuredClone(value);
  },
 };
}
export const betaAnalytics=createBetaAnalytics();
