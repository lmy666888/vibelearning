import policy from '../../../shared/assistant-policy.json';
import type {Snapshot} from './core';
export interface ExternalPayload {version:1;provider:'gemini';model:'gemini-2.5-flash-lite';question:string;labId:Snapshot['request']['context']['labId'];topicId:Snapshot['request']['context']['topicId'];conceptIds:readonly string[];locale:Snapshot['request']['language'];parameters:Snapshot['parameters']}
/** One projection of the approved M4.2A snapshot; no evidence, editor, files or storage. */
export function externalPayload(snapshot:Snapshot):Readonly<ExternalPayload>{
 const request=snapshot.request;
 return Object.freeze({version:1,provider:policy.provider as 'gemini',model:policy.model as 'gemini-2.5-flash-lite',question:request.question,labId:request.context.labId,topicId:request.context.topicId,conceptIds:Object.freeze([...request.context.conceptIds]),locale:request.language,parameters:Object.freeze({...snapshot.parameters})});
}
function sorted(value:unknown):unknown{if(Array.isArray(value))return value.map(sorted);if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>[k,sorted(v)]));return value;}
/** This browser-only demonstration digest is NOT a backend consent grant or identity. */
export async function localPreviewDigest(payload:ExternalPayload):Promise<string>{
 const data=new TextEncoder().encode(JSON.stringify(sorted(payload)));
 if(data.length>8192)throw Error('payload_too_large');
 const result=await crypto.subtle.digest('SHA-256',data);return [...new Uint8Array(result)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
