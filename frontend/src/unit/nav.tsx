import type {MouseEvent} from 'react';
import {AppLink,useSay} from '../pages/ui';
export type Tab='home'|'catalog'|'review'|'me';
export const tabHref:Record<Tab,string>={home:'/',catalog:'/catalog',review:'/review',me:'/me'};
/** The one navigation of the whole site: tabs at the bottom on a phone, a bar on top on a computer. No subject is named here. */
export function AppNav({current,onGo}:{current?:Tab;/** For the component preview: stay on the page. */onGo?:(t:Tab)=>void}){
 const {say}=useSay(),tabs:[Tab,string,string][]=[['home',say('Home','首页'),'M4 11l8-7 8 7v9h-5v-6H9v6H4z'],['catalog',say('Catalog','目录'),'M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z'],['review',say('Review','复习'),'M4 12a8 8 0 018-8c3 0 5.5 1.5 7 4M20 4v4h-4M20 12a8 8 0 01-8 8c-3 0-5.5-1.5-7-4M4 20v-4h4'],['me',say('Me','我的'),'M12 12a4 4 0 100-8 4 4 0 000 8zM4 20c1-4 4-6 8-6s7 2 8 6']];
 return <nav className="u-nav" aria-label={say('Main','主导航')}><ul>{tabs.map(([id,label,d])=><li key={id}><AppLink to={tabHref[id]} aria-current={id===current?'page':undefined} {...(onGo?{onClick:(e:MouseEvent)=>{e.preventDefault();onGo(id);}}:{})}><svg className="u-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={d}/></svg><span>{label}</span></AppLink></li>)}</ul></nav>;
}
