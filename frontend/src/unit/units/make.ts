import type {Localized} from '../../platform/domain/contracts';
import type {AiSuggestion,Choice,FaqEntry,WrongReply} from '../contract';
/** Short forms for writing units. */
export const L=(en:string,zh:string):Localized=>({en,'zh-CN':zh});
export const opt=(id:string,en:string,zh=en):Choice=>({id,label:L(en,zh)});
export const why=(en:string,zh:string,nextEn:string,nextZh:string):WrongReply=>({why:L(en,zh),next:L(nextEn,nextZh)});
export const ask=(en:string,zh:string,faq:string):AiSuggestion=>({text:L(en,zh),faq});
export const now:AiSuggestion={text:L('What just happened?','刚才发生了什么？'),state:true};
export const faqEntry=(id:string,step:string,question:[string,string],answer:[string,string],en:string[],zh:string[],misconception=false):FaqEntry=>({id,step,question:L(...question),answer:L(...answer),variants:{en,'zh-CN':zh},misconception});
/** The answer to a question is what the engine says. If that is not among the choices, the unit must not load. */
export function computed(id:string|number|undefined,choices:readonly Choice[]):string{const s=String(id);if(!choices.some(c=>c.id===s))throw Error(`The engine says ${s}`);return s;}
