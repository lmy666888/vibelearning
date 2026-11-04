import {lazy,Suspense,useState} from 'react';
import {useLocale} from '../i18n/index';
const Module=lazy(()=>import('./VisualModule'));
export function VisualModuleAccess({kind}:{kind:'unit-circle'|'harmonic-motion'}){const locale=useLocale(),[open,setOpen]=useState(()=>new URLSearchParams(location.search).get('module')===kind);return <section style={{margin:'12px auto',padding:12,maxWidth:1100}}><button onClick={()=>setOpen(!open)} aria-expanded={open}>{locale==='zh-CN'?(kind==='unit-circle'?'拓展：单位圆与三角函数':'拓展：简谐运动'):(kind==='unit-circle'?'Explore: unit circle and trigonometry':'Explore: simple harmonic motion')}</button>{open&&<Suspense fallback={<p>Loading local model…</p>}><Module kind={kind}/></Suspense>}</section>;}
