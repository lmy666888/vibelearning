import {taxonomy} from '../catalog/taxonomy';
import {DAY} from './calendar';
import {learningTimeConfig,type LearningTimeConfig} from './config';
import type {Segment} from './engine';

/** Per-day rollup maintained in the same transaction as each segment write. */
export interface DayRollup {scope:string;day:string;activeMs:number;bySubject:Record<string,number>;byKind:Record<string,number>;segments:number}
/** `reportedMs` is what the engine measured; `activeMs` is what was credited after the daily cap. */
export interface StoredSegment extends Segment {reportedMs:number}
export type UpsertResult='created'|'updated'|'unchanged'|'rejected';
export interface TimeStore {
 upsert(segment:Segment):Promise<UpsertResult>;
 days(scope:string):Promise<DayRollup[]>;
 recent(scope:string,limit:number):Promise<Segment[]>;
 all(scope:string):Promise<Segment[]>;
 /** Deletes the scope's data and rejects any later write of a segment that started before `at` (stale tabs, journals). */
 clear(scope:string,at:number):Promise<void>;
 readonly durable:boolean;
}

const SCOPE=/^(anonymous|account:[0-9a-f-]{36}\/[0-9a-f-]{36}:\d{1,15})$/,ID=/^[A-Za-z0-9_-]{6,64}$/,ACTIVITY=/^[a-z0-9:-]{1,100}$/;
const subjects=new Set(taxonomy.subjects.map(s=>s.id)),kinds=new Set<string>(taxonomy.kinds);
const int=(v:unknown,min=0)=>Number.isSafeInteger(v)&&(v as number)>=min;
/** Untrusted input (storage, journal, future server echoes) → bounded segment or null. */
export function validSegment(v:unknown,now:number,cfg:LearningTimeConfig=learningTimeConfig):Segment|null{
 if(!v||typeof v!=='object'||Array.isArray(v))return null;
 const s=v as Segment;
 if(s.v!==1||typeof s.id!=='string'||!ID.test(s.id)||typeof s.scope!=='string'||!SCOPE.test(s.scope)||typeof s.day!=='string'||!DAY.test(s.day)||typeof s.tz!=='string'||s.tz.length>64||!s.tz)return null;
 if(!(s.activityId===null||typeof s.activityId==='string'&&ACTIVITY.test(s.activityId))||!subjects.has(s.subjectId)||!kinds.has(s.kind))return null;
 if(!int(s.startedAt)||!int(s.endedAt)||!int(s.activeMs)||s.endedAt<s.startedAt||s.endedAt>now+cfg.futureToleranceMs)return null;
 if(s.activeMs>cfg.segmentMaxMs||s.activeMs>s.endedAt-s.startedAt+cfg.clockToleranceMs)return null;
 return {v:1,id:s.id,scope:s.scope,day:s.day,tz:s.tz,activityId:s.activityId,subjectId:s.subjectId,kind:s.kind,startedAt:s.startedAt,endedAt:s.endedAt,activeMs:s.activeMs};
}
const identity=(s:Segment)=>[s.scope,s.day,s.activityId,s.subjectId,s.kind,s.startedAt,s.tz].join('|');
const emptyDay=(scope:string,day:string):DayRollup=>({scope,day,activeMs:0,bySubject:{},byKind:{},segments:0});

/** Pure transition shared by every store: idempotent by id, monotonic, daily cap applied atomically. */
export function applyUpsert(old:StoredSegment|undefined,next:Segment,day:DayRollup|undefined,clearedAt=0,cfg:LearningTimeConfig=learningTimeConfig):{result:UpsertResult;segment?:StoredSegment;day?:DayRollup}{
 if(next.startedAt<clearedAt||old&&identity(old)!==identity(next))return {result:'rejected'};
 const reported=old?.reportedMs??0;
 if(old&&next.activeMs<=reported)return {result:'unchanged'};
 const rollup=day?structuredClone(day):emptyDay(next.scope,next.day);
 const delta=next.activeMs-reported,credit=Math.max(0,Math.min(delta,cfg.dailyCapMs-rollup.activeMs));
 const segment:StoredSegment={...next,activeMs:(old?.activeMs??0)+credit,reportedMs:next.activeMs};
 rollup.activeMs+=credit;rollup.bySubject[next.subjectId]=(rollup.bySubject[next.subjectId]??0)+credit;rollup.byKind[next.kind]=(rollup.byKind[next.kind]??0)+credit;if(!old)rollup.segments++;
 return {result:old?'updated':'created',segment,day:rollup};
}
const strip=({reportedMs:_,...s}:StoredSegment):Segment=>s;

export function createMemoryStore(now:()=>number=Date.now,cfg:LearningTimeConfig=learningTimeConfig):TimeStore{
 const segments=new Map<string,StoredSegment>(),days=new Map<string,DayRollup>(),cleared=new Map<string,number>();
 const key=(scope:string,day:string)=>scope+'\u0000'+day;
 return {durable:false,
  async upsert(raw){const s=validSegment(raw,now(),cfg);if(!s)return 'rejected';const r=applyUpsert(segments.get(s.id),s,days.get(key(s.scope,s.day)),cleared.get(s.scope)??0,cfg);if(r.segment){segments.set(s.id,r.segment);days.set(key(s.scope,s.day),r.day!);}return r.result;},
  async days(scope){return [...days.values()].filter(d=>d.scope===scope).map(d=>structuredClone(d)).sort((a,b)=>a.day.localeCompare(b.day));},
  async recent(scope,limit){return [...segments.values()].filter(s=>s.scope===scope).sort((a,b)=>b.endedAt-a.endedAt).slice(0,limit).map(strip);},
  async all(scope){return [...segments.values()].filter(s=>s.scope===scope).sort((a,b)=>a.startedAt-b.startedAt).map(strip);},
  async clear(scope,at){for(const [k,s] of segments)if(s.scope===scope)segments.delete(k);for(const [k,d] of days)if(d.scope===scope)days.delete(k);cleared.set(scope,Math.max(at,cleared.get(scope)??0));},
 };
}

const DB='vibelearning-learning-time',VERSION=1;
const done=<T>(r:IDBRequest<T>)=>new Promise<T>((ok,fail)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error);});
const finished=(tx:IDBTransaction)=>new Promise<void>((ok,fail)=>{tx.oncomplete=()=>ok();tx.onerror=tx.onabort=()=>fail(tx.error??Error('transaction_aborted'));});
function open(factory:IDBFactory){
 const request=factory.open(DB,VERSION);
 request.onupgradeneeded=()=>{const db=request.result;
  const seg=db.createObjectStore('segments',{keyPath:'id'});seg.createIndex('scope_ended',['scope','endedAt']);
  db.createObjectStore('days',{keyPath:['scope','day']});db.createObjectStore('meta',{keyPath:'scope'});};
 return done(request);
}
/**
 * IndexedDB store. Read-modify-write runs inside one readwrite transaction over both stores, which
 * the browser serializes across tabs — unlike localStorage — so concurrent tabs cannot lose updates
 * or exceed the daily cap.
 */
export async function createIndexedDbStore(factory:IDBFactory=indexedDB,now:()=>number=Date.now,cfg:LearningTimeConfig=learningTimeConfig):Promise<TimeStore>{
 const db=await open(factory);
 const scopeRange=(scope:string)=>IDBKeyRange.bound([scope,-Infinity],[scope,Infinity]);
 return {durable:true,
  async upsert(raw){
   const s=validSegment(raw,now(),cfg);if(!s)return 'rejected';
   const tx=db.transaction(['segments','days','meta'],'readwrite'),segs=tx.objectStore('segments'),days=tx.objectStore('days');
   const [old,day,meta]=await Promise.all([done<StoredSegment|undefined>(segs.get(s.id)),done<DayRollup|undefined>(days.get([s.scope,s.day])),done<{clearedAt:number}|undefined>(tx.objectStore('meta').get(s.scope))]);
   const r=applyUpsert(old,s,day,meta?.clearedAt??0,cfg);if(r.segment){segs.put(r.segment);days.put(r.day!);}
   await finished(tx);return r.result;
  },
  async days(scope){const rows=await done<DayRollup[]>(db.transaction('days').objectStore('days').getAll(IDBKeyRange.bound([scope,''],[scope,'￿'])));return rows.sort((a,b)=>a.day.localeCompare(b.day));},
  async recent(scope,limit){
   const out:Segment[]=[],index=db.transaction('segments').objectStore('segments').index('scope_ended');
   await new Promise<void>((ok,fail)=>{const c=index.openCursor(scopeRange(scope),'prev');c.onerror=()=>fail(c.error);c.onsuccess=()=>{const cur=c.result;if(!cur||out.length>=limit){ok();return;}out.push(strip(cur.value as StoredSegment));cur.continue();};});
   return out;
  },
  async all(scope){const rows=await done<StoredSegment[]>(db.transaction('segments').objectStore('segments').index('scope_ended').getAll(scopeRange(scope)));return rows.map(strip);},
  async clear(scope,at){
   const tx=db.transaction(['segments','days','meta'],'readwrite'),index=tx.objectStore('segments').index('scope_ended'),meta=tx.objectStore('meta');
   const old=await done<{clearedAt:number}|undefined>(meta.get(scope));meta.put({scope,clearedAt:Math.max(at,old?.clearedAt??0)});
   await new Promise<void>((ok,fail)=>{const c=index.openKeyCursor(scopeRange(scope));c.onerror=()=>fail(c.error);c.onsuccess=()=>{const cur=c.result;if(!cur){ok();return;}tx.objectStore('segments').delete(cur.primaryKey);cur.continue();};});
   tx.objectStore('days').delete(IDBKeyRange.bound([scope,''],[scope,'￿']));
   await finished(tx);
  },
 };
}
