import {AccountPanel} from '../account/AccountPanel';
import {t,l,useLocale,errorText} from '../i18n/index';
import {useLanguageStore,type Language} from '../stores/languageStore';
import type {MouseEvent} from 'react';
import './navigation.css';
import {labFromSearch,labHref} from '../platform/labMetadata';
import {availableWebSubjects} from '../platform/subjects';
import type {LabId} from '../platform/contracts';
export type Subject=LabId;
export function subjectFromURL(){return labFromSearch(location.search);}
export function SubjectNavigation({subject,navigate}:{subject:Subject;navigate:(url:string)=>void}) {useLocale();const {language,setLanguage}=useLanguageStore();
 function href(next:Subject){const url=new URL(labHref(location.href,next),location.origin);url.searchParams.delete('view');if(next==='physics')url.searchParams.set('lab','physics');return url.pathname+url.search+url.hash;}
 function click(e:MouseEvent<HTMLAnchorElement>,url:string){if(e.button!==0||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;e.preventDefault();navigate(url);}
 return <nav className="subject-navigation" aria-label={t("common:learning_subjects")}><span>V∿ <b>VibeLearning</b><small>{t("common:interactive_learning_labs")}</small><AccountPanel/></span>{availableWebSubjects().map(entry=>{const s=entry.labId;return <a key={s} href={href(s)} aria-current={subject===s&&['lab','demo','context'].some(k=>new URLSearchParams(location.search).has(k))?'page':undefined} onClick={e=>click(e,href(s))}>{entry.subject.name[language]}</a>;})}<label className="global-language"><span aria-hidden="true">◎</span><span>{t("common:language")}</span><select aria-label={t("common:language")} value={language} onChange={e=>setLanguage(e.target.value as Language)}><option value="en">English</option><option value="zh-CN">简体中文</option></select></label></nav>;
}
