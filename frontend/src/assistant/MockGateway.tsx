import {useEffect,useRef,useState} from 'react';
import {useLocale} from '../i18n/index';
import type {Snapshot} from './core';
import {prepareMock,approveMock,executeMock,type MockReply} from './mockGatewayClient';
type Prepared=Awaited<ReturnType<typeof prepareMock>>;
export function MockGateway({capture,onClose}:{capture:()=>Snapshot;onClose:()=>void}){
 const locale=useLocale(),zh=locale==='zh-CN',say=(en:string,cn:string)=>zh?cn:en;
 const [prepared,setPrepared]=useState<Prepared|null>(null),[checked,setChecked]=useState(false),[grant,setGrant]=useState(''),[reply,setReply]=useState<MockReply|null>(null),[phase,setPhase]=useState('idle'),[error,setError]=useState(''),[expired,setExpired]=useState(false);
 const active=useRef<AbortController|null>(null),serial=useRef(0);
 function invalidate(){serial.current++;active.current?.abort();active.current=null;setPrepared(null);setGrant('');setChecked(false);setReply(null);setError('');setPhase('canceled');}
 useEffect(()=>()=>{serial.current++;active.current?.abort();},[]);
 useEffect(()=>{if(!prepared)return;const timer=setTimeout(()=>{invalidate();setExpired(true);},60000);return()=>clearTimeout(timer);},[prepared]);
 async function action(kind:'prepare'|'approve'|'execute'){
  if(active.current)return;const c=new AbortController(),id=++serial.current;active.current=c;setError('');setExpired(false);setPhase(kind==='prepare'?'preparing':kind==='approve'?'approving':'executing');let timeout=false;
  const timer=setTimeout(()=>{timeout=true;c.abort();},5000);
  try{
   if(kind==='prepare'){const p=await prepareMock(capture(),c.signal);if(id===serial.current){setPrepared(p);setGrant('');setChecked(false);setReply(null);setPhase('preview');}}
   if(kind==='approve'&&prepared&&checked){const g=await approveMock(prepared,c.signal);if(id===serial.current){setGrant(g);setPhase('approved');}}
   if(kind==='execute'&&prepared&&grant){const result=await executeMock(prepared,grant,crypto.randomUUID(),c.signal);if(id===serial.current){setReply(result);setGrant('');setPhase('result');}}
  }catch(e){if(id===serial.current){setGrant('');setChecked(false);setError(timeout?'TIMEOUT':e instanceof Error&&new Set(['MOCK_DEV_DISABLED','SESSION_RATE_LIMIT','LOCAL_ONLY','ORIGIN_DENIED','PROXY_NOT_ALLOWED','IDENTITY_REQUIRED','CSRF_DENIED','MOCK_RATE_LIMIT','MOCK_BUSY','DUPLICATE_REQUEST','CONSENT_INVALID','CONSENT_EXPIRED','CONSENT_PAYLOAD_MISMATCH','PROVIDER_DISABLED','MOCK_TIMEOUT','MOCK_CANCELLED','INVALID_RESPONSE','GATEWAY_UNAVAILABLE']).has(e.message)?e.message:'GATEWAY_UNAVAILABLE');setPhase('failed');}}
  finally{clearTimeout(timer);if(id===serial.current)active.current=null;}
 }
 const busy=['preparing','approving','executing'].includes(phase);
 return <section aria-label={say('Mock Gateway workflow','Mock 网关流程')}><h3>{say('DEVELOPMENT MOCK — not Gemini','开发 MOCK — 不是 Gemini')}</h3><p>{say('Only explicit actions send allowlisted fields to local FastAPI. No external AI, search, code execution or grading. Requires the dedicated loopback Mock launcher.','仅明确操作才把白名单字段发给本机 FastAPI。无外部 AI、搜索、代码执行或评分；需要专用回环 Mock 启动器。')}</p>
 <button type="button" disabled={busy} onClick={()=>action('prepare')}>{say('Prepare server preview','准备服务端预览')}</button>
 {busy&&<p role="status">{say(phase==='executing'?'Executing local MOCK…':'Preparing secure local request…',phase==='executing'?'正在执行本地 MOCK…':'正在准备本地安全请求…')}</p>}
 {prepared&&<><p>{prepared.preview.provider} · {prepared.preview.destination} · synthetic-v1</p><p>{say('Exact server-canonical payload; consent applies to this request only. No real provider network.','精确服务端规范化载荷；同意仅适用于本次请求。无真实供应商网络。')}</p><pre data-testid="mock-canonical-preview">{prepared.preview.canonical}</pre><p><code>{prepared.preview.digest}</code></p><p>{say('Excluded data','排除数据')}: {prepared.preview.excluded.join(', ')}</p>
 <label><input type="checkbox" checked={checked} disabled={busy||!!grant||!!reply} onChange={e=>setChecked(e.target.checked)}/>{say('Approve only this local synthetic request','仅同意本次本地合成请求')}</label><button type="button" disabled={!checked||busy||!!grant||!!reply} onClick={()=>action('approve')}>{say('Approve one Mock request','批准一次 Mock 请求')}</button>
 {grant&&<><p role="status">{say('Approved once; execution has not started.','已批准一次；尚未开始执行。')}</p><button type="button" disabled={busy} onClick={()=>action('execute')}>{say('Execute approved Mock','执行已批准的 Mock')}</button></>}
 </>}
 {reply&&<article aria-label={say('MOCK result','MOCK 结果')}><h4>{say('MOCK — synthetic development result','MOCK — 合成开发结果')}</h4><p>{reply.result.explanation}</p><p>{reply.result.limitations.join(' ')}</p><p>{say('Synthetic usage only: 0 external tokens, USD 0. Not Gemini usage.','仅合成用量：外部令牌 0、费用 0 美元，不是 Gemini 用量。')}</p><code>{reply.requestId}</code></article>}
 {(error||expired)&&<p role="alert">{say('Mock request unavailable or denied. Local explanations remain usable.','Mock 请求不可用或被拒绝，本地讲解仍可使用。')} {expired?'CONSENT_EXPIRED':error}</p>}
 {phase==='canceled'&&<p role="status">{say('Canceled locally. An already-started server task is not guaranteed to roll back.','本地已取消；已经开始的服务端任务不保证回滚。')}</p>}
 <button type="button" onClick={invalidate}>{say('Deny / cancel Mock','拒绝 / 取消 Mock')}</button><button type="button" onClick={()=>{invalidate();onClose();}}>{say('Return to local explanations','返回本地讲解')}</button>
 </section>;
}
