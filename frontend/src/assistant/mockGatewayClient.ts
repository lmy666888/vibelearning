import type {Snapshot} from './core';
import {externalPayload} from './externalConsent';
export type MockPayload=Omit<ReturnType<typeof externalPayload>,'provider'|'model'>&{provider:'local-development-mock';model:'synthetic-v1'};
export interface MockPreview {payload:MockPayload;canonical:string;digest:string;provider:string;destination:'in-process://mock';mockOnly:true;externalEnabled:false;excluded:string[];expiresInSeconds:number}
export interface MockReply {kind:'mock';requestId:string;syntheticUsage:true;result:{explanation:string;provider:'local-development-mock';model:'synthetic-v1';suggestedConcepts:string[];resourceIds:string[];limitations:string[];usage:{inputTokens:number;outputTokens:number;estimatedMicroUsd:number}}}
const errors=new Set(['MOCK_DEV_DISABLED','SESSION_RATE_LIMIT','LOCAL_ONLY','ORIGIN_DENIED','PROXY_NOT_ALLOWED','IDENTITY_REQUIRED','CSRF_DENIED','MOCK_RATE_LIMIT','MOCK_BUSY','DUPLICATE_REQUEST','CONSENT_INVALID','CONSENT_EXPIRED','CONSENT_PAYLOAD_MISMATCH','PROVIDER_DISABLED','MOCK_TIMEOUT','MOCK_CANCELLED']);
async function post<T>(path:string,data:unknown,signal:AbortSignal):Promise<T>{
 const response=await fetch(`/api/assistant/${path}`,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal});
 const text=await response.text();if(text.length>18000)throw Error('INVALID_RESPONSE');let value;try{value=JSON.parse(text);}catch{throw Error('GATEWAY_UNAVAILABLE');}
 if(!response.ok)throw Error(errors.has(value?.detail?.code)?value.detail.code:'GATEWAY_UNAVAILABLE');return value as T;
}
export function captureMock(snapshot:Snapshot):MockPayload{return Object.freeze({...externalPayload(snapshot),provider:'local-development-mock',model:'synthetic-v1'});}
export async function prepareMock(snapshot:Snapshot,signal:AbortSignal){
 const session=await post<{csrfToken:string}>('mock-session',{},signal);
 if(typeof session.csrfToken!=='string'||session.csrfToken.length>100)throw Error('INVALID_RESPONSE');
 const preview=await post<MockPreview>('mock-preview',{payload:captureMock(snapshot),csrfToken:session.csrfToken},signal);
 if(!preview||preview.mockOnly!==true||preview.externalEnabled!==false||preview.destination!=='in-process://mock'||!/^[a-f0-9]{64}$/.test(preview.digest)||typeof preview.canonical!=='string'||preview.canonical.length>8192||!preview.payload||preview.payload.provider!=='local-development-mock'||preview.payload.model!=='synthetic-v1'||preview.payload.question!==snapshot.request.question||preview.payload.labId!==snapshot.request.context.labId||preview.payload.topicId!==snapshot.request.context.topicId||preview.payload.locale!==snapshot.request.language||!Array.isArray(preview.excluded))throw Error('INVALID_RESPONSE');
 // Display and later submit the SERVER representation, never the browser's own digest.
 const stable=(v:unknown):string=>JSON.stringify(v,(_key,value)=>value&&typeof value==='object'&&!Array.isArray(value)?Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b))):value);
 if(stable(JSON.parse(preview.canonical))!==stable(preview.payload)||stable(preview.payload)!==stable(captureMock(snapshot)))throw Error('INVALID_RESPONSE');
 const deepFreeze=(v:object)=>{Object.values(v).forEach(x=>{if(x&&typeof x==='object')deepFreeze(x);});return Object.freeze(v);};deepFreeze(preview);
 return {preview,csrfToken:session.csrfToken};
}
export async function approveMock(prepared:Awaited<ReturnType<typeof prepareMock>>,signal:AbortSignal){
 const grant=await post<{grant:string}>('mock-grant',{payload:prepared.preview.payload,digest:prepared.preview.digest,decision:'approve-mock-once',csrfToken:prepared.csrfToken},signal);
 if(typeof grant.grant!=='string'||grant.grant.length>100)throw Error('INVALID_RESPONSE');return grant.grant;
}
export async function executeMock(prepared:Awaited<ReturnType<typeof prepareMock>>,grant:string,key:string,signal:AbortSignal){
 const value=await post<MockReply>('mock-explain',{payload:prepared.preview.payload,grant,idempotencyKey:key,csrfToken:prepared.csrfToken},signal),r=value?.result;
 if(value?.kind!=='mock'||value.syntheticUsage!==true||!/^[a-f0-9]{32}$/.test(value.requestId)||!r||r.provider!=='local-development-mock'||r.model!=='synthetic-v1'||typeof r.explanation!=='string'||!r.explanation.trim()||r.explanation.length>6000||!Array.isArray(r.suggestedConcepts)||r.suggestedConcepts.some(c=>!prepared.preview.payload.conceptIds.includes(c))||!Array.isArray(r.resourceIds)||r.resourceIds.length!==0||!Array.isArray(r.limitations)||r.limitations.length<1||r.limitations.length>5||r.limitations.some(x=>typeof x!=='string'||x.length>6000)||!r.usage||r.usage.inputTokens!==0||r.usage.outputTokens!==0||r.usage.estimatedMicroUsd!==0)throw Error('INVALID_RESPONSE');return value;
}
