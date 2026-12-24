import type {ComponentType} from 'react';
import type {Choice,Feedback,LessonDef,Question,StageProps} from '../player/types';
import {L,ensureChoice} from './common';
import {no} from './parts';

/** Text in English and Chinese. */
export type Pair=[string,string];
type Stage=ComponentType<StageProps>;
/** A question; feedback is what is wrong and why, optionally what to try. */
export interface Ask {prompt:Pair;choices:Choice[];/** From an engine. */answer:string;correct:Pair;hint:Pair;wrong:Record<string,[Pair,Pair,Pair?]>}
const ask=(q:Ask,next:Pair):Question=>({prompt:L(...q.prompt),choices:q.choices,answer:ensureChoice(q.answer,q.choices),correct:L(...q.correct),hint:L(...q.hint),wrong:Object.fromEntries(Object.entries(q.wrong).map(([k,[what,why,then]]):[string,Feedback]=>[k,no(what,why,then??next)]))});
/** The usual five steps: predict, explore, explain, variation, summary. */
export const five=(id:string,title:Pair,lead:Pair,s:{predict:{body:Pair;question:Ask};explore:{title:Pair;body:Pair;Stage:Stage};explain:{title:Pair;body:Pair;Stage?:Stage};vary:{title:Pair;body:Pair;question:Ask};sum:{body:Pair;Stage?:Stage}}):LessonDef=>({id,title:L(...title),lead:L(...lead),steps:[
 {id:'predict',kind:'predict',title:L('Predict','先预测'),body:L(...s.predict.body),question:ask(s.predict.question,['Try it in the next step.','到下一步试一试。'])},
 {id:'explore',kind:'explore',title:L(...s.explore.title),body:L(...s.explore.body),Stage:s.explore.Stage},
 {id:'explain',kind:'explain',title:L(...s.explain.title),body:L(...s.explain.body),Stage:s.explain.Stage},
 {id:'practice',kind:'practice',title:L(`Variation: ${s.vary.title[0]}`,`变式：${s.vary.title[1]}`),body:L(...s.vary.body),question:ask(s.vary.question,['Go back to the experiment and look again.','回到探索步骤再看一看。'])},
 {id:'summary',kind:'summary',title:L('Summary','小结'),body:L(...s.sum.body),Stage:s.sum.Stage},
]});
