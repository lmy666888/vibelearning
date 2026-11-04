import {CuratedResourceProvider,canonicalURL,type Recommendation,type ResourceLanguage} from '../intelligence/resources';
import {knowledgeTopics} from '../intelligence/knowledge';
import {baseContext,validateContext,type ActivityId,type LearningContext} from './context';
export class ContextResources {
 private cache=new Map<string,{until:number;rows:readonly Recommendation[]}>();
 constructor(private clock=()=>Date.now(),private provider=new CuratedResourceProvider()){}
 readonly external={youtube:'disabled',bilibili:'disabled',requestsPerDay:0,concurrency:0,timeoutMs:2000,retries:0,maxResults:4} as const;
 async retrieve(activityId:ActivityId,locale:ResourceLanguage,crossLanguageOptIn=false,context?:LearningContext){if(context&&(validateContext(context).activityId!==activityId||context.locale!==locale))throw Error('Invalid resource owner');const key=JSON.stringify([1,activityId,locale,crossLanguageOptIn,context?.selectedComponent,context?.selectedConnection]),hit=this.cache.get(key);if(hit&&hit.until>this.clock())return hit.rows;const topic=knowledgeTopics.find(x=>x.id===activityId);const candidates=topic?await this.provider.recommend({topicId:topic.id,conceptIds:topic.conceptIds,misconceptionIds:[],language:locale,crossLanguageOptIn}):await this.provider.recommendActivity(context??baseContext(activityId,locale,{}),crossLanguageOptIn);
 const seen=new Set<string>(),rows=candidates.filter(r=>{canonicalURL(r.resource);const id=`${r.resource.provider}:${r.resource.videoId}`;if(seen.has(id)||!crossLanguageOptIn&&r.resource.language!==locale)return false;seen.add(id);return true;}).slice(0,4);for(const [k,v] of this.cache)if(v.until<=this.clock())this.cache.delete(k);if(this.cache.size>=64)this.cache.delete(this.cache.keys().next().value!);this.cache.set(key,{until:this.clock()+300000,rows});return rows;
 }
 get cacheSize(){return this.cache.size;}
}
export const contextResources=new ContextResources();
export interface VideoSearchAdapter {readonly provider:'youtube'|'bilibili';readonly enabled:false;search(query:{activityId:ActivityId;locale:ResourceLanguage;limit:number}):Promise<{state:'disabled';results:readonly never[]}>}
/** Real transports require separate API authorization. This adapter has no URL, key or fetch. */
export class DisabledVideoSearchAdapter implements VideoSearchAdapter {
 readonly enabled=false as const;
 constructor(readonly provider:'youtube'|'bilibili'){}
 async search(query:{activityId:ActivityId;locale:ResourceLanguage;limit:number}){if(!['en','zh-CN'].includes(query.locale)||!Number.isInteger(query.limit)||query.limit<1||query.limit>4)throw Error('Invalid video query');return {state:'disabled' as const,results:[] as readonly never[]};}
}
export const externalVideoAdapters=[new DisabledVideoSearchAdapter('youtube'),new DisabledVideoSearchAdapter('bilibili')] as const;
