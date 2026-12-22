import {createCalendar,type Calendar} from './calendar';
import {learningTimeConfig,type LearningTimeConfig} from './config';
import {contextFromLocation} from './context';
import {createTimeEngine,type EngineState,type Segment} from './engine';
import {browserChannel,createLeaderElection,type ChannelFactory} from './leader';
import {validSegment,type TimeStore} from './store';

export const JOURNAL_PREFIX='vibelearning.learning-time.journal.v1:';
const CHANGES='vibelearning-learning-time-changes-v1';
export interface TrackerStatus {state:EngineState;scope:string;durable:boolean;revision:number}
export interface TrackerDeps {
 win:Window;doc:Document;store:Promise<TimeStore>;
 now?:()=>number;calendar?:Calendar;channel?:ChannelFactory;journal?:Storage|null;config?:LearningTimeConfig;
 scope:()=>string;onScopeChange?:(listener:()=>void)=>()=>void;newId?:()=>string;
}
const INPUT=['pointerdown','keydown','wheel','touchstart','scroll'] as const;

/**
 * Wires the pure engine to the page: input/visibility/focus listeners, a heartbeat, leader
 * election and persistence. Every emitted segment is first written synchronously to a per-tab
 * localStorage journal (survives tab close/crash), then upserted into the store; journals left by
 * closed tabs are replayed on the next start. Upserts are idempotent, so replays never double count.
 */
export function installLearningTime(deps:TrackerDeps){
 const {win,doc}=deps,now=deps.now??Date.now,cfg=deps.config??learningTimeConfig,journal=deps.journal===undefined?safeStorage(win):deps.journal;
 const tabId=(deps.newId??(()=>crypto.randomUUID()))(),journalKey=JOURNAL_PREFIX+tabId,pending=new Map<string,Segment>();
 const listeners=new Set<()=>void>();let revision=0,durable=false,disposed=false;
 const notify=()=>{revision++;for(const l of listeners)l();};
 const changes=(deps.channel??browserChannel)(CHANGES);
 /** Another tab (or this one) deleted a scope's data: forget unsaved time for it. */
 function cleared(scope:string){if(deps.scope()===scope)engine.discard(now());for(const [id,s] of pending)if(s.scope===scope)pending.delete(id);writeJournal();notify();}
 if(changes)changes.onmessage=event=>{const m=event.data as {type?:unknown;scope?:unknown};if(m?.type==='changed')notify();else if(m?.type==='cleared'&&typeof m.scope==='string'&&m.scope.length<=120)cleared(m.scope);};
 const written=()=>{notify();changes?.postMessage({type:'changed'});};
 const writeJournal=()=>{if(!journal)return;try{if(pending.size)journal.setItem(journalKey,JSON.stringify([...pending.values()]));else journal.removeItem(journalKey);}catch{/* full or blocked: the store write still happens */}};
 function persist(segment:Segment){
  pending.set(segment.id,segment);writeJournal();
  void deps.store.then(s=>s.upsert(segment)).then(()=>{const latest=pending.get(segment.id);if(latest&&latest.activeMs<=segment.activeMs){pending.delete(segment.id);writeJournal();}written();}).catch(()=>{/* journal keeps it for the next start */});
 }
 const engine=createTimeEngine({calendar:deps.calendar??createCalendar(),scope:deps.scope(),config:cfg,newId:deps.newId??(()=>crypto.randomUUID()),emit:persist});
 const election=createLeaderElection(tabId,leader=>{engine.setLeader(leader,now());notify();},deps.channel??browserChannel);

 const visible=()=>doc.visibilityState==='visible',focused=()=>doc.hasFocus();
 let lastState:EngineState|null=null;
 const stateChanged=()=>{const s=engine.state(now());if(s!==lastState){lastState=s;notify();}};
 const refresh=()=>{const t=now();engine.setContext(contextFromLocation(win.location.pathname,win.location.search),t);engine.setScope(deps.scope(),t);stateChanged();};
 let lastInput=-Infinity; // scroll/wheel fire per frame; the ledger needs no finer resolution than this
 const activity=()=>{const t=now();if(t>=lastInput&&t-lastInput<250)return;lastInput=t;refresh();engine.interaction(t);if(visible()&&focused())election.claim(t);stateChanged();};
 let lastMove=0;const move=()=>{const t=now();if(t-lastMove>=1_000){lastMove=t;activity();}};
 const onVisibility=()=>{const t=now();engine.setVisible(visible(),t);if(visible()&&focused())election.claim(t);else writeSnapshot();stateChanged();};
 const onFocus=()=>{const t=now();engine.setFocused(true,t);if(visible())election.claim(t);stateChanged();};
 const onBlur=()=>{engine.setFocused(false,now());writeSnapshot();stateChanged();};
 const onHide=()=>{engine.flush(now());stateChanged();};
 const onShow=()=>{const t=now();engine.setVisible(visible(),t);engine.setFocused(focused(),t);refresh();if(visible()&&focused())election.claim(t);};
 /** Journal the open segment without closing it (blur/hidden may be followed by a crash). */
 function writeSnapshot(){const s=engine.snapshot();if(s){pending.set(s.id,s);writeJournal();void deps.store.then(st=>st.upsert(s)).then(written,()=>{});}}

 for(const type of INPUT)win.addEventListener(type,activity,{capture:true,passive:true});
 win.addEventListener('pointermove',move,{capture:true,passive:true});
 win.addEventListener('click',refresh); // bubble phase: after in-page navigation handlers changed the URL
 win.addEventListener('popstate',refresh);win.addEventListener('focus',onFocus);win.addEventListener('blur',onBlur);
 win.addEventListener('pagehide',onHide);win.addEventListener('pageshow',onShow);doc.addEventListener('visibilitychange',onVisibility);
 const heartbeat=win.setInterval(()=>{engine.tick(now());stateChanged();},cfg.heartbeatMs);
 const unsubscribeScope=deps.onScopeChange?.(refresh);

 // Start: a page opened in front counts as an activation; then recover journals from closed tabs.
 {const t=now();refresh();engine.setVisible(visible(),t);engine.setFocused(focused(),t);if(visible()&&focused())election.claim(t);stateChanged();}
 void deps.store.then(async store=>{durable=store.durable;if(journal&&await replayJournals(journal,store,journalKey,now,cfg))written();else notify();}).catch(()=>{});

 return {
  /** Re-read route/scope (router navigations do not fire DOM events). */
  refresh,
  /** Deletes a scope's stored time here and in every open tab. */
  async clear(scope:string){const store=await deps.store;await store.clear(scope,now());cleared(scope);changes?.postMessage({type:'cleared',scope});},
  status:():TrackerStatus=>({state:engine.state(now()),scope:deps.scope(),durable,revision}),
  subscribe(listener:()=>void){listeners.add(listener);return()=>{listeners.delete(listener);};},
  dispose(){if(disposed)return;disposed=true;engine.flush(now());win.clearInterval(heartbeat);election.close();if(changes){changes.onmessage=null;changes.close();}unsubscribeScope?.();
   for(const type of INPUT)win.removeEventListener(type,activity,{capture:true});
   win.removeEventListener('pointermove',move,{capture:true});win.removeEventListener('click',refresh);win.removeEventListener('popstate',refresh);
   win.removeEventListener('focus',onFocus);win.removeEventListener('blur',onBlur);win.removeEventListener('pagehide',onHide);win.removeEventListener('pageshow',onShow);
   doc.removeEventListener('visibilitychange',onVisibility);listeners.clear();},
 };
}
export type LearningTimeTracker=ReturnType<typeof installLearningTime>;

function safeStorage(win:Window){try{return win.localStorage;}catch{return null;}}
/** Replays journals from other (closed or crashed) tabs. Idempotent: a live tab's backup is harmless. */
export async function replayJournals(storage:Storage,store:TimeStore,ownKey:string,now:()=>number,cfg:LearningTimeConfig){
 const keys:string[]=[];for(let i=0;i<storage.length;i++){const k=storage.key(i);if(k&&k.startsWith(JOURNAL_PREFIX)&&k!==ownKey)keys.push(k);}
 let replayed=0;
 for(const key of keys){
  let rows:unknown;try{const raw=storage.getItem(key);if(!raw||raw.length>65_536)throw Error();rows=JSON.parse(raw);}catch{storage.removeItem(key);continue;}
  const segments=Array.isArray(rows)?rows.slice(0,50).map(r=>validSegment(r,now(),cfg)).filter((s):s is Segment=>!!s):[];
  try{for(const s of segments)if(await store.upsert(s)!=='unchanged')replayed++;storage.removeItem(key);}catch{/* keep for a later start */}
 }
 return replayed;
}
