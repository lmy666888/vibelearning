import {lazy,Suspense,useState} from 'react';
import {useLocale} from '../i18n/core';
import type {Snapshot} from './core';
// Written out, not `STATIC`: the bundler drops a chunk only when the condition is constant in this file.
const Gateway=import.meta.env.VITE_DEPLOYMENT==='static'?()=>null:lazy(()=>import('./MockGateway').then(m=>({default:m.MockGateway})));
export function MockGatewayAccess({capture}:{capture:()=>Snapshot}){
 const locale=useLocale(),[open,setOpen]=useState(false),zh=locale==='zh-CN';
 return <section aria-label={zh?'开发用 Mock 网关':'Development Mock Gateway'}><button type="button" aria-expanded={open} onClick={()=>setOpen(!open)}>{zh?'开发用 Mock 网关':'Development Mock Gateway'}</button>
 {open&&<Suspense fallback={<p role="status">{zh?'正在加载本地界面…':'Loading local UI…'}</p>}><Gateway capture={capture} onClose={()=>setOpen(false)}/></Suspense>}
 </section>;
}
