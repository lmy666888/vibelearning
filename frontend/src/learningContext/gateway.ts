import type {TeachingContext} from '../teaching/loop';
import {withTutorDeadline} from '../platform/tutor';
import {validateAnswer,type LearningContext,type ContextAnswer} from './context';
const safeErrors=new Set(['LIVE_DEV_DISABLED','CREDENTIAL_MISSING','LIVE_APPROVAL_EXPIRED','LIVE_KILLED','LIVE_CANCELLED','MODEL_UNAVAILABLE','PROVIDER_AUTH','PROVIDER_PERMISSION','PROVIDER_QUOTA','PROVIDER_FAILURE','PROVIDER_TIMEOUT','TOKEN_LIMIT','BUDGET_EXHAUSTED','BUDGET_STORE_UNAVAILABLE','CONCURRENCY_LIMIT','DUPLICATE_REQUEST','INVALID_PROVIDER_OUTPUT','INVALID_PROVIDER_USAGE','PROVIDER_USAGE_OVERRUN','INVALID_CONTEXT','REQUEST_TOO_LARGE','ORIGIN_DENIED','PROXY_NOT_ALLOWED','CSRF_DENIED','IDENTITY_REQUIRED','CONSENT_DENIED','CONSENT_INVALID','CONSENT_EXPIRED','CONSENT_PAYLOAD_MISMATCH','MOCK_DEV_DISABLED','MOCK_RATE_LIMIT','MOCK_BUSY']);
async function post(path:string,data:unknown,signal:AbortSignal,timeout=3000){
 const envelope=await withTutorDeadline(async requestSignal=>{
  const r=await fetch(`/api/assistant/${path}`,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:requestSignal});
  const text=await r.text();if(text.length>18000)throw Error('INVALID_RESPONSE');
  let value;try{value=JSON.parse(text);}catch{throw Error('GATEWAY_UNAVAILABLE');}
  return {ok:r.ok,value};
 },timeout,signal);
 if(!envelope.ok){const code=envelope.value?.detail?.code;throw Error(typeof code==='string'&&safeErrors.has(code)?code:'GATEWAY_UNAVAILABLE');}
 return envelope.value;
}
export async function previewContext(context:LearningContext,question:string,signal:AbortSignal,teaching?:TeachingContext){const session=await post('mock-session',{},signal);if(typeof session.csrfToken!=='string'||session.csrfToken.length>100)throw Error('INVALID_RESPONSE');const payload={version:1,provider:'local-development-mock',model:'learning-context-v1',question,context,...(teaching?{teaching}:{})};const preview=await post('context-preview',{payload,csrfToken:session.csrfToken},signal);if(preview.mockOnly!==true||preview.externalEnabled!==false||typeof preview.digest!=='string'||!/^[a-f0-9]{64}$/.test(preview.digest)||JSON.stringify(preview.payload)!==JSON.stringify(payload))throw Error('INVALID_RESPONSE');return {payload,csrfToken:session.csrfToken,digest:preview.digest};}
export async function executeContext(prepared:Awaited<ReturnType<typeof previewContext>>,signal:AbortSignal):Promise<ContextAnswer>{const grant=await post('context-grant',{...prepared,decision:'approve-mock-once'},signal);if(typeof grant.grant!=='string'||grant.grant.length>100)throw Error('INVALID_RESPONSE');const result=await post('context-explain',{payload:prepared.payload,csrfToken:prepared.csrfToken,grant:grant.grant,idempotencyKey:crypto.randomUUID()},signal);const answer=validateAnswer(result,prepared.payload.context);if(answer.mode!=='mock')throw Error('INVALID_RESPONSE');return answer;}

/** Separate explicit local live preview. Does not activate a server or production provider. */
export async function previewDevGemini(context:LearningContext,question:string,signal:AbortSignal,teaching?:TeachingContext){
 const session=await post('dev-gemini/session',{},signal);
 if(typeof session.csrfToken!=='string'||session.csrfToken.length>100)throw Error('INVALID_RESPONSE');
 const payload={version:1,provider:'gemini',model:'gemini-2.5-flash-lite',question,context,...(teaching?{teaching}:{})};
 const preview=await post('dev-gemini/preview',{payload,csrfToken:session.csrfToken},signal);
 if(preview.developmentOnly!==true||preview.model!==payload.model||preview.destination!=='https://generativelanguage.googleapis.com'||preview.reservedMicroUsd!==1024||typeof preview.digest!=='string'||!/^[a-f0-9]{64}$/.test(preview.digest)||JSON.stringify(preview.payload)!==JSON.stringify(payload))throw Error('INVALID_RESPONSE');
 return {payload,csrfToken:session.csrfToken,digest:preview.digest};
}
export async function executeDevGemini(prepared:Awaited<ReturnType<typeof previewDevGemini>>,signal:AbortSignal){
 const grant=await post('dev-gemini/grant',{...prepared,decision:'approve-dev-gemini-once'},signal);
 if(typeof grant.grant!=='string'||grant.grant.length>100)throw Error('INVALID_RESPONSE');
 const raw=await post('dev-gemini/explain',{payload:prepared.payload,csrfToken:prepared.csrfToken,grant:grant.grant,idempotencyKey:crypto.randomUUID()},signal,23000);
 const {provider,model,usage,...answer}=raw;
 if(provider!=='gemini'||typeof model!=='string'||!model.startsWith(prepared.payload.model)||answer.mode!=='gemini-dev'||!usage||!Number.isInteger(usage.inputTokens)||usage.inputTokens<0||usage.inputTokens>8192||!Number.isInteger(usage.outputTokens)||usage.outputTokens<0||usage.outputTokens>512||usage.reservedMicroUsd!==1024)throw Error('INVALID_RESPONSE');
 return validateAnswer(answer,prepared.payload.context);
}
