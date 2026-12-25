import {useCallback,useState,type ComponentType,type ReactNode} from 'react';
import {contentById} from '../../catalog/taxonomy';
import {useSay} from '../../pages/ui';
import type {Localized} from '../../platform/domain/contracts';
import type {Language} from '../../stores/languageStore';
import type {AiSuggestion,FaqEntry,Scalar,Step,StepKind,Unit} from '../contract';
import type {Asked} from '../lessons/write';
import {pathFor,templates} from '../path';
import type {UnitModule,UnitPlace,UnitView} from '../player/types';
import {L,now} from '../units/make';
import {Feedback,Panels,PredictQuestion,Timeline} from '../ui';
import {Computer3D,type Look} from './Computer3D';
import './foundations.css';

/** The first computer-science courses run on three engines: lists and trees, five algorithms, nine system scenes. This is what they share. */
export type Say=(en:string,zh:string)=>string;
/** Stops before a moment and asks what happens there. The answer is the engine's own next step. */
export interface NextGuess {/** Moment to look at while thinking. */from:number;/** Moment that shows the answer. */at:number;prompt:string;choices:{id:string;label:string}[];answer:string;right:string;wrong:string}
/** Joins one engine to the page. The engine itself is used as it is. */
export interface Kit<I,T> {
 run:(input:I)=>T;frames:(t:T)=>number;
 Picture:ComponentType<{t:T;i:number;/** Without marks for the current moment. */plain?:boolean}>;
 /** What happens at this moment, in plain words. */words:(t:T,i:number,lang:Language)=>string;
 views:(t:T,i:number,say:Say)=>{id:string;name:string;node:ReactNode}[];
 Input:ComponentType<{input:I;onInput:(input:I)=>void}>;
 /** What the learner's own input led to. */Result?:ComponentType<{t:T}>;
 guess?:(t:T,i:number,say:Say)=>NextGuess|null;look?:(t:T,i:number)=>Look;facts?:(t:T,i:number)=>Record<string,Scalar>;
 /** The list of videos and readings accepts some courses only with a complete set of values. */videoFacts?:(t:T)=>UnitModule['videoFacts'];
}
export interface Foundation<I> {
 id:string;title:Localized;level:Unit['level'];minutes:number;line:Localized;lead:Localized;intro:Localized;goals:Localized[];
 start:I;/** Fewer things to look at, for the easier example. */easy:I;/** Moment shown on the first page; the last one unless given. */cover?:number;
 guess:Asked;watch:{title:Localized;body:Localized};task:{title:Localized;body:Localized};explain:{title:Localized;body:Localized[];Show:ComponentType};
 warm:Asked;core:Asked;hard:Asked;post:Asked[];code?:{title:Localized;body:Localized;Show:ComponentType<{onRan?:()=>void}>};
 faq:FaqEntry[];learned:Localized[];limits:Localized;next:UnitModule['next'];
}
export function Player<I,T>({kit,t,i,onFrame}:{kit:Kit<I,T>;t:T;i:number;onFrame:(i:number)=>void}){
 const {say,lang}=useSay(),n=kit.frames(t);
 return <div className="u-split"><div><kit.Picture t={t} i={i}/>{kit.look&&<Computer3D look={kit.look(t,i)}/>}</div><div><Timeline frame={i} frames={n} onFrame={onFrame} pace={1400} caption={kit.words(t,i,lang)}/>{kit.guess&&<GuessNext key={n} kit={kit} t={t} i={i} onFrame={onFrame}/>}
  <Panels label={say('More views','更多视图')} panels={kit.views(t,i,say)}/></div></div>;
}
function GuessNext<I,T>({kit,t,i,onFrame}:{kit:Kit<I,T>;t:T;i:number;onFrame:(i:number)=>void}){
 const {say}=useSay(),[open,setOpen]=useState<{t:T;i:number}|null>(null),[pick,setPick]=useState<string|null>(null),held=open&&open.t===t?kit.guess!(t,open.i,say):null,g=held&&i<held.at?held:null;
 if(!g){const next=kit.guess!(t,i,say);return next&&<div><button className="u-button" onClick={()=>{setOpen({t,i});setPick(null);onFrame(next.from);}}>{say('Guess what comes next','先猜下一步')}</button></div>;}
 const right=pick===g.answer;
 return <section className="u-code"><PredictQuestion prompt={g.prompt} choices={g.choices} value={pick} onPick={setPick} result={pick?(right?'correct':'wrong'):null}/>
  {pick&&<Feedback tone={right?'correct':'wrong'} title={right?say('Correct','答对了'):say('Not quite','还差一点')}><p>{right?g.right:g.wrong}</p></Feedback>}
  <div><button className="u-button" onClick={()=>{onFrame(g.at);setOpen(null);}}>{say('Show what happens','看看结果')}</button></div></section>;
}
/** A question asked before the lesson. Nothing is judged, so wrong choices need no reply. */
export function guess(id:string,prompt:[string,string],labels:(string|number|[string|number,string,string])[],answer:string|number,correct:[string,string],Show?:Asked['Show']):Asked{
 const choices=labels.map((l,i)=>{const [v,en,zh]=Array.isArray(l)?l:[l,String(l),String(l)];return {v:String(v),id:`c${i+1}`,label:L(en,zh)};}),right=choices.find(c=>c.v===String(answer));if(!right)throw Error(`${id}: the engine says ${answer}`);
 return {Show,q:{id,prompt:L(...prompt),choices:choices.map(({id:i,label})=>({id:i,label})),answer:right.id,correct:L(...correct),wrong:{}}};
}
/** The method, line by line. `at` counts from 1. */
export function Lines({lines,at,label}:{lines:readonly string[];at?:number;label?:string}){
 const {say}=useSay();return <ol className="u-codelines" aria-label={label??say('The method, line by line','做法，一行一行')}>{lines.map((l,i)=><li key={i} aria-current={i+1===at?'step':undefined}><code>{l}</code></li>)}</ol>;
}
/** A list of names and values, one per row. Works at any width. */
export function Facts({rows,empty}:{rows:{id:string;name:ReactNode;value:ReactNode;hot?:boolean}[];empty?:string}){
 return rows.length?<dl className="f-facts">{rows.map(r=><div key={r.id} data-hot={r.hot||undefined}><dt>{r.name}</dt><dd>{r.value}</dd></div>)}</dl>:<p className="u-muted">{empty}</p>;
}
export function foundation<I,T>(spec:Foundation<NoInfer<I>>,kit:Kit<I,T>):UnitModule{
 const entry=contentById(spec.id)!,path=pathFor(entry),W=[{widget:'step-player',source:spec.id}];
 const suggestions=(k:StepKind):AiSuggestion[]=>{const own=spec.faq.filter(f=>f.step===k),near=spec.faq.filter(f=>f.step==='explain'||f.step==='intro'),all=[...own,...near.filter(f=>!own.includes(f))].map(f=>({text:f.question,faq:f.id}));return ['visualize','explore'].includes(k)?[now,...all.slice(0,2)]:all.slice(0,3);};
 const make=(kind:StepKind,title:Localized,rest:Partial<Step>):Step=>({id:kind,kind,title,widgets:[],aiContext:{facts:[],suggestions:suggestions(kind)},...rest});
 const all:Partial<Record<StepKind,Step>>={
  intro:make('intro',spec.lead,{body:[spec.intro]}),
  predict:make('predict',L('What do you expect?','你觉得会怎样？'),{widgets:W,questions:[{...spec.guess.q,hints:undefined,solution:undefined}],gate:{needs:'answer',fastTrack:true,remedy:'visualize'}}),
  visualize:make('visualize',spec.watch.title,{body:[spec.watch.body],widgets:W,gate:{needs:'interaction'}}),
  explore:make('explore',spec.task.title,{body:[spec.task.body],widgets:W,gate:{needs:'interaction'}}),
  explain:make('explain',spec.explain.title,{body:spec.explain.body,widgets:W}),
  practice:make('practice',L('Three questions, one step harder each time','三道题，一道比一道难'),{questions:[{...spec.warm.q,level:1},{...spec.core.q,level:2},{...spec.hard.q,level:3}],gate:{needs:'answer',remedy:'visualize'}}),
  ...(spec.code?{code:make('code',spec.code.title,{body:[spec.code.body],widgets:[{widget:'python-code',source:spec.id}]})}:{}),
  posttest:make('posttest',L('Check what stayed','看看记住了多少'),{questions:spec.post.map(p=>p.q),gate:{needs:'answer'}}),
  recap:make('recap',L('What to keep','记住这几点'),{body:spec.learned}),
 };
 const unit:Unit={version:1,id:spec.id,subject:entry.subject,topic:entry.topic,title:spec.title,oneLiner:spec.line,goals:spec.goals,level:spec.level,minutes:spec.minutes,path,steps:templates[path].steps.filter(k=>all[k]).map(k=>all[k]!),faq:spec.faq,limits:spec.limits,origin:'curated',verified:true,contentReview:'pending'};
 const asked=new Map([spec.guess,spec.warm,spec.core,spec.hard,...spec.post].map(a=>[a.q.id,a])),first=kit.run(spec.start),easy=kit.run(spec.easy),last=kit.frames(first)-1,cover=spec.cover??last,{Show:Explain}=spec.explain,Code=spec.code?.Show;

 function useView({step,touch,question}:UnitPlace):UnitView{
  const {say,lang}=useSay(),[at,setAt]=useState(0),[input,setInput]=useState(spec.start),[own,setOwn]=useState(first),[ownAt,setOwnAt]=useState(0),[easyAt,setEasyAt]=useState(0);
  const watch=useCallback((i:number)=>{setAt(i);touch();},[touch]),try_=useCallback((i:number)=>{setOwnAt(i);touch();},[touch]),change=(v:I)=>{setInput(v);setOwn(kit.run(v));setOwnAt(0);touch();};
  const lab=<><kit.Input input={input} onInput={change}/>{kit.Result&&<kit.Result t={own}/>}<Player kit={kit} t={own} i={ownAt} onFrame={try_}/></>;
  const show=(id?:string|null)=>{const S=id?asked.get(id)?.Show:undefined;return S?<S frame={0} lang={lang} answered={false}/>:null;};
  const view=(s:Step):ReactNode=>{switch(s.kind){
   case 'intro':return <kit.Picture t={first} i={cover} plain={cover===last}/>;
   case 'predict':return show(spec.guess.q.id)??<kit.Picture t={first} i={0} plain/>;
   case 'visualize':return <Player kit={kit} t={first} i={at} onFrame={watch}/>;
   case 'explore':return lab;
   case 'explain':return <Explain/>;
   case 'practice':case 'posttest':return show(question);
   case 'code':return Code?<Code onRan={touch}/>:null;
   default:return null;}};
  const exploring=!step||step.kind==='explore';
  return {view,facts:kit.facts?.(exploring?own:first,exploring?ownAt:at)??{},
   explain:(s,l)=>s.kind==='visualize'?kit.words(first,at,l):s.kind==='explore'?kit.words(own,ownAt,l):null,
   remedy:()=><><p>{say('A smaller example. Go through it one step at a time. Afterwards the question comes back.','换个小一点的例子，一步一步看。看完会回到原来的题。')}</p><Player kit={kit} t={easy} i={easyAt} onFrame={setEasyAt}/></>,
   free:()=><>{lab}<Explain/>{Code&&<Code/>}</>,
   reasons:{visualize:L('Press “Play” or an arrow first.','先点“播放”或箭头看一看。'),explore:L('Change something or play it first.','先改一改，或者播放一次。')},
  };
 }
 const kind=spec.id==='reverse-linked-list'||spec.id==='binary-tree-traversal'?'&open=lab':'';
 return {unit,useView,next:spec.next,videoFacts:kit.videoFacts?.(first),wide:['visualize','explore','explain','practice','posttest','code'],original:`/?demo=local&lab=cs&course=${spec.id}&topic=${spec.id}${kind}`};
}
