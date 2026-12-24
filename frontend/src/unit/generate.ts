import type {Unit} from './contract';
import {unitProblems} from './contract';
import {templates,type PathId} from './path';

/** What M7.2 will ask a language model for. The answer must be a complete unit in the shape of shared/unit.schema.json. */
export interface UnitRequest {topic:string;subject:string;path:PathId;level:Unit['level']}
export interface UnitGenerator {readonly id:string;generate(request:UnitRequest,signal?:AbortSignal):Promise<unknown>}
/** The only way a generated unit gets in: it is checked, and it starts as not verified and not reviewed whatever it says about itself. */
export async function generateUnit(generator:UnitGenerator,request:UnitRequest,signal?:AbortSignal):Promise<{unit:Unit}|{problems:string[]}>{
 const raw=await generator.generate(request,signal),problems=unitProblems(raw);if(problems.length)return {problems};
 const unit=raw as Unit;if(unit.path!==request.path||unit.subject!==request.subject)return {problems:['unit: not what was asked for']};
 return {unit:{...unit,origin:'generated',verified:false,contentReview:'pending'}};
}
const both=(en:string,zh:string)=>({en,'zh-CN':zh});
/** Stands in for the model in tests: a complete unit with placeholder text that says it is a placeholder. */
export const mockGenerator:UnitGenerator={id:'mock',async generate({topic,subject,path,level}):Promise<Unit>{
 const text=both(`Placeholder text about ${topic}.`,`关于 ${topic} 的占位文字。`),q=(id:string,l?:1|2)=>({id,...(l?{level:l}:{}),prompt:text,choices:[{id:'a',label:both('First','第一个')},{id:'b',label:both('Second','第二个')}],answer:'a',correct:text,wrong:{b:{why:text,next:text}},hints:[text,text],solution:text});
 const steps=templates[path].steps.map(kind=>({id:kind,kind,title:text,body:[text],widgets:['visualize','explore','code','lab'].includes(kind)?[{widget:'placeholder'}]:[],...(kind==='practice'?{questions:[q('p1',1),q('p2',2)]}:kind==='predict'||kind==='posttest'?{questions:[q(kind)]}:{}),aiContext:{facts:[],suggestions:[{text,faq:'about'}]}}));
 return {version:1,id:'generated-sample',subject,topic:'generated',title:text,oneLiner:text,goals:[text],level,minutes:10,path,steps,faq:Array.from({length:8},(_,i)=>({id:i?`about-${i}`:'about',step:steps[i%steps.length].id,question:text,variants:{en:['one','two'],'zh-CN':['一','二']},answer:text})),limits:text,origin:'generated',verified:false,contentReview:'pending'};
}};
