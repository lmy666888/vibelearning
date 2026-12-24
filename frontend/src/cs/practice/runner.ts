import {practicePolicy,staticPracticePolicy} from './policy';
import {STATIC} from '../../deployment';
export const PRACTICE_MODE='browser_practice_v1';
export const practiceStates=['completed','syntax_error','runtime_error','output_limit','timeout','cancelled','load_error'] as const;
export type PracticeStatus=typeof practiceStates[number];
export interface PracticeResult {mode:typeof PRACTICE_MODE;status:PracticeStatus;stdout:string;stderr:string;wallMs:number;python:string}
const bytes=(s:string)=>new TextEncoder().encode(s).length;
export function validPracticeResult(value:unknown):value is {kind:'result';status:PracticeStatus;stdout:string;stderr:string}{
 const v=value as {kind:unknown;status:PracticeStatus;stdout:unknown;stderr:unknown};
 return !!v&&v.kind==='result'&&practiceStates.includes(v.status)&&typeof v.stdout==='string'&&bytes(v.stdout)<=4096&&typeof v.stderr==='string'&&bytes(v.stderr)<=4096;
}
let active=false;
/** Fresh opaque frame + fresh Worker per sample. No browser result grants an official verdict. */
export function runPractice(source:string,stdin:string,onPhase:(s:'loading'|'running')=>void,signal:AbortSignal):Promise<PracticeResult>{
 if(active)return Promise.reject(new Error('One practice run at a time.'));
 if(bytes(source)>20000||!source.trim()||source.includes('\0')||bytes(stdin)>2048)return Promise.reject(new Error('Practice input exceeds its limit.'));
 // The static site has no accounts, sessions or API to protect; it still needs the exact CSP checked below.
 if(!(STATIC&&location.protocol==='https:')&&(location.protocol!=='http:'||!['localhost','127.0.0.1','[::1]'].includes(location.hostname)))return Promise.reject(new Error('Practice is available only on local HTTP with the reviewed headers.'));
 active=true;
 return new Promise(resolve=>{
  const start=performance.now(),frame=document.createElement('iframe'),channel=new MessageChannel(),controller=new AbortController();let done=false,python='';
  let timer:ReturnType<typeof setTimeout>;
  const finish=(status:PracticeStatus,stdout='',stderr='')=>{
   if(done)return;done=true;clearTimeout(timer);controller.abort();signal.removeEventListener('abort',cancel);try{channel.port1.postMessage({kind:'stop'});}catch{}channel.port1.close();channel.port2.close();frame.remove();active=false;
   resolve({mode:PRACTICE_MODE,status,stdout,stderr,wallMs:performance.now()-start,python});
  };
  const cancel=()=>finish('cancelled');signal.addEventListener('abort',cancel,{once:true});
  if(signal.aborted){cancel();return;}
  timer=setTimeout(()=>finish('load_error','','Local Python loading deadline exceeded.'),30000);onPhase('loading');
  channel.port1.onmessage=event=>{
   if(done)return;
   if(event.data?.kind==='ready'&&typeof event.data.python==='string'&&event.data.python.length<=32&&!python){
    python=event.data.python;clearTimeout(timer);timer=setTimeout(()=>finish('timeout'),3000);onPhase('running');channel.port1.postMessage({kind:'run',source,stdin});
   }else if(validPracticeResult(event.data))finish(event.data.status,event.data.stdout,event.data.stderr);
   else finish('runtime_error','','Invalid or oversized practice message.');
  };
  channel.port1.start();
  const url=new URL('/practice-runtime/frame.html',location.origin);
  void fetch(url,{method:'HEAD',signal:controller.signal,credentials:'omit',cache:'no-store'}).then(async response=>{
   const policy=response.headers.get('Content-Security-Policy');await response.body?.cancel();
   if(done)return;
   if(!response.ok||policy!==(STATIC?staticPracticePolicy:practicePolicy)(location.origin))throw new Error('Required practice CSP is unavailable.');
   frame.sandbox.add('allow-scripts');frame.referrerPolicy='no-referrer';frame.hidden=true;frame.title='Isolated Python practice';
   frame.onload=()=>{if(!done)frame.contentWindow?.postMessage({kind:'connect'},'*',[channel.port2]);};frame.src=url.href;document.body.append(frame);
  }).catch(()=>{if(!done)finish('load_error','','Required local runtime assets or isolation headers are unavailable.');});
 });
}
