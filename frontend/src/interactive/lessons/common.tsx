import type {ReactNode} from 'react';
import type {Localized} from '../../platform/domain/contracts';
import type {Choice,Feedback,Lang} from '../player/types';

export const L=(en:string,zh:string):Localized=>({en,'zh-CN':zh});
export const fb=(what:Localized,why:Localized,next:Localized):Feedback=>({what,why,next});
export const choice=(id:string,en:string,zh:string):Choice=>({id,label:L(en,zh)});
export const t=(lang:Lang,v:Localized)=>v[lang];
export function Visual({children}:{children:ReactNode}){return <div className="lp-visual">{children}</div>;}
export function Controls({children,label}:{children:ReactNode;label:string}){return <div className="lp-controls" role="group" aria-label={label}>{children}</div>;}
export function Source({code,label}:{code:string;label:string}){return <figure className="ip-eval" aria-label={label} style={{margin:0}}><pre className="ip-source"><code>{code}</code></pre></figure>;}
/** Fails loudly at module load if a computed answer is not one of the offered choices. */
export function ensureChoice(answer:string,choices:readonly Choice[]){if(!choices.some(c=>c.id===answer))throw Error(`lesson_answer_not_offered:${answer}`);return answer;}
