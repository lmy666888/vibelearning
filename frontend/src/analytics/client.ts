import type {AnalyticsEvent,EventData,EventName} from './events';
import {validateEvent} from './privacy';
export interface Provider {capture(event:AnalyticsEvent):void|Promise<void>}
export const noop:Provider=Object.freeze({capture:()=>{}});
/** No transport/config switch: production always receives noop. A future network provider needs review. */
export function createAnalytics(provider:Provider=noop,now:()=>number=()=>performance.now()){
  const seen=new Set<string>(),last=new Map<string,number>();let count=0;
  return {track<K extends EventName>(name:K,data:EventData[K]):boolean{
    try{
      const event={name,data};if(!validateEvent(event)||count>=300)return false;
      const key=JSON.stringify(event),t=now();
      const repeat=['tutor_prompt_submitted','tutor_response_received','practice_submitted','experiment_interacted'].includes(name);
      if(!repeat&&seen.has(key)||repeat&&t-(last.get(key)??-Infinity)<(name==='experiment_interacted'?5000:500))return false;
      seen.add(key);last.set(key,t);count++;
      // Clone only validated primitive fields; provider cannot mutate caller state.
      const safe=Object.freeze({name:event.name,data:Object.freeze({...event.data})}) as unknown as AnalyticsEvent;
      void Promise.resolve(provider.capture(safe)).catch(()=>{});return true;
    }catch{return false;}
  }};
}
/** Explicit developer invocation only. Never installed by URL, visit, env or production build. */
export function localDebug(){
  if(!import.meta.env.DEV)throw Error('debug_unavailable');
  const events:AnalyticsEvent[]=[];
  return {events,provider:{capture:(event:AnalyticsEvent)=>{if(validateEvent(event)&&events.length<300)events.push(event);}}};
}
