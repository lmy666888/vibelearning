import {describe,expect,it} from 'vitest';
import {createCalendar,addDays,weekStart,weekday,daysBetween} from './calendar';
import {createTimeEngine,type LearningContext,type Segment} from './engine';
import {createLeaderElection,type ChannelLike} from './leader';
import {learningTimeConfig,type LearningTimeConfig} from './config';

const shanghai=createCalendar('Asia/Shanghai'),newYork=createCalendar('America/New_York');
const T=(iso:string)=>Date.parse(iso),S=1000,M=60_000;
const bst:LearningContext={activityId:'bst',subjectId:'cs',kind:'interactive'};
const kepler:LearningContext={activityId:'kepler-orbital-mechanics',subjectId:'physics',kind:'experiment'};

function setup(config:Partial<LearningTimeConfig>={},calendar=shanghai){
 const out:{seg:Segment;final:boolean}[]=[];let n=0;
 const engine=createTimeEngine({calendar,scope:'anonymous',newId:()=>`seg-${++n}`,emit:(seg,final)=>out.push({seg,final}),config:{...learningTimeConfig,...config}});
 const finals=()=>out.filter(x=>x.final).map(x=>x.seg);
 const total=()=>finals().reduce((s,x)=>s+x.activeMs,0);
 return {engine,out,finals,total};
}
/** Opens a learning page in a visible, focused tab at t (navigation counts as an activation). */
function start(engine:ReturnType<typeof setup>['engine'],t:number,ctx=bst){engine.setContext(ctx,t);engine.setVisible(true,t);engine.setFocused(true,t);}
const every=(from:number,to:number,step:number,f:(t:number)=>void)=>{for(let t=from;t<=to;t+=step)f(t);};

describe('calendar',()=>{
 it('assigns civil days in the learner time zone',()=>{
  const t=T('2026-12-15T23:59:30+08:00');
  expect(shanghai.dayOf(t)).toBe('2026-12-15');expect(newYork.dayOf(t)).toBe('2026-12-15');
  expect(shanghai.dayOf(t+31*S)).toBe('2026-12-16');expect(newYork.dayOf(t+31*S)).toBe('2026-12-15');
 });
 it('finds the next local midnight across DST changes (23 h and 25 h days)',()=>{
  const spring=T('2027-03-14T00:00:00-05:00'),fall=T('2026-11-01T00:00:00-04:00');
  expect(newYork.nextDayStart(spring)-spring).toBe(23*3_600_000);
  expect(newYork.nextDayStart(fall)-fall).toBe(25*3_600_000);
  expect(shanghai.nextDayStart(T('2026-12-15T09:00:00+08:00'))).toBe(T('2026-12-16T00:00:00+08:00'));
 });
 it('does civil-date arithmetic with Monday weeks',()=>{
  expect(addDays('2026-12-31',1)).toBe('2027-01-01');expect(addDays('2028-03-01',-1)).toBe('2028-02-29');
  expect(weekday('2026-12-14')).toBe(0);expect(weekStart('2026-12-20')).toBe('2026-12-14');expect(daysBetween('2026-12-14','2026-12-21')).toBe(7);
 });
});

describe('effective learning time engine (fake clock)',()=>{
 const t0=T('2026-12-15T09:00:00+08:00');
 it('counts continuous interaction exactly',()=>{
  const {engine,total}=setup();start(engine,t0);every(t0,t0+120*S,10*S,t=>engine.interaction(t));engine.flush(t0+120*S);
  expect(total()).toBe(120*S);
 });
 it('pauses 60 s after the last interaction (idle threshold from config)',()=>{
  const a=setup();start(a.engine,t0);a.engine.flush(t0+5*M);expect(a.total()).toBe(60*S);
  const b=setup({idleMs:30*S});start(b.engine,t0);b.engine.flush(t0+5*M);expect(b.total()).toBe(30*S);
 });
 it('resumes on the next interaction and starts a new sitting after a long gap',()=>{
  const a=setup();start(a.engine,t0);a.engine.interaction(t0+200*S);a.engine.flush(t0+230*S);
  expect(a.finals()).toHaveLength(1);expect(a.total()).toBe(90*S);
  const b=setup();start(b.engine,t0);b.engine.interaction(t0+10*M);b.engine.flush(t0+10*M+30*S);
  expect(b.finals().map(s=>s.activeMs)).toEqual([60*S,30*S]);
 });
 it('stops in a background tab; bringing it back counts as an activation',()=>{
  const {engine,finals,total}=setup();start(engine,t0);
  engine.setVisible(false,t0+10*S);engine.interaction(t0+50*S);engine.setVisible(true,t0+100*S);engine.flush(t0+130*S);
  expect(finals().map(s=>s.activeMs)).toEqual([10*S,30*S]);expect(total()).toBe(40*S);
 });
 it('does not count an unfocused window even when input arrives',()=>{
  const {engine,total}=setup();start(engine,t0);engine.setFocused(false,t0+20*S);engine.interaction(t0+30*S);engine.flush(t0+90*S);
  expect(total()).toBe(20*S);
 });
 it('never counts non-learning pages and attributes time to the active context',()=>{
  const {engine,finals}=setup();start(engine,t0);every(t0,t0+30*S,10*S,t=>engine.interaction(t));
  engine.setContext(kepler,t0+30*S);every(t0+40*S,t0+50*S,10*S,t=>engine.interaction(t));
  engine.setContext(null,t0+50*S);engine.interaction(t0+60*S);engine.flush(t0+3*M);
  expect(finals().map(s=>[s.activityId,s.subjectId,s.kind,s.activeMs])).toEqual([['bst','cs','interactive',30*S],['kepler-orbital-mechanics','physics','experiment',20*S]]);
 });
 it('splits at local midnight in the learner time zone',()=>{
  const start2359=T('2026-12-15T23:59:30+08:00');
  const sh=setup();start(sh.engine,start2359);every(start2359,start2359+60*S,10*S,t=>sh.engine.interaction(t));sh.engine.flush(start2359+60*S);
  expect(sh.finals().map(s=>[s.day,s.activeMs,s.tz])).toEqual([['2026-12-15',30*S,'Asia/Shanghai'],['2026-12-16',30*S,'Asia/Shanghai']]);
  const ny=setup({},newYork);start(ny.engine,start2359);every(start2359,start2359+60*S,10*S,t=>ny.engine.interaction(t));ny.engine.flush(start2359+60*S);
  expect(ny.finals().map(s=>[s.day,s.activeMs])).toEqual([['2026-12-15',60*S]]);
 });
 it('rotates segments at the segment cap and enforces the per-day cap',()=>{
  const a=setup();start(a.engine,t0);every(t0,t0+70*M,30*S,t=>a.engine.interaction(t));a.engine.flush(t0+70*M);
  expect(a.finals().map(s=>s.activeMs)).toEqual([30*M,30*M,10*M]);
  expect(new Set(a.finals().map(s=>s.id)).size).toBe(3);
  const b=setup({dailyCapMs:5*M});start(b.engine,t0);every(t0,t0+10*M,30*S,t=>b.engine.interaction(t));b.engine.flush(t0+10*M);
  expect(b.total()).toBe(5*M);
 });
 it('discards the pending interval when the wall clock rolls back',()=>{
  const {engine,out,finals}=setup();start(engine,t0);every(t0,t0+30*S,10*S,t=>engine.interaction(t));engine.tick(t0+30*S);
  engine.interaction(t0-10*M); // clock jumped back ten minutes
  every(t0-10*M+10*S,t0-10*M+30*S,10*S,t=>engine.interaction(t));engine.flush(t0-10*M+30*S);
  expect(finals().map(s=>s.activeMs)).toEqual([30*S,30*S]);
  expect(out.every(x=>x.seg.activeMs<=x.seg.endedAt-x.seg.startedAt)).toBe(true);
 });
 it('emits growing heartbeat snapshots under one id and a single final record',()=>{
  const {engine,out}=setup();start(engine,t0);
  every(t0,t0+45*S,5*S,t=>{engine.interaction(t);if(t===t0+15*S||t===t0+30*S){engine.tick(t);engine.tick(t);}});
  engine.flush(t0+45*S);
  expect(out.map(x=>[x.seg.id,x.seg.activeMs,x.final])).toEqual([['seg-1',15*S,false],['seg-1',30*S,false],['seg-1',45*S,true]]);
 });
 it('reports a transparent state for the UI',()=>{
  const {engine}=setup();expect(engine.state(t0)).toBe('no-context');start(engine,t0);expect(engine.state(t0+5*S)).toBe('counting');
  expect(engine.state(t0+61*S)).toBe('idle');engine.setLeader(false,t0+62*S);expect(engine.state(t0+62*S)).toBe('follower');
 });
});

/** In-memory BroadcastChannel stand-in; `deliver()` releases queued messages like the event loop would. */
function bus(){
 const members=new Set<ChannelLike>(),queue:(()=>void)[]=[];
 const factory=()=>{const c:ChannelLike={onmessage:null,postMessage(m){for(const o of members)if(o!==c)queue.push(()=>o.onmessage?.({data:structuredClone(m)}));},close(){members.delete(c);}};members.add(c);return c;};
 return {factory,deliver(){while(queue.length)queue.shift()!();}};
}
describe('multi-tab leader election',()=>{
 const t0=T('2026-12-15T09:00:00+08:00');
 it('two visible, focused tabs never double count',()=>{
  const b=bus();let now=t0;
  const tab=(id:string)=>{const s=setup();let ref!:ReturnType<typeof createLeaderElection>;
   ref=createLeaderElection(id,leader=>s.engine.setLeader(leader,now),b.factory);
   return {...s,act(t:number){now=t;s.engine.interaction(t);ref.claim(t);b.deliver();}};};
  const A=tab('tab-a'),B=tab('tab-b');
  // Playwright-style: every page reports visible + focused, so only the election separates them.
  start(A.engine,t0);start(B.engine,t0);
  every(t0,t0+30*S,10*S,t=>A.act(t));
  every(t0+30*S+1,t0+60*S,10*S,t=>B.act(t));
  now=t0+60*S;A.engine.flush(now);B.engine.flush(now);
  expect(A.total()).toBe(30*S+1);expect(B.total()).toBe(60*S-(30*S+1)+0);
  expect(A.total()+B.total()).toBe(60*S);
 });
 it('agrees on one leader when claims cross in flight, by time then tab id',()=>{
  const b=bus(),seen:Record<string,boolean>={};
  const a=createLeaderElection('tab-a',v=>{seen.a=v;},b.factory),c=createLeaderElection('tab-c',v=>{seen.c=v;},b.factory);
  a.claim(t0+5);c.claim(t0+5);b.deliver();
  expect([a.isLeader(),c.isLeader()]).toEqual([false,true]);
  a.claim(t0+2_000);b.deliver();expect([a.isLeader(),c.isLeader()]).toEqual([true,false]);
 });
 it('degrades to focus-only counting without BroadcastChannel',()=>{
  const e=createLeaderElection('solo',()=>{},()=>null);expect(e.degraded()).toBe(true);expect(e.isLeader()).toBe(true);
 });
});
describe('leader election edge cases',()=>{
 const t0=Date.parse('2026-12-15T09:00:00+08:00');
 it('converges when the same instant is claimed by both tabs and recovers after a clock rollback',()=>{
  const b=bus();const a=createLeaderElection('tab-a',()=>{},b.factory),c=createLeaderElection('tab-c',()=>{},b.factory);
  c.claim(t0);b.deliver();a.claim(t0);b.deliver();c.claim(t0);b.deliver(); // repeated same-ms input in both
  expect([a.isLeader(),c.isLeader()]).toEqual([false,true]);
  a.claim(t0-10*60_000);b.deliver(); // whole machine clock went back ten minutes; the user is in tab a
  expect([a.isLeader(),c.isLeader()]).toEqual([true,false]);
 });
});
