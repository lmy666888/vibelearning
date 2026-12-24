import {lazy,Suspense,useState} from 'react';
import {useLocale} from '../i18n/core';
import type {Snapshot} from './core';
// Written out, not `STATIC`: the bundler drops a chunk only when the condition is constant in this file.
const Preview=import.meta.env.VITE_DEPLOYMENT==='static'?()=>null:lazy(()=>import('./ExternalPreview').then(m=>({default:m.ExternalPreview})));
export function ExternalPreviewAccess({capture}:{capture:()=>Snapshot}){
 const language=useLocale(),[open,setOpen]=useState(false);
 return <section aria-label={language==='zh-CN'?'外部 AI 能力预览':'External AI capability preview'}><p>{language==='zh-CN'?'Gemini 未启用；以下仅演示请求预览与逐次同意，不发送数据。':'Gemini is disabled. Preview and per-request consent are demonstrations only; no data is sent.'}</p>
 <button type="button" onClick={()=>setOpen(!open)} aria-expanded={open}>{language==='zh-CN'?'预览外部请求（不发送）':'Preview external request (no transmission)'}</button>
 {open&&<Suspense fallback={<p role="status">{language==='zh-CN'?'正在加载本地预览…':'Loading local preview…'}</p>}><Preview capture={capture} onClose={()=>setOpen(false)}/></Suspense>}
 </section>;
}
