import type {Localized} from '../platform/domain/contracts';
import schema from '../../../shared/unit.schema.json';
import {templates,type PathId} from './path';

/** The shape of every learning unit (shared/unit.schema.json). Courses written by a model must produce exactly this. */
export type StepKind='intro'|'predict'|'visualize'|'explore'|'explain'|'practice'|'code'|'lab'|'posttest'|'recap';
export type Scalar=string|number|boolean;
export interface Choice {id:string;label:Localized}
/** Why a wrong choice is wrong, and what to look at next. */
export interface WrongReply {why:Localized;next:Localized}
export interface UnitQuestion {id:string;level?:1|2|3;prompt:Localized;choices:Choice[];/** Computed by a tested engine wherever there is one. */answer:string;correct:Localized;wrong:Record<string,WrongReply>;/** From a nudge to nearly the whole way. */hints?:Localized[];solution?:Localized}
/** A registered component plus its settings; `source` names the engine or old activity behind it. */
export interface WidgetRef {widget:string;source?:string;props?:Record<string,Scalar>;title?:Localized}
/** What must happen before “Continue” is offered. It never locks a learner in: going back is always possible. */
export interface GateRule {needs:'none'|'answer'|'interaction'|'record';fastTrack?:boolean;/** Step to replay when this one is missed repeatedly. */remedy?:string}
export interface AiSuggestion {text:Localized;faq?:string;/** Answer from the current page state instead. */state?:boolean}
export interface AiContextSpec {/** Names of the values the step's widgets hand to the tutor. Nothing else is passed on. */facts:string[];suggestions:AiSuggestion[]}
export interface Step {id:string;kind:StepKind;title:Localized;body?:Localized[];widgets:WidgetRef[];questions?:UnitQuestion[];gate?:GateRule;aiContext:AiContextSpec}
/** `answer` may contain {name} for a value from the current page. */
export interface FaqEntry {id:string;step:string;question:Localized;variants:{en:string[];'zh-CN':string[]};answer:Localized;misconception?:boolean}
export interface Unit {
 version:1;id:string;subject:string;topic:string;title:Localized;/** What you can do afterwards, in one sentence. */oneLiner:Localized;goals:Localized[];
 level:'intro'|'core'|'advanced';minutes:number;path:PathId;steps:Step[];faq:FaqEntry[];limits:Localized;resources?:{title:Localized;href:string;kind:'video'|'reading'}[];
 origin:'curated'|'generated';verified:boolean;contentReview:'pending'|'reviewed';
}

interface Schema {$ref?:string;type?:string|string[];const?:unknown;enum?:unknown[];pattern?:string;minLength?:number;minimum?:number;maximum?:number;items?:Schema;minItems?:number;maxItems?:number;required?:string[];properties?:Record<string,Schema>;additionalProperties?:boolean|Schema}
/** The part of JSON Schema that unit.schema.json uses, so no validator library is needed in the browser. */
export function schemaProblems(value:unknown,s:Schema=schema as unknown as Schema,at='unit'):string[]{
 if(s.$ref)return schemaProblems(value,(schema.$defs as unknown as Record<string,Schema>)[s.$ref.replace('#/$defs/','')],at);
 const kind=value===null?'null':Array.isArray(value)?'array':typeof value,out:string[]=[];
 if(s.const!==undefined&&value!==s.const)return [`${at}: must be ${JSON.stringify(s.const)}`];
 if(s.enum&&!s.enum.includes(value))return [`${at}: ${JSON.stringify(value)} is not allowed`];
 const types=s.type===undefined?[]:[s.type].flat();if(types.length&&!types.some(t=>t===kind||t==='integer'&&Number.isInteger(value)))return [`${at}: must be ${types.join(' or ')}`];
 if(typeof value==='string'){if(s.minLength&&value.trim().length<s.minLength)out.push(`${at}: empty`);if(s.pattern&&!new RegExp(s.pattern).test(value))out.push(`${at}: bad id "${value}"`);}
 if(typeof value==='number'&&(!Number.isFinite(value)||value<(s.minimum??-Infinity)||value>(s.maximum??Infinity)))out.push(`${at}: out of range`);
 if(Array.isArray(value)){if(value.length<(s.minItems??0)||value.length>(s.maxItems??Infinity))out.push(`${at}: ${value.length} items`);if(s.items)value.forEach((v,i)=>out.push(...schemaProblems(v,s.items!,`${at}[${i}]`)));}
 else if(value&&typeof value==='object'){
  const o=value as Record<string,unknown>;for(const k of s.required??[])if(o[k]===undefined)out.push(`${at}.${k}: missing`);
  for(const [k,v] of Object.entries(o)){if(v===undefined)continue;const p=s.properties?.[k]??(typeof s.additionalProperties==='object'?s.additionalProperties:null);if(p)out.push(...schemaProblems(v,p,`${at}.${k}`));else if(s.additionalProperties===false)out.push(`${at}.${k}: unknown field`);}
 }
 return out;
}
/** Everything that must hold before a unit may be shown. An empty list means it is sound. */
export function unitProblems(raw:unknown):string[]{
 const bad=schemaProblems(raw);if(bad.length)return bad;
 const u=raw as Unit,out:string[]=[],ids=u.steps.map(s=>s.id),t=templates[u.path],kinds=u.steps.map(s=>s.kind);
 if(new Set(ids).size!==ids.length)out.push('steps: repeated id');
 if(t.steps.filter(k=>kinds.includes(k)||!t.optional.includes(k)).join()!==kinds.join())out.push(`steps: ${kinds.join(' → ')} does not follow the ${u.path} path`);
 for(const s of u.steps){
  if(['predict','practice','posttest'].includes(s.kind)&&!s.questions?.length)out.push(`${s.id}: needs a question`);
  if(s.kind==='practice'&&new Set(s.questions?.map(q=>q.level)).size<2)out.push(`${s.id}: needs at least two levels`);
  if(['visualize','explore','code','lab'].includes(s.kind)&&!s.widgets.length)out.push(`${s.id}: needs a widget`);
  if(s.gate?.needs==='answer'&&!s.questions?.length)out.push(`${s.id}: waits for an answer but asks nothing`);
  if(s.gate?.remedy&&!ids.includes(s.gate.remedy))out.push(`${s.id}: unknown remedy step`);
  for(const a of s.aiContext.suggestions)if(!a.state&&!u.faq.some(f=>f.id===a.faq))out.push(`${s.id}: a suggested question has no answer`);
  for(const q of s.questions??[]){const c=q.choices.map(x=>x.id);if(!c.includes(q.answer))out.push(`${q.id}: the answer is not a choice`);if(new Set(c).size!==c.length)out.push(`${q.id}: repeated choice`);if(s.kind!=='predict')for(const x of c)if(x!==q.answer&&!q.wrong[x])out.push(`${q.id}: no feedback for "${x}"`);}
 }
 const qs=u.steps.flatMap(s=>s.questions??[]).map(q=>q.id);if(new Set(qs).size!==qs.length)out.push('questions: repeated id');
 if(new Set(u.faq.map(f=>f.id)).size!==u.faq.length)out.push('faq: repeated id');for(const f of u.faq)if(!ids.includes(f.step))out.push(`faq ${f.id}: unknown step`);
 if(u.origin==='generated'&&u.contentReview==='reviewed'&&!u.verified)out.push('a generated unit cannot be reviewed before it is verified');
 return out;
}
