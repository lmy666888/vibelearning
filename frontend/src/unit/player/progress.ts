import {parseProgress,LESSON_PROGRESS_KEY} from '../../interactive/player/progress';
import type {Step,Unit} from '../contract';
import {startLadder,type Ladder} from '../ladder';
import {restore,startPath,type PathState} from '../path';

/** Names under which the older pages keep their records. A test compares them with the originals, which are too large to load here. */
export const COURSE_PROGRESS_KEY='vibelearning.course-progress.v1',LAB_RUNS_KEY='vibelearning.lab-runs.v1',JOURNEY_KEY='vibelearning.learning-progress.v1';
/** The first maths pages kept their seven stages in a record of their own. */
const JOURNEY:Record<string,string>={'math-functions':'mathFunctions','math-derivatives':'mathDerivatives','math-integrals':'mathIntegrals'};
/** Where a learner is in each unit. Kept in this browser, separately for each account. */
export const UNIT_PROGRESS_KEY='vibelearning.unit-progress.v1';
export const progressKey=(scope:string)=>scope==='anonymous'?UNIT_PROGRESS_KEY:`${UNIT_PROGRESS_KEY}:${scope}`;
export interface Attempt {pick:string;correct:boolean;attempts:number;firstTry:boolean;/** Most hints opened; the last one is the solution. */hints:number}
export interface UnitRecord {at:string;visited:string[];skipped:string[];remedied:string[];guesses:Record<string,string>;touched:string[];finished:string[];ladder:Ladder;answers:Record<string,Attempt>;done:boolean;changed:number}
export const blank=(first:string):UnitRecord=>({at:first,visited:[first],skipped:[],remedied:[],guesses:{},touched:[],finished:[],ladder:startLadder(),answers:{},done:false,changed:0});

const ID=/^[a-z0-9][a-z0-9-]{0,79}$/,obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v),count=(v:unknown,max=1000)=>Number.isSafeInteger(v)&&(v as number)>=0&&(v as number)<=max;
const ids=(v:unknown)=>Array.isArray(v)?[...new Set(v.filter((x):x is string=>typeof x==='string'&&ID.test(x)))].slice(0,40):[];
/** Storage is not trusted: a damaged entry is dropped alone, never the others. */
function parseRecord(v:unknown):UnitRecord|null{
 if(!obj(v)||typeof v.at!=='string'||!ID.test(v.at))return null;const l=obj(v.ladder)?v.ladder:{},answers:Record<string,Attempt>={};
 for(const [k,a] of Object.entries(obj(v.answers)?v.answers:{}).slice(0,60))if(ID.test(k)&&obj(a)&&typeof a.pick==='string'&&a.pick.length<=80&&typeof a.correct==='boolean'&&typeof a.firstTry==='boolean'&&count(a.attempts)&&count(a.hints,20))answers[k]={pick:a.pick,correct:a.correct,attempts:a.attempts as number,firstTry:a.firstTry,hints:a.hints as number};
 return {at:v.at,visited:ids(v.visited),skipped:ids(v.skipped),remedied:ids(v.remedied),touched:ids(v.touched),finished:ids(v.finished),guesses:Object.fromEntries(Object.entries(obj(v.guesses)?v.guesses:{}).filter((e):e is [string,string]=>ID.test(e[0])&&typeof e[1]==='string'&&e[1].length<=80).slice(0,20)),
  ladder:{level:count(l.level,5)?l.level as number:0,misses:count(l.misses,5)?l.misses as number:0,done:l.done===true,moved:null},answers,done:v.done===true,changed:count(v.changed,Number.MAX_SAFE_INTEGER)?v.changed as number:0};
}
export function parseUnits(raw:string|null):Record<string,UnitRecord>{
 let v:unknown;try{v=raw?JSON.parse(raw):null;}catch{return {};}
 const out:Record<string,UnitRecord>={};if(!obj(v)||v.v!==1||!obj(v.units))return out;
 for(const [id,r] of Object.entries(v.units).slice(0,400)){const p=ID.test(id)?parseRecord(r):null;if(p)out[id]=p;}return out;
}
const get=(k:string)=>{try{return localStorage.getItem(k);}catch{return null;}};
export const loadUnits=(scope:string)=>parseUnits(get(progressKey(scope)));
export function saveUnit(scope:string,id:string,r:UnitRecord|null){try{const all=loadUnits(scope);if(r)all[id]={...r,changed:Date.now()};else delete all[id];localStorage.setItem(progressKey(scope),JSON.stringify({v:1,units:all}));return true;}catch{return false;}}

const LESSON=['predict','explore','explain','practice'],PRACTICE_FIRST=['predict','explore','practice','explain'],EXPLAIN_FIRST=['predict','explain','explore','practice'];
/** Older lessons whose steps came in another order. A test compares them with the lessons, which are too large to load here. */
export const OLD_ORDER:Record<string,string[]>={'net-routing':PRACTICE_FIRST,'cons-linearizability':PRACTICE_FIRST,'db-isolation':PRACTICE_FIRST,'sec-hash-mac':PRACTICE_FIRST,'syssec-stack-overflow':PRACTICE_FIRST,'net-dns':EXPLAIN_FIRST,'alg-sat-reduction':EXPLAIN_FIRST,'sm-microstates':EXPLAIN_FIRST};
/** Names of the steps finished in the page a unit had before. Those records are read, never changed. */
export function oldSteps(id:string,read:(key:string)=>string|null=get):{done:string[];complete:boolean}{
 const none={done:[],complete:false},json=(k:string)=>{try{return JSON.parse(read(k)??'null') as unknown;}catch{return null;}};
 const courses=json(COURSE_PROGRESS_KEY),c=obj(courses)&&obj(courses.courses)?courses.courses[id]:null,seven=(n:number,all:boolean)=>({done:Array.from({length:all?7:n},(_,i)=>`stage-${i+1}`),complete:all});
 // The old course counted stages from 0. At stage n, stages 1 to n are behind the learner.
 if(obj(c)&&count(c.stage,6)&&((c.stage as number)>0||c.completed===true))return seven(c.stage as number,c.completed===true);
 const journey=JOURNEY[id]?json(JOURNEY_KEY):null,j=obj(journey)&&obj(journey.lessons)?journey.lessons[JOURNEY[id]]:null;
 if(obj(j)&&count(j.step,6)&&((j.step as number)>0||j.completed===true))return seven(j.step as number,j.completed===true);
 const lesson=parseProgress(read(LESSON_PROGRESS_KEY))[id];
 if(lesson&&(lesson.step>0||lesson.done)){
  // Where the older lesson had another order, only what is finished without a gap in the new order counts.
  const seen=(OLD_ORDER[id]??LESSON).slice(0,lesson.step),gap=LESSON.findIndex(k=>!seen.includes(k));
  return {done:lesson.done?[...LESSON,'summary']:LESSON.slice(0,gap<0?LESSON.length:gap),complete:lesson.done};
 }
 const runs=json(LAB_RUNS_KEY);
 // An experiment that was started reopens at the experiment itself; its measurements are still stored under their old name.
 if(obj(runs)&&Object.entries(runs).some(([k,r])=>(k===id||k.startsWith(id+':'))&&obj(r)&&Array.isArray(r.actions)&&r.actions.length>0))return {done:['explain'],complete:false};
 return none;
}
/** The record to start from: the new one, else one made from the old page's record, else a fresh one. */
export function openRecord(unit:Pick<Unit,'id'|'steps'>,scope:string):UnitRecord{
 const known=loadUnits(scope)[unit.id],has=(id:string)=>unit.steps.some(s=>s.id===id);
 if(known)return has(known.at)?known:{...known,at:unit.steps[0].id};
 const old=oldSteps(unit.id),fresh=blank(unit.steps[0].id);if(!old.done.length)return fresh;
 // Where a path explains before it lets people try, whoever has not read the explanation starts there.
 const steps=startPath(unit.steps),kinds=unit.steps.map(s=>s.kind),early=kinds.includes('explain')&&kinds.indexOf('explain')<kinds.indexOf('explore')&&!old.done.includes('explain')&&!old.done.some(d=>d.startsWith('stage-'));
 const p=restore(steps,early?old.done.filter(d=>d!=='explore'):old.done);return {...fresh,at:p.steps[p.index].id,visited:p.visited,done:old.complete};
}
/** An inserted easier example is not stored: reopening leads back to the question it was for. */
export function toPath(steps:readonly Step[],r:UnitRecord):PathState{
 const s=startPath(steps),known=(x:string[])=>x.filter(id=>steps.some(k=>k.id===id)),index=Math.max(0,steps.findIndex(k=>k.id===r.at));
 return {...s,index,visited:[...new Set([steps[0].id,...known(r.visited),steps[index].id])],skipped:known(r.skipped).filter(id=>id!==steps[index].id),remedied:known(r.remedied)};
}
export const fromPath=(p:PathState):Pick<UnitRecord,'at'|'visited'|'skipped'|'remedied'>=>{const at=p.steps[p.index],real=(id:string)=>!p.steps.some(s=>s.id===id&&s.remedyFor);return {at:at.remedyFor??at.id,visited:p.visited.filter(real),skipped:p.skipped,remedied:p.remedied};};

export type UnitStatus='new'|'started'|'done';
/** Status of everything, old and new pages together. Reads storage once; use it for a whole list. */
export function statuses(scope:string):(id:string)=>UnitStatus{
 const units=loadUnits(scope),saved=new Map<string,string|null>(),read=(k:string)=>{if(!saved.has(k))saved.set(k,get(k));return saved.get(k)!;};
 return id=>{const u=units[id];if(u?.done)return 'done';if(u&&(u.finished.length||u.visited.length>1))return 'started';const old=oldSteps(id,read);return old.complete?'done':old.done.length?'started':'new';};
}
