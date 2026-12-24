import raw from '../../../shared/path-templates.json';
import type {Localized} from '../platform/domain/contracts';
import type {StepKind} from './contract';

/** Which steps a unit has and in what order. Pure functions; the page only draws the result. */
export type PathId='algorithm'|'concept-visual'|'experiment'|'systems'|'derivation'|'timeline';
export interface PathTemplate {name:Localized;use:Localized;steps:StepKind[];/** Left out when the unit has nothing for it. */optional:StepKind[]}
interface PathData {templates:Record<PathId,PathTemplate>;rules:{fastTrack:{after:StepKind;familiarity:number;to:StepKind[]};remedy:{from:StepKind[];misses:number;maxPerStep:number;use:StepKind};ladder:{levels:number;upAfter:number;downAfter:number}};assign:{default:PathId;player:Record<string,PathId>;subjects:Record<string,PathId>;topics:Record<string,PathId>;content:Record<string,PathId>}}
const data=raw as unknown as PathData;
export const {templates,rules,assign}=data;
export const pathFor=(c:{id:string;subject:string;topic:string;player?:string}):PathId=>assign.content[c.id]??assign.player[c.player??'']??assign.topics[`${c.subject}/${c.topic}`]??assign.subjects[c.subject]??assign.default;

export interface PathStep {/** Shown to people: S1, S2 … */label:string;id:string;kind:StepKind;/** An extra, easier look that was added after repeated misses. */remedyFor?:string}
export interface PathState {steps:PathStep[];index:number;visited:string[];/** Steps the fast track passed over; still open to the learner. */skipped:string[];missed:Record<string,number>;remedied:string[]}
const label=(steps:Omit<PathStep,'label'>[]):PathStep[]=>steps.map((s,i)=>({...s,label:`S${i+1}`}));
export function startPath(steps:readonly {id:string;kind:StepKind}[]):PathState{return {steps:label(steps.map(({id,kind})=>({id,kind}))),index:0,visited:[steps[0].id],skipped:[],missed:{},remedied:[]};}
export const current=(s:PathState)=>s.steps[s.index];
const enter=(s:PathState,index:number):PathState=>{const id=s.steps[index].id;return {...s,index,visited:s.visited.includes(id)?s.visited:[...s.visited,id],skipped:s.skipped.filter(x=>x!==id)};};

export interface Outcome {/** All answers of this step were right at the first try. */allCorrect?:boolean;/** 0–100, from the review model; null when there is no record yet. */familiarity?:number|null}
/** Where “Continue” leads. Knowing the idea already skips ahead; the skipped steps stay in the list. */
export function advance(s:PathState,o:Outcome={}):PathState{
 if(s.index>=s.steps.length-1)return s;
 const f=rules.fastTrack;
 if(current(s).kind===f.after&&o.allCorrect&&(o.familiarity??0)>=f.familiarity){
  const to=f.to.map(k=>s.steps.findIndex((x,i)=>i>s.index&&x.kind===k)).find(i=>i>=0);
  if(to!==undefined&&to>s.index+1){const over=s.steps.slice(s.index+1,to).map(x=>x.id).filter(id=>!s.visited.includes(id));return enter({...s,skipped:[...s.skipped,...over]},to);}
 }
 return enter(s,s.index+1);
}
/** “Show me everything”: back to the first step the fast track passed over. */
export function showSkipped(s:PathState):PathState{const i=s.steps.findIndex(x=>s.skipped.includes(x.id));return i<0?s:enter(s,i);}
export const back=(s:PathState):PathState=>s.index>0?enter(s,s.index-1):s;
/** The step list opens steps already seen or passed over, never ones still ahead. */
export function jump(s:PathState,id:string):PathState{const i=s.steps.findIndex(x=>x.id===id);return i>=0&&(s.visited.includes(id)||s.skipped.includes(id))?enter(s,i):s;}
/** Counts answers in a row that missed. At the limit an easier look is placed right before the current step, once. */
export function answered(s:PathState,correct:boolean,remedy?:string):PathState{
 const at=current(s),r=rules.remedy;
 if(correct)return {...s,missed:{...s.missed,[at.id]:0}};
 const misses=(s.missed[at.id]??0)+1,next={...s,missed:{...s.missed,[at.id]:misses}};
 if(misses<r.misses||!r.from.includes(at.kind)||s.remedied.includes(at.id))return next;
 const kind=s.steps.find(x=>x.id===remedy)?.kind??r.use,extra={id:`${at.id}-again`,kind,remedyFor:at.id};
 const steps=label([...s.steps.slice(0,s.index),extra,...s.steps.slice(s.index)]);
 return enter({...next,steps,missed:{...next.missed,[at.id]:0},remedied:[...s.remedied,at.id]},s.index);
}
/**
 * Old records, by the names of what was finished. The seven stages were: goals, concept, prediction, exploration, practice,
 * explanation, completion. The learner lands after the furthest finished step and may open everything before it.
 */
const OLD:Record<string,StepKind[]>={'stage-1':['intro'],'stage-2':['intro'],'stage-3':['predict'],'stage-4':['explore','visualize'],'stage-5':['practice','lab'],'stage-6':['explain'],'stage-7':['recap'],predict:['predict'],explore:['explore','visualize'],explain:['explain'],practice:['practice'],summary:['recap'],notebook:['lab']};
export function restore(s:PathState,done:readonly string[]):PathState{
 const at=done.map(d=>(OLD[d]??[]).map(k=>s.steps.findIndex(x=>x.kind===k)).find(i=>i>=0)??-1),last=Math.max(-1,...at);
 if(last<0)return s;const index=Math.min(s.steps.length-1,last+1);
 return {...s,index,visited:s.steps.slice(0,index+1).map(x=>x.id)};
}
