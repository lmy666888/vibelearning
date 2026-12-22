import {addDays,daysBetween,weekStart} from './calendar';
import {learningTimeConfig,type LearningTimeConfig} from './config';
import type {DayRollup} from './store';

export type StreakState='none'|'active'|'pending-today'|'broken';
export interface Streak {current:number;longest:number;state:StreakState;lastDay:string|null;previous:number}
export interface HeatCell {day:string;ms:number;level:0|1|2|3|4;future:boolean}
export interface Summary {
 today:string;todayMs:number;weekMs:number;totalMs:number;activeDays:number;bestDay:{day:string;ms:number}|null;
 streak:Streak;goalMs:number;goalRatio:number;heatmap:HeatCell[][];weekBySubject:[string,number][];allBySubject:[string,number][];
}
const MIN=60_000;
/** Minutes → intensity level (0 none, 1 <15, 2 <30, 3 <60, 4 ≥60). */
export const levelOf=(ms:number):HeatCell['level']=>ms<=0?0:ms<15*MIN?1:ms<30*MIN?2:ms<60*MIN?3:4;

/** Days count toward a streak at `streakMinMs`; a missed day ends it — gently (`broken`), never with a penalty. */
export function streakOf(days:Map<string,number>,today:string,minMs:number):Streak{
 const ok=(d:string)=>(days.get(d)??0)>=minMs,qualified=[...days.keys()].filter(ok).sort();
 let longest=0,run=0,prev:string|null=null;
 for(const d of qualified){run=prev&&daysBetween(prev,d)===1?run+1:1;longest=Math.max(longest,run);prev=d;}
 const lastDay=qualified.at(-1)??null;
 const runEnding=(end:string)=>{let n=0;for(let d=end;ok(d);d=addDays(d,-1))n++;return n;};
 if(!lastDay)return {current:0,longest:0,state:'none',lastDay:null,previous:0};
 if(ok(today))return {current:runEnding(today),longest,state:'active',lastDay,previous:0};
 const yesterday=addDays(today,-1);
 if(ok(yesterday))return {current:runEnding(yesterday),longest,state:'pending-today',lastDay,previous:0};
 return {current:0,longest,state:'broken',lastDay,previous:runEnding(lastDay)};
}

/** GitHub-style grid: columns are Monday-first weeks, the last column is the current week. */
export function heatmapOf(days:Map<string,number>,today:string,weeks=53):HeatCell[][]{
 const first=addDays(weekStart(today),-7*(weeks-1));
 return Array.from({length:weeks},(_,w)=>Array.from({length:7},(_,d)=>{const day=addDays(first,w*7+d),ms=days.get(day)??0,future=day>today;return {day,ms:future?0:ms,level:future?0:levelOf(ms),future};}));
}

export function summarize(rollups:readonly DayRollup[],today:string,goalMinutes:number,cfg:LearningTimeConfig=learningTimeConfig):Summary{
 const days=new Map<string,number>(),subjectsWeek=new Map<string,number>(),subjectsAll=new Map<string,number>(),monday=weekStart(today);
 for(const r of rollups){
  if(r.day>today)continue; // never trust future-dated rows
  const capped=Math.min(Math.max(0,r.activeMs),cfg.dailyCapMs),scale=r.activeMs>0?capped/r.activeMs:0;
  days.set(r.day,(days.get(r.day)??0)+capped);
  for(const [s,ms] of Object.entries(r.bySubject)){const v=Math.max(0,ms)*scale;subjectsAll.set(s,(subjectsAll.get(s)??0)+v);if(r.day>=monday)subjectsWeek.set(s,(subjectsWeek.get(s)??0)+v);}
 }
 let totalMs=0,weekMs=0,best:Summary['bestDay']=null;
 for(const [day,ms] of days){totalMs+=ms;if(day>=monday)weekMs+=ms;if(ms>0&&(!best||ms>best.ms))best={day,ms};}
 const todayMs=days.get(today)??0,goalMs=Math.max(1,goalMinutes)*MIN;
 const sorted=(m:Map<string,number>)=>[...m].filter(([,v])=>v>0).map(([k,v])=>[k,Math.round(v)] as [string,number]).sort((a,b)=>b[1]-a[1]);
 return {today,todayMs,weekMs,totalMs,activeDays:[...days.values()].filter(v=>v>0).length,bestDay:best,streak:streakOf(days,today,cfg.streakMinMs),
  goalMs,goalRatio:Math.min(1,todayMs/goalMs),heatmap:heatmapOf(days,today),weekBySubject:sorted(subjectsWeek),allBySubject:sorted(subjectsAll)};
}

/** "<1 min", "23 min", "1 h 05 min" — and the Chinese equivalents. */
export function formatDuration(ms:number,lang:'en'|'zh-CN'){
 const m=Math.floor(ms/MIN),h=Math.floor(m/60),r=m%60;
 if(lang==='zh-CN')return m<1?'不到 1 分钟':h?`${h} 小时${r?` ${r} 分钟`:''}`:`${m} 分钟`;
 return m<1?'<1 min':h?`${h} h${r?` ${String(r).padStart(2,'0')} min`:''}`:`${m} min`;
}
