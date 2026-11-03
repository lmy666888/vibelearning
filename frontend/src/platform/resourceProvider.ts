import {CuratedResourceProvider,canonicalURL,embedURL,type RecommendationInput,type LearningResourceProvider,type Recommendation} from '../intelligence/resources';
import {PlatformContractError} from './contracts';
export type ResourceProviderId='curated-local-v1';
/** Type-only future identifiers, no runtime registration, discovery or authorization. */
export type FutureResourceProviderId='youtube-search'|'bilibili-discovery'|'educational-index';
export interface PlatformResourceReference {providerId:ResourceProviderId;canonicalId:string;resource:Recommendation['resource'];fallbackUrl:string;embedding:{eligible:boolean;url:string|null};provenance:{metadata:Recommendation['resource']['sourceVerification'];humanReview:Recommendation['resource']['humanReview'];verifiedAt:string;sources:readonly string[]};reasons:Recommendation['reasons'];crossLanguage:boolean}
export interface ResourceProviderContract {id:ResourceProviderId;transport:'local';recommend(input:RecommendationInput):Promise<readonly PlatformResourceReference[]>}
/** Untrusted future candidates are distinct from the reviewed local video catalog. */
export interface DiscoveredResourceCandidate {
 providerId:FutureResourceProviderId;canonicalId:string;canonicalUrl:string;title:string;creator:string;language:string;conceptIds:readonly string[];
 verification:'unverified';provenance:readonly string[];embedding:'not-approved';externalFallback:string;recommendationExplanation:string;
}
export interface AuthorizedDiscoveryContract {id:FutureResourceProviderId;transport:'network';requiresExplicitAuthorization:true;discover(input:{question:string;language:'en'|'zh-CN';conceptIds:readonly string[]},signal:AbortSignal):Promise<readonly DiscoveredResourceCandidate[]>}
/** Does not rerank or fetch anything. Preserves source verification vs playback/human-review distinctions. */
export function createCuratedPlatformProvider(legacy:LearningResourceProvider=new CuratedResourceProvider()):ResourceProviderContract{return {id:'curated-local-v1',transport:'local',async recommend(input){return (await legacy.recommend(input)).map(row=>{const r=row.resource,fallbackUrl=canonicalURL(r);let url:string|null=null;try{url=embedURL(r);}catch{/* external fallback only */}return {providerId:'curated-local-v1',canonicalId:`${r.provider}:${r.videoId}`,resource:r,fallbackUrl,embedding:{eligible:url!==null,url},provenance:{metadata:r.sourceVerification,humanReview:r.humanReview,verifiedAt:r.verifiedAt,sources:[...r.sourceUrls]},reasons:row.reasons,crossLanguage:row.crossLanguage};});}};}
const curated=createCuratedPlatformProvider();
export function resourceProvider(id:unknown):ResourceProviderContract{if(id!=='curated-local-v1')throw new PlatformContractError('resource_provider_not_authorized');return curated;}
