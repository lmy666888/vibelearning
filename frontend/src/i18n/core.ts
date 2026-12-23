/**
 * Translation runtime plus the small namespaces the app shell needs on every page.
 * Lab workspaces import './index', which registers the remaining namespaces and the source-text index,
 * so pages that never open a workspace do not download them.
 */
import i18next from 'i18next';
import {initReactI18next,useTranslation} from 'react-i18next';
import {useLanguageStore,type Language} from '../stores/languageStore';
import {STATIC} from '../deployment';
import {staticTexts} from '../static/texts';
import commonEN from './locales/en/common.json';import commonZH from './locales/zh-CN/common.json';
import platformEN from './locales/en/platform.json';import platformZH from './locales/zh-CN/platform.json';
export const coreResources={en:{common:commonEN,platform:platformEN},'zh-CN':{common:commonZH,platform:platformZH}};
export const i18n=i18next.createInstance();
void i18n.use(initReactI18next).init({resources:coreResources,lng:useLanguageStore.getState().language,fallbackLng:'en',supportedLngs:['en','zh-CN'],defaultNS:'common',initAsync:false,interpolation:{escapeValue:false},react:{useSuspense:false}});
const applyStaticTexts=()=>{for(const [lng,spaces] of Object.entries(staticTexts))for(const [ns,bundle] of Object.entries(spaces))if(i18n.hasResourceBundle(lng,ns))i18n.addResourceBundle(lng,ns,bundle,true,true);};
if(STATIC)applyStaticTexts();
function sync(language:Language){void i18n.changeLanguage(language);if(typeof document!=='undefined')document.documentElement.lang=language;}
sync(useLanguageStore.getState().language);useLanguageStore.subscribe((s,old)=>{if(s.language!==old.language)sync(s.language);});
export function t(key:string,values?:Record<string,unknown>):string{return i18n.t(key,values) as string;}
export function useLocale(){useTranslation(undefined,{i18n});return useLanguageStore(s=>s.language);}
const index:Record<string,string>={};
let patterns:{key:string;names:string[];re:RegExp}[]=[];
/** Adds namespaces and the English-source → key index used by `l`. Called once by './index'. */
export function register(bundles:Record<Language,Record<string,Record<string,string>>>,sources:Record<string,string>){
 for(const [lng,spaces] of Object.entries(bundles))for(const [ns,bundle] of Object.entries(spaces))i18n.addResourceBundle(lng,ns,bundle);
 if(STATIC)applyStaticTexts();
 Object.assign(index,sources);
 patterns=Object.entries(index).filter(([s])=>s.includes('{{')).map(([source,key])=>{
 const names:string[]=[];const escaped=source.split(/(\{\{\w+\}\})/).map(part=>{const m=part.match(/^\{\{(\w+)\}\}$/);if(m){names.push(m[1]);return '(.+?)';}return part.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}).join('');return {key,names,re:new RegExp('^'+escaped+'$','s')};
 });
}
/** Presentation projection only: never mutate trace, source code, identifiers or model prose. */
export function l(value:string,depth=0):string{
 if(index[value])return t(index[value]);
 for(const {key,names,re}of patterns){const match=value.match(re);if(match){const vars:Record<string,string>={};names.forEach((n,i)=>vars[n]=depth<3?l(match[i+1],depth+1):match[i+1]);return t(key,vars);}}
 return value;
}
export function errorText(value:string):string{const translated=l(value);if(translated!==value||index[value]||/[\u4e00-\u9fff]/.test(value)||useLanguageStore.getState().language==='en')return translated;return '操作未完成。请检查输入、服务连接或重新生成；当前实验仍可使用。';}
/** Heuristic warning only, never factual validation or automatic translation. */
export function languageMismatch(text:string,locale:Language){const clean=text.replace(/```[\s\S]*?```/g,'').replace(/\$[^$]*\$/g,'');const han=(clean.match(/[\u4e00-\u9fff]/g)||[]).length,latin=(clean.match(/[a-zA-Z]/g)||[]).length;return locale==='zh-CN'?latin>30&&han<3:han>12&&han>latin/3;}
