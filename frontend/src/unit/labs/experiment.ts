import {contentById} from '../../catalog/taxonomy';
import type {Localized} from '../../platform/domain/contracts';
import type {AiSuggestion,FaqEntry,Step,StepKind,Unit,UnitQuestion} from '../contract';
import type {UnitModule} from '../player/types';
import {now,L} from '../units/make';
import type {Asked} from '../lessons/write';

/** The words of an experiment. Pictures and controls come from its own component. */
export interface ExperimentText {
 id:string;title:Localized;level:Unit['level'];minutes:number;line:Localized;intro:Localized;goals:Localized[];
 guess:{body:Localized;q:UnitQuestion};look:{title:Localized;body:Localized};why:{title:Localized;body:Localized[]};lab:{title:Localized;body:Localized[]};
 post:Asked[];recap:Localized[];faq:FaqEntry[];limits:Localized;next:UnitModule['next'];
}
/** A guess has no wrong answer yet, so it needs no replies. The engine still says which one is right. */
export function guess(id:string,prompt:[string,string],labels:readonly (readonly [string|number,string,string])[],answer:string|number,correct:[string,string]):{q:UnitQuestion;values:Record<string,string|number>}{
 const i=labels.findIndex(l=>String(l[0])===String(answer));if(i<0)throw Error(`${id}: the engine says ${answer}`);
 return {q:{id,prompt:L(...prompt),choices:labels.map(([,en,zh],n)=>({id:`c${n+1}`,label:L(en,zh)})),answer:`c${i+1}`,correct:L(...correct),wrong:{}},values:Object.fromEntries(labels.map((l,n)=>[`c${n+1}`,l[0]]))};
}
export function experimentUnit(t:ExperimentText):Unit{
 const entry=contentById(t.id)!,widgets=[{widget:'experiment',source:t.id}];
 const suggestions=(k:StepKind):AiSuggestion[]=>{const own=t.faq.filter(f=>f.step===k),near=t.faq.filter(f=>f.step==='explain'||f.step==='intro'),all=[...own,...near.filter(f=>!own.includes(f))].map(f=>({text:f.question,faq:f.id}));return k==='explore'||k==='lab'?[now,...all.slice(0,2)]:all.slice(0,3);};
 const make=(kind:StepKind,title:Localized,rest:Partial<Step>):Step=>({id:kind,kind,title,widgets:[],aiContext:{facts:[],suggestions:suggestions(kind)},...rest});
 return {version:1,id:t.id,subject:entry.subject,topic:entry.topic,title:t.title,oneLiner:t.line,goals:t.goals,level:t.level,minutes:t.minutes,path:'experiment',steps:[
  make('intro',L('First look','先看一眼'),{body:[t.intro],widgets}),
  make('predict',L('What do you expect?','你觉得会怎样？'),{body:[t.guess.body],questions:[t.guess.q],gate:{needs:'answer',fastTrack:true,remedy:'explore'}}),
  make('explore',t.look.title,{body:[t.look.body],widgets,gate:{needs:'interaction'}}),
  make('explain',t.why.title,{body:t.why.body,widgets}),
  make('lab',t.lab.title,{body:t.lab.body,widgets,gate:{needs:'record'}}),
  make('posttest',L('Check what stayed','看看记住了多少'),{questions:t.post.map(p=>p.q),gate:{needs:'answer'}}),
  make('recap',L('What to keep','记住这几点'),{body:t.recap}),
 ],faq:t.faq,limits:t.limits,origin:'curated',verified:true,contentReview:'pending'};
}
