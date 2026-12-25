import {useRef,useState,type ComponentType,type ReactNode} from 'react';
import {contentById} from '../../catalog/taxonomy';
import type {LessonDef,Question,StageProps,StepDef} from '../../interactive/player/types';
import type {Localized} from '../../platform/domain/contracts';
import {useSay} from '../../pages/ui';
import type {Language} from '../../stores/languageStore';
import type {AiSuggestion,FaqEntry,Step,StepKind,Unit,UnitQuestion} from '../contract';
import {pathFor,templates} from '../path';
import type {UnitModule,UnitPlace,UnitView} from '../player/types';
import {rich} from '../rich';
import {Timeline} from '../ui';
import {now} from '../units/make';
import type {Asked} from './write';
import './lessons.css';

/** What a lesson from the older player still needs to become a unit. Its pictures, engine and texts are used as they are. */
export interface LessonSpec {
 level:Unit['level'];minutes:number;line:Localized;intro:Localized;goals:Localized[];
 /** Something to find out alone, on the paths that have “Try it”. Elsewhere it closes “Watch it run”. */
 task:{title:Localized;body:Localized};
 warm:Asked;hard:Asked;post:Asked[];faq:FaqEntry[];limits:Localized;next:UnitModule['next'];
}
const paragraphs=(t:Localized):Localized[]=>{const en=t.en.split('\n\n'),zh=t['zh-CN'].split('\n\n');return en.length===zh.length?en.map((e,i)=>({en:e,'zh-CN':zh[i]})):[t];};
const join=(a:Localized,b:Localized):Localized=>({en:`${a.en} ${b.en}`,'zh-CN':a['zh-CN']+b['zh-CN']});
/** Older questions name their choices freely (“t1 = a - b”); records of the new page allow only simple names. */
export function convert(id:string,q:Question,level?:2):UnitQuestion{
 const name=(c:string)=>`c${q.choices.findIndex(x=>x.id===c)+1}`;
 return {id,...(level?{level}:{}),prompt:q.prompt,choices:q.choices.map(c=>({id:name(c.id),label:c.label})),answer:name(q.answer),correct:q.correct,wrong:Object.fromEntries(q.choices.filter(c=>c.id!==q.answer).map(c=>{const w=q.wrong[c.id];return [name(c.id),{why:join(w.what,w.why),next:w.next}];})),hints:[q.hint],solution:q.correct};
}
export function lessonModule(lesson:LessonDef,spec:LessonSpec):UnitModule{
 const entry=contentById(lesson.id)!,path=pathFor(entry),old=(k:StepDef['kind'])=>{const s=lesson.steps.find(x=>x.kind===k);if(!s)throw Error(`${lesson.id}: no ${k} step`);return s;};
 const guess=old('predict'),look=old('explore'),explain=old('explain'),practice=old('practice'),sum=old('summary'),kinds=templates[path].steps,solo=kinds.includes('visualize')&&kinds.includes('explore');
 const widget=[{widget:'lesson-stage',source:lesson.id}];
 /** The step with the picture of the older lesson; the path of derivations has only “Try it”. */
 const looking:StepKind=kinds.includes('visualize')?'visualize':'explore',seen={body:[...paragraphs(look.body),...(solo?[]:[spec.task.body])],widgets:widget,gate:{needs:'interaction' as const}};
 const suggestions=(k:StepKind):AiSuggestion[]=>{const own=spec.faq.filter(f=>f.step===k),near=spec.faq.filter(f=>f.step==='explain'||f.step==='intro'),all=[...own,...near.filter(f=>!own.includes(f))].map(f=>({text:f.question,faq:f.id}));return ['visualize','explore'].includes(k)?[now,...all.slice(0,2)]:all.slice(0,3);};
 const make=(kind:StepKind,title:Localized,rest:Partial<Step>):Step=>({id:kind,kind,title,widgets:[],aiContext:{facts:[],suggestions:suggestions(kind)},...rest});
 const all:Partial<Record<StepKind,Step>>={
  intro:make('intro',lesson.lead,{body:[spec.intro]}),
  predict:make('predict',{en:'What do you expect?','zh-CN':'你觉得会怎样？'},{body:paragraphs(guess.body),questions:[{...convert('guess',guess.question!),hints:undefined,solution:undefined}],gate:{needs:'answer',fastTrack:true,remedy:looking}}),
  visualize:make('visualize',look.title,seen),
  explore:looking==='explore'?make('explore',look.title,seen):make('explore',spec.task.title,{body:[spec.task.body],widgets:widget,gate:{needs:'interaction'}}),
  explain:make('explain',explain.title,{body:paragraphs(explain.body),widgets:widget}),
  practice:make('practice',{en:'Three questions, one step harder each time','zh-CN':'三道题，一道比一道难'},{widgets:widget,questions:[{...spec.warm.q,level:1},convert('core',practice.question!,2),{...spec.hard.q,level:3}],gate:{needs:'answer',remedy:looking}}),
  posttest:make('posttest',{en:'Check what stayed','zh-CN':'看看记住了多少'},{widgets:widget,questions:spec.post.map(p=>p.q),gate:{needs:'answer'}}),
  recap:make('recap',{en:'What to keep','zh-CN':'记住这几点'},{body:paragraphs(sum.body)}),
 };
 const steps=templates[path].steps.filter(k=>all[k]).map(k=>all[k]!),asked=new Map<string,Asked>([spec.warm,spec.hard,...spec.post].map(a=>[a.q.id,a]));
 const unit:Unit={version:1,id:lesson.id,subject:entry.subject,topic:entry.topic,title:lesson.title,oneLiner:spec.line,goals:spec.goals,level:spec.level,minutes:spec.minutes,path,steps,faq:spec.faq,limits:lesson.note?join(spec.limits,lesson.note):spec.limits,origin:'curated',verified:true,contentReview:'pending'};

 function useView({touch,question}:UnitPlace):UnitView{
  const {say,loc,lang}=useSay(),box=useRef<HTMLDivElement>(null);
  const stage=(s:Pick<StepDef,'Stage'|'frames'>,key:string)=>s.Stage?<Stage key={key} Draw={s.Stage} frames={s.frames??1} lang={lang} onUse={touch} box={box}/>:null;
  const view=(s:Step):ReactNode=>{switch(s.kind){
   case 'predict':return stage({Stage:guess.Stage},'predict');
   case 'visualize':case 'explore':return stage(look,s.kind);
   case 'explain':return stage(explain,'explain');
   case 'practice':case 'posttest':{const a=question?asked.get(question):undefined;if(a)return a.Show?stage({Stage:a.Show},question!):null;return question==='core'?<>{paragraphs(practice.body).map((p,i)=><p key={i}>{rich(loc(p))}</p>)}{stage({Stage:practice.Stage},'core')}</>:null;}
   default:return null;}};
  return {view,facts:{},
   // The pictures keep their own state and describe it in words for screen readers. The tutor reads those same words.
   explain:s=>['visualize','explore','explain'].includes(s.kind)?describe(box.current,lang):null,
   remedy:()=><><p>{say('Take your time with this picture. Change one thing, then look at what follows. Afterwards the question comes back.','慢慢看这张图：每次只改一样，再看有什么变化。看完会回到原来的题。')}</p>{stage(look,'remedy')}</>,
   free:()=><>{stage(look,'free')}{explain.Stage&&<><h3>{loc(explain.title)}</h3>{stage(explain,'free-explain')}</>}</>,
   reasons:{visualize:look.frames&&look.frames>1?{en:'Press “Play” or an arrow first.','zh-CN':'先点“播放”或箭头看一看。'}:{en:'Change something in the picture first.','zh-CN':'先动手改一改图里的设置。'},explore:{en:'Change something in the picture first.','zh-CN':'先动手改一改图里的设置。'}},
  };
 }
 return {unit,useView,next:spec.next,wide:['explain','practice','posttest']};
}
/** The words that go with what is on screen now: the note next to the controls, else the caption of the picture. */
export function describe(root:HTMLElement|null,lang:Language):string|null{
 if(!root)return null;const text=(e:Element)=>(e.textContent??'').trim(),notes=[...root.querySelectorAll('.lp-controls [aria-live],.lp-controls [role=status]')].map(text).filter(Boolean),captions=[...root.querySelectorAll('figure figcaption')].map(text).filter(Boolean),step=[...root.querySelectorAll('.lp-controls .lp-detail')].map(text).filter(Boolean);
 const found=notes.length?notes:captions.length?captions:step;return found.length?found.slice(0,2).join(lang==='zh-CN'?'':' '):null;
}
function Stage({Draw,frames,lang,onUse,box}:{Draw:ComponentType<StageProps>;frames:number;lang:Language;onUse:()=>void;box:React.RefObject<HTMLDivElement|null>}){
 const {say}=useSay(),[frame,setFrame]=useState(0),used=(e:{target:EventTarget})=>{if((e.target as Element).closest('button,input,select,[role=button],svg[data-editable]'))onUse();};
 return <div className="u-lesson lp" ref={box} onClick={used} onChange={onUse}><Draw frame={frame} lang={lang} answered={false}/>
  {frames>1&&<div className="u-lesson-time"><Timeline frame={frame} frames={frames} onFrame={f=>{setFrame(f);onUse();}} caption={frame?say(`Step ${frame+1} of ${frames}`,`第 ${frame+1} 步，共 ${frames} 步`):say('Press “Play”, or use the arrows to go one step at a time.','点“播放”，或者用箭头一步一步看。')}/></div>}</div>;
}
