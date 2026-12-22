import type {MouseEvent,ReactNode} from 'react';
import {useNavigate} from 'react-router';
import {prefetch} from '../app/pages';
import {useLocale} from '../i18n/core';
import type {Localized} from '../platform/domain/contracts';

export function useSay(){const lang=useLocale()==='zh-CN'?'zh-CN':'en';return {lang:lang as 'en'|'zh-CN',say:(en:string,zh:string)=>lang==='zh-CN'?zh:en,loc:(v:Localized)=>v[lang]};}
/** Same-tab client navigation for plain anchors; modifier clicks keep native behaviour. */
export function AppLink({to,children,className,...rest}:{to:string;children:ReactNode;className?:string}&Record<string,unknown>){
 const navigate=useNavigate();
 const click=(e:MouseEvent<HTMLAnchorElement>)=>{if(e.button!==0||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;e.preventDefault();navigate(to);window.scrollTo(0,0);};
 const warm=()=>prefetch(to);
 return <a href={to} className={className} onClick={click} onPointerEnter={warm} onFocus={warm} {...rest}>{children}</a>;
}
export function Page({title,lead,children,label}:{title:string;lead?:ReactNode;children:ReactNode;label?:string}){
 return <main className="m6-page" id="demo-main" tabIndex={-1} aria-label={label}><div className="m6-page-head"><h1>{title}</h1>{lead&&<p className="m6-lead">{lead}</p>}</div>{children}</main>;
}
