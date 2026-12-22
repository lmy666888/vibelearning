export const LESSON_PROGRESS_KEY='vibelearning.lesson-progress.v1';
export interface AnswerRecord {choice:string;attempts:number;firstTryCorrect:boolean;correct:boolean}
export interface LessonProgress {step:number;done:boolean;answers:Record<string,AnswerRecord>}
const ID=/^[a-z0-9-]{1,80}$/;

/** Untrusted storage → bounded progress map. Invalid entries are dropped one by one. */
export function parseProgress(raw:string|null):Record<string,LessonProgress>{
 let v:unknown;try{v=raw?JSON.parse(raw):null;}catch{return {};}
 const lessons=(v as {v?:unknown;lessons?:unknown})?.v===1?(v as {lessons:unknown}).lessons:null;
 if(!lessons||typeof lessons!=='object'||Array.isArray(lessons))return {};
 const out:Record<string,LessonProgress>={};
 for(const [id,p] of Object.entries(lessons).slice(0,100)){
  if(!ID.test(id)||!p||typeof p!=='object')continue;const x=p as Partial<LessonProgress>;
  if(!Number.isSafeInteger(x.step)||x.step!<0||x.step!>50||typeof x.done!=='boolean')continue;
  const answers:Record<string,AnswerRecord>={};
  for(const [sid,a] of Object.entries(x.answers??{}).slice(0,50)){const r=a as AnswerRecord;if(ID.test(sid)&&typeof r?.choice==='string'&&r.choice.length<=40&&Number.isSafeInteger(r.attempts)&&r.attempts>0&&r.attempts<1000&&typeof r.firstTryCorrect==='boolean'&&typeof r.correct==='boolean')answers[sid]={choice:r.choice,attempts:r.attempts,firstTryCorrect:r.firstTryCorrect,correct:r.correct};}
  out[id]={step:x.step!,done:x.done,answers};
 }
 return out;
}
export function loadProgress(id:string):LessonProgress{try{return parseProgress(localStorage.getItem(LESSON_PROGRESS_KEY))[id]??{step:0,done:false,answers:{}};}catch{return {step:0,done:false,answers:{}};}}
export function saveProgress(id:string,p:LessonProgress){try{const all=parseProgress(localStorage.getItem(LESSON_PROGRESS_KEY));all[id]=p;localStorage.setItem(LESSON_PROGRESS_KEY,JSON.stringify({v:1,lessons:all}));}catch{/* memory only */}}
/** Next state after choosing an answer. Retrying is free: only the first try is remembered as such. */
export function answer(prev:AnswerRecord|undefined,choice:string,correctId:string):AnswerRecord{
 const correct=choice===correctId;
 return prev?{choice,attempts:prev.attempts+1,firstTryCorrect:prev.firstTryCorrect,correct:prev.correct||correct}:{choice,attempts:1,firstTryCorrect:correct,correct};
}
