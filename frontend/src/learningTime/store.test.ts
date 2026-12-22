import 'fake-indexeddb/auto';
import {IDBFactory} from 'fake-indexeddb';
import {describe,expect,it} from 'vitest';
import {createIndexedDbStore,createMemoryStore,validSegment,type TimeStore} from './store';
import type {Segment} from './engine';
import {learningTimeConfig,type LearningTimeConfig} from './config';

const NOW=Date.parse('2026-12-15T12:00:00+08:00'),S=1000,M=60_000;
const seg=(over:Partial<Segment>={}):Segment=>({v:1,id:'tab-a-1',scope:'anonymous',day:'2026-12-15',tz:'Asia/Shanghai',activityId:'bst',subjectId:'cs',kind:'interactive',startedAt:NOW-20*M,endedAt:NOW-10*M,activeMs:5*M,...over});
const stores:[string,(cfg?:LearningTimeConfig)=>Promise<TimeStore>][]=[
 ['memory',async cfg=>createMemoryStore(()=>NOW,cfg)],
 ['indexeddb',async cfg=>createIndexedDbStore(new IDBFactory(),()=>NOW,cfg)],
];

describe.each(stores)('%s time store contract',(_,make)=>{
 it('is idempotent by id and monotonic (heartbeat re-sends never double count)',async()=>{
  const s=await make();
  expect(await s.upsert(seg({activeMs:1*M}))).toBe('created');
  expect(await s.upsert(seg({activeMs:3*M}))).toBe('updated');
  expect(await s.upsert(seg({activeMs:3*M}))).toBe('unchanged');
  expect(await s.upsert(seg({activeMs:2*M}))).toBe('unchanged'); // stale, slower writer
  const [day]=await s.days('anonymous');
  expect(day).toMatchObject({day:'2026-12-15',activeMs:3*M,bySubject:{cs:3*M},byKind:{interactive:3*M},segments:1});
 });
 it('rejects identity changes, malformed, future and impossible segments',async()=>{
  const s=await make();await s.upsert(seg());
  expect(await s.upsert(seg({activityId:'heap-sort',activeMs:6*M}))).toBe('rejected');
  for(const bad of [seg({id:'x'}),seg({scope:'account:nope'}),seg({subjectId:'astrology'}),seg({endedAt:NOW+10*M}),seg({activeMs:11*M}),seg({activeMs:31*M,endedAt:NOW+0,startedAt:NOW-40*M}),{...seg(),extra:'<script>'} as Segment])
   expect(await s.upsert(bad)).toBe(bad.id==='tab-a-1'&&'extra' in bad?'unchanged':'rejected');
 });
 it('enforces the daily cap atomically across segments from different tabs',async()=>{
  const s=await make({...learningTimeConfig,dailyCapMs:8*M});
  await s.upsert(seg({id:'tab-a-1',activeMs:5*M}));await s.upsert(seg({id:'tab-b-1',activeMs:5*M}));
  await s.upsert(seg({id:'tab-b-1',activeMs:6*M}));
  const [day]=await s.days('anonymous');expect(day.activeMs).toBe(8*M);
  expect((await s.all('anonymous')).map(x=>x.activeMs)).toEqual([5*M,3*M]);
 });
 it('isolates scopes and clears only the requested one',async()=>{
  const s=await make(),account='account:11111111-1111-4111-8111-111111111111/22222222-2222-4222-8222-222222222222:0';
  await s.upsert(seg());await s.upsert(seg({id:'acct-1',scope:account,endedAt:NOW-1*M,startedAt:NOW-9*M}));
  expect((await s.recent('anonymous',10)).map(x=>x.id)).toEqual(['tab-a-1']);
  await s.clear(account,NOW);
  expect(await s.days(account)).toEqual([]);expect(await s.all(account)).toEqual([]);expect((await s.days('anonymous'))[0].activeMs).toBe(5*M);
 });
 it('after a clear, stale tabs and crash journals cannot bring deleted time back',async()=>{
  const s=await make();await s.upsert(seg({activeMs:2*M}));await s.clear('anonymous',NOW-5*M);
  expect(await s.upsert(seg({activeMs:3*M}))).toBe('rejected'); // open segment of another tab, started before the clear
  expect(await s.upsert(seg({id:'tab-a-2',startedAt:NOW-4*M,endedAt:NOW-3*M,activeMs:M}))).toBe('created');
  expect((await s.days('anonymous'))[0].activeMs).toBe(M);
 });
 it('returns recent segments newest first',async()=>{
  const s=await make();for(let i=0;i<5;i++)await s.upsert(seg({id:`tab-a-${i+1}`,startedAt:NOW-60*M+i*10*M,endedAt:NOW-60*M+i*10*M+M,activeMs:30*S}));
  expect((await s.recent('anonymous',2)).map(x=>x.id)).toEqual(['tab-a-5','tab-a-4']);
 });
});
it('validSegment strips unknown fields',()=>{expect(Object.keys(validSegment({...seg(),extra:1},NOW)!)).not.toContain('extra');});
