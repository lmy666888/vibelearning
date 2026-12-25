import type {ComponentType} from 'react';
import type {StageProps} from '../../interactive/player/types';
import {Source,Visual} from '../../interactive/lessons/common';
import type {Localized} from '../../platform/domain/contracts';
import type {FaqEntry,StepKind,UnitQuestion} from '../contract';
import {faqEntry,L} from '../units/make';

/** A question together with the picture it is about. */
export interface Asked {q:UnitQuestion;Show?:ComponentType<StageProps>}
type Pair=[string,string];type Label=string|number|[value:string|number,en:string,zh:string];
/** Choices are named by their value; the value the engine returns picks the right one. If it is not on offer, the unit does not load. */
export function question(id:string,prompt:Pair,labels:Label[],answer:string|number|undefined,correct:Pair,wrong:Record<string,[string,string,string,string]>,hints:Pair[]=[],solution:Pair=correct,Show?:ComponentType<StageProps>):Asked{
 const all=labels.map((l,i)=>{const [v,en,zh]=Array.isArray(l)?l:[l,String(l),String(l)];return {value:String(v),id:`c${i+1}`,label:L(en,zh)};}),right=all.find(c=>c.value===String(answer));
 if(!right)throw Error(`${id}: the engine says ${answer}`);
 return {Show,q:{id,prompt:L(...prompt),choices:all.map(({id,label})=>({id,label})),answer:right.id,correct:L(...correct),wrong:Object.fromEntries(all.filter(c=>c!==right).map(c=>{const w=wrong[c.value];if(!w)throw Error(`${id}: no reply to ${c.value}`);return [c.id,{why:L(w[0],w[1]),next:L(w[2],w[3])}];})),...(hints.length?{hints:hints.map(h=>L(...h)),solution:L(...solution)}:{})}};
}
/** A question learners ask. Other ways to ask it are separated by “|”. */
export const faq=(id:string,step:StepKind,question:Pair,answer:Pair,en:string,zh:string,misconception=false):FaqEntry=>faqEntry(id,step,question,answer,en.split('|'),zh.split('|'),misconception);
/** Shows a short program. */
export const program=(code:string):ComponentType<StageProps>=>function Program({lang}){return <Visual><Source code={code} label={lang==='zh-CN'?'程序':'Program'}/></Visual>;};
export const T=(en:string,zh:string):Localized=>L(en,zh);
