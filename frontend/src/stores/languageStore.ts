import {create} from 'zustand';
export type Language='zh-CN'|'en';
export const LANGUAGE_KEY='vibelearning.language.v1';
export function initialLanguage(storage:Pick<Storage,'getItem'>|undefined,browserLanguages:readonly string[]):Language {
 try{const saved=storage?.getItem(LANGUAGE_KEY);if(saved==='en'||saved==='zh-CN')return saved;}catch{}
 return browserLanguages[0]?.toLowerCase().startsWith('zh')?'zh-CN':'en';
}
function initial():Language{try{return initialLanguage(localStorage,typeof navigator==='undefined'?[]:navigator.languages);}catch{return initialLanguage(undefined,typeof navigator==='undefined'?[]:navigator.languages);}}
export const useLanguageStore=create<{language:Language;setLanguage:(language:Language)=>void}>(set=>({
 language:initial(),setLanguage:language=>{if(language!=='en'&&language!=='zh-CN')return;try{localStorage.setItem(LANGUAGE_KEY,language);}catch{}set({language});},
}));
