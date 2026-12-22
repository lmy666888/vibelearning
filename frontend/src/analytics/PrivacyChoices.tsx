import {useState} from 'react';
import {useLocale} from '../i18n/core';
import {betaAnalytics} from './betaConsent';
export function PrivacyChoices(){
 const zh=useLocale()==='zh-CN',say=(en:string,cn:string)=>zh?cn:en,[choice,setChoice]=useState(betaAnalytics.choice());
 return <details className="demo-feedback"><summary>{say('Optional analytics preferences','可选统计偏好')}</summary>
  <p>{say('Analytics transmission is disabled in this release. Your choice stays in this tab’s memory; it does not enable tracking. Any future external collection needs new informed consent. Learning works without optional analytics.','本版本禁止统计传输。选择只留在本标签页内存中，不会启用追踪。未来外部采集需要重新明确征得同意；拒绝不影响学习。')}</p>
  <p role="status">{say('Preference','偏好')}: {say(({unset:'Not chosen',granted:'Allowed for this tab; collection still disabled',denied:'Declined',withdrawn:'Withdrawn'})[choice],({unset:'尚未选择',granted:'本标签页同意；采集仍禁用',denied:'已拒绝',withdrawn:'已撤回'})[choice])}</p>
  <button onClick={()=>{betaAnalytics.grant();setChoice(betaAnalytics.choice());}}>{say('Allow optional analytics preference','同意可选统计偏好')}</button>
  <button onClick={()=>{betaAnalytics.deny();setChoice(betaAnalytics.choice());}}>{say('Decline optional analytics','拒绝可选统计')}</button>
  <button onClick={()=>{betaAnalytics.withdraw();setChoice(betaAnalytics.choice());}}>{say('Withdraw analytics preference','撤回统计偏好')}</button>
 </details>;
}
