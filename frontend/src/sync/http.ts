/** Same-origin resource-server client. Tokens stay in host memory. No auto-upload or anonymous migration. */
import {syncOnce,type createSyncQueue} from './queue';
const prefix='/api/v1/learning';
export class LearningHttpError extends Error {constructor(readonly status:number,readonly code:string){super(code);}}
export function createLearningHttp(token:()=>string|null,fetcher:typeof fetch=fetch){
 async function request(method:'GET'|'POST',path:string,body?:unknown){
  const access=token();if(!access)throw new LearningHttpError(401,'authentication_required');
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),5000);
  try{
   const serialized=body===undefined?undefined:JSON.stringify(body);
   if(serialized&&new TextEncoder().encode(serialized).length>16384)throw new LearningHttpError(413,'request_too_large');
   const response=await fetcher(prefix+path,{method,headers:{Authorization:'Bearer '+access,...(serialized?{'Content-Type':'application/json'}:{})},body:serialized,credentials:'omit',redirect:'error',cache:'no-store',signal:controller.signal});
   const reader=response.body?.getReader();let bytes=0,text='';const decoder=new TextDecoder();
   if(reader){try{while(true){const part=await reader.read();if(part.done)break;bytes+=part.value.length;if(bytes>1048576)throw new LearningHttpError(502,'response_too_large');text+=decoder.decode(part.value,{stream:true});}text+=decoder.decode();}finally{await reader.cancel();}}
   let value:unknown;try{value=JSON.parse(text);}catch{throw new LearningHttpError(502,'invalid_response');}
   if(!response.ok){const code=(value as {detail?:{code?:unknown}})?.detail?.code;throw new LearningHttpError(response.status,typeof code==='string'&&/^[a-z_]{1,80}$/.test(code)?code:'learning_request_failed');}
   return value;
  }finally{clearTimeout(timeout);}
 }
 return {
  profile:()=>request('GET','/profile'),create:(body:unknown)=>request('POST','/sessions',body),
  read:(id:string)=>{if(!/^[0-9a-f-]{36}$/.test(id))throw Error('invalid_session');return request('GET','/sessions/'+id);},
  export:()=>request('GET','/export'),deleteLearning:(body:unknown)=>request('POST','/delete',body),
  deleteAccount:(body:unknown)=>request('POST','/account/delete',body),signout:()=>request('POST','/signout',{}),
  sync:(queue:ReturnType<typeof createSyncQueue>)=>syncOnce(queue,async body=>{
   try{return {status:200,body:await request('POST','/events',body)};}
   catch(e){if(e instanceof LearningHttpError)return {status:e.status,body:null};throw e;}
  }),
 };
}

/** BFF cookie client. CSRF stays in memory; cancellation covers logout/account changes. */
export function createAccountHttp(csrf:()=>string|null,signal:AbortSignal,fetcher:typeof fetch=fetch){
 return async function request<T>(path:string,method='GET',body?:unknown):Promise<T>{
  const serialized=body===undefined?undefined:JSON.stringify(body);
  if(serialized&&new TextEncoder().encode(serialized).length>16384)throw new LearningHttpError(413,'request_too_large');
  const deadline=AbortSignal.timeout(15000);
  const response=await fetcher('/api'+path,{method,body:serialized,credentials:'same-origin',redirect:'error',cache:'no-store',signal:AbortSignal.any([signal,deadline]),
   headers:{...(serialized?{'Content-Type':'application/json'}:{}),...(method!=='GET'?{'X-CSRF-Token':csrf()??''}:{})}});
  const reader=response.body?.getReader();let text='',bytes=0;const decoder=new TextDecoder();
  if(reader){try{for(;;){const part=await reader.read();if(part.done)break;bytes+=part.value.byteLength;if(bytes>1048576)throw new LearningHttpError(502,'response_too_large');text+=decoder.decode(part.value,{stream:true});}text+=decoder.decode();}finally{await reader.cancel();}}
  let data;try{data=JSON.parse(text);}catch{throw new LearningHttpError(502,'invalid_response');}
  if(!response.ok)throw new LearningHttpError(response.status,data?.detail?.code??'account_request_failed');return data as T;
 };
}
