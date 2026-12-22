import type {Kind} from '../catalog/taxonomy';
import type {Calendar} from './calendar';
import {learningTimeConfig,type LearningTimeConfig} from './config';

/** What the learner is studying. `null` context (catalog, settings, dashboards) never counts. */
export interface LearningContext {activityId:string|null;subjectId:string;kind:Kind}
/** Bounded, structured record. No free text, URLs, pointer paths or answers. */
export interface Segment {v:1;id:string;scope:string;day:string;tz:string;activityId:string|null;subjectId:string;kind:Kind;startedAt:number;endedAt:number;activeMs:number}
export type EngineState='counting'|'idle'|'hidden'|'unfocused'|'follower'|'no-context';

export interface EngineOptions {
 calendar:Calendar;scope:string;newId:()=>string;
 /** Called with a copy of the open segment on heartbeats (final=false) and when it closes (final=true). */
 emit:(segment:Segment,final:boolean)=>void;
 config?:LearningTimeConfig;
}
const same=(a:LearningContext|null,b:LearningContext|null)=>a===b||!!a&&!!b&&a.activityId===b.activityId&&a.subjectId===b.subjectId&&a.kind===b.kind;

/**
 * Exact effective-time ledger. Time τ counts iff the tab is visible, focused, the elected
 * leader, on a learning page, and τ is within `idleMs` of the last interaction. Every input is
 * stamped by the caller's clock, so tests drive it deterministically.
 */
export function createTimeEngine(options:EngineOptions){
 const cfg=options.config??learningTimeConfig,cal=options.calendar;
 let cursor:number|null=null,lastInteraction=-Infinity,visible=false,focused=false,leader=true;
 let context:LearningContext|null=null,scope=options.scope,open:Segment|null=null,dirty=false;
 const credited=new Map<string,number>();

 const counting=()=>visible&&focused&&leader&&context!==null;
 function close(){if(open&&open.activeMs>0)options.emit({...open},true);open=null;dirty=false;}
 function ensureOpen(day:string,at:number){
  if(open&&(open.day!==day||at-open.endedAt>cfg.segmentGapMs||open.activeMs>=cfg.segmentMaxMs))close();
  if(!open)open={v:1,id:options.newId(),scope,day,tz:cal.timeZone,activityId:context!.activityId,subjectId:context!.subjectId,kind:context!.kind,startedAt:at,endedAt:at,activeMs:0};
  return open;
 }
 function credit(from:number,to:number){
  let a=from;
  while(a<to){
   const day=cal.dayOf(a),pieceEnd=Math.min(to,cal.nextDayStart(a)),seg=ensureOpen(day,a);
   const room=cfg.segmentMaxMs-seg.activeMs,dayRoom=cfg.dailyCapMs-(credited.get(day)??0);
   const take=Math.min(pieceEnd-a,room,dayRoom);
   if(take>0){seg.activeMs+=take;seg.endedAt=a+take;credited.set(day,(credited.get(day)??0)+take);dirty=true;}
   if(take===room&&room<pieceEnd-a){close();a+=take;continue;} // segment full: rotate and keep crediting
   a=pieceEnd; // day finished, or daily cap reached: the remainder is dropped
  }
  if(credited.size>3)for(const d of [...credited.keys()].sort().slice(0,credited.size-3))credited.delete(d);
 }
 /** Accounts [cursor, t) under the state *before* the event at t. */
 function advance(t:number){
  if(!Number.isFinite(t))return;
  if(cursor===null){cursor=t;return;}
  if(t<cursor-cfg.clockToleranceMs){close();cursor=t;lastInteraction=-Infinity;return;} // clock rolled back: discard
  if(t<=cursor)return;
  if(counting()){const end=Math.min(t,lastInteraction+cfg.idleMs);if(end>cursor)credit(cursor,end);}
  cursor=t;
 }
 function activate(t:number,wasActive:boolean){if(!wasActive&&visible&&focused)lastInteraction=t;}

 return {
  /** Pointer, keyboard, wheel/scroll or touch input. */
  interaction(t:number){advance(t);if(visible&&focused)lastInteraction=t;},
  setVisible(value:boolean,t:number){advance(t);const was=visible&&focused;visible=value;activate(t,was);if(!value)close();},
  setFocused(value:boolean,t:number){advance(t);const was=visible&&focused;focused=value;activate(t,was);},
  setLeader(value:boolean,t:number){advance(t);if(leader&&!value)close();leader=value;},
  setContext(next:LearningContext|null,t:number){advance(t);if(!same(next,context)){close();context=next?{...next}:null;}},
  setScope(next:string,t:number){advance(t);if(next!==scope){close();scope=next;}},
  /** Heartbeat: account up to t and emit the open segment if it grew. */
  tick(t:number){advance(t);if(open&&dirty){options.emit({...open},false);dirty=false;}},
  /** Page is going away: account up to t and close the open segment. */
  flush(t:number){advance(t);close();},
  /** The learner deleted this scope's data: drop the open segment unsaved and restart the per-day tally. */
  discard(t:number){advance(t);open=null;dirty=false;credited.clear();},
  /** Current open segment (for crash journaling) without changing state. */
  snapshot():Segment|null{return open&&open.activeMs>0?{...open}:null;},
  state(t:number):EngineState{
   if(!context)return 'no-context';if(!visible)return 'hidden';if(!focused)return 'unfocused';if(!leader)return 'follower';
   return t-lastInteraction<=cfg.idleMs?'counting':'idle';
  },
  /** Active time credited (by this engine) for `day`, including the open segment. */
  creditedOn(day:string){return credited.get(day)??0;},
 };
}
export type TimeEngine=ReturnType<typeof createTimeEngine>;
