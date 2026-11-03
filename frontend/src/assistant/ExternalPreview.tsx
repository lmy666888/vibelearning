import {useEffect,useRef,useState} from 'react';
import {useLocale} from '../i18n/index';
import {externalPayload,localPreviewDigest,type ExternalPayload} from './externalConsent';
import type {Snapshot} from './core';
export function ExternalPreview({capture,onClose}:{capture:()=>Snapshot;onClose:()=>void}){
 const language=useLocale(),zh=language==='zh-CN',sequence=useRef(0),[payload,setPayload]=useState<Readonly<ExternalPayload>|null>(null),[digest,setDigest]=useState(''),[checked,setChecked]=useState(false),[approved,setApproved]=useState(false),[error,setError]=useState(false);
 useEffect(()=>{const id=++sequence.current;try{const value=externalPayload(capture());setPayload(value);void localPreviewDigest(value).then(hash=>{if(sequence.current===id)setDigest(hash);},()=>{if(sequence.current===id)setError(true);});}catch{setError(true);}return()=>{sequence.current++;};},[]);
 const say=(en:string,cn:string)=>zh?cn:en;
 return <section aria-label={say('Per-request consent demonstration','逐次同意演示')}><h3>{say('Google Gemini — DISABLED','Google Gemini — 未启用')}</h3>
 <p>{say('Destination: https://generativelanguage.googleapis.com · model: gemini-2.5-flash-lite (candidate only; not approved for execution).','目标服务：https://generativelanguage.googleapis.com · 模型：gemini-2.5-flash-lite（仅候选，未批准执行）。')}</p>
 <p>{say('If a future external request is approved, the exact text you type, including any personal information in it, will be sent to the provider. Free and paid services have different data policies; paid does not imply zero retention. No text is sent in this demonstration.','若未来批准外部请求，你输入的完整文字（包括自行输入的个人信息）会发送给供应商。免费与付费服务的数据政策不同，付费不代表零保留。本演示不发送文字。')}</p>
 <p>{say('Excluded: editor code, drafts, learning history, answers, localStorage, cookies, keys, tokens, files, browser history, unrelated Labs and private Judge data. Estimated cost: unavailable; execution is denied.','排除：编辑器代码、草稿、学习历史、答案、localStorage、Cookie、密钥、令牌、文件、浏览历史、其他实验状态及私有 Judge 数据。预计费用：尚未核验，因此拒绝执行。')}</p>
 {error&&<p role="alert">{say('Preview unavailable. Enter a supported topic and a valid question, then reopen. Local explanations remain available.','预览不可用。请确认当前主题和问题有效后重新打开；本地讲解仍可使用。')}</p>}
 {payload&&<><p>{say('Exact captured payload; later edits require a new preview and new consent.','精确提交快照；后续修改需重新预览并重新同意。')}</p><pre data-testid="external-preview-payload">{JSON.stringify(payload,null,2)}</pre><p>{say('Local demonstration SHA-256 (not a server grant)','本地演示 SHA-256（不是服务端授权）')}: <code>{digest||'…'}</code></p>
 <label><input type="checkbox" checked={checked} disabled={approved||!digest||error} onChange={e=>setChecked(e.target.checked)}/>{say('I opt in to demonstrate consent for this exact snapshot only. No transmission.','我选择仅为此精确快照演示同意，不发送数据。')}</label>
 <button type="button" disabled={!checked||!digest||approved||error} onClick={()=>setApproved(true)}>{say('Approve local demonstration only','仅批准本地演示')}</button>
 {approved&&<p role="status">{say('Local demonstration recorded in memory only. No server grant, authenticated identity, or Gemini call was created. Future execution still requires server-side verification and separate approval.','仅在内存中记录了演示同意。未创建服务端授权或认证身份，未调用 Gemini。未来执行仍需服务端验证与单独批准。')}</p>}
 </>}
 <button type="button" onClick={onClose}>{say('Deny / cancel preview','拒绝 / 取消预览')}</button><button type="button" onClick={onClose}>{say('Return to local assistant','返回本地助手')}</button>
 </section>;
}
