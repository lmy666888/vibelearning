import {describe,expect,it} from 'vitest';
import {formatDuration,heatmapOf,levelOf,streakOf,summarize} from './aggregate';
import type {DayRollup} from './store';
import {learningTimeConfig} from './config';

const M=60_000;
const day=(d:string,ms:number,bySubject:Record<string,number>={cs:ms}):DayRollup=>({scope:'anonymous',day:d,activeMs:ms,bySubject,byKind:{interactive:ms},segments:1});
const map=(rows:[string,number][])=>new Map(rows);

describe('learning time aggregation',()=>{
 it('streak: active, pending today, broken (friendly) and longest',()=>{
  const runs:[string,number][]=[['2026-12-01',10*M],['2026-12-02',6*M],['2026-12-03',6*M],['2026-12-10',6*M],['2026-12-11',6*M],['2026-12-12',2*M]];
  expect(streakOf(map(runs),'2026-12-11',5*M)).toMatchObject({current:2,longest:3,state:'active'});
  expect(streakOf(map(runs),'2026-12-12',5*M)).toMatchObject({current:2,state:'pending-today'});
  expect(streakOf(map(runs),'2026-12-15',5*M)).toEqual({current:0,longest:3,state:'broken',lastDay:'2026-12-11',previous:2});
  expect(streakOf(new Map(),'2026-12-15',5*M).state).toBe('none');
 });
 it('summarizes today, Monday-based week, total, subjects and goal',()=>{
  const s=summarize([day('2026-12-13',20*M),day('2026-12-14',10*M,{cs:4*M,physics:6*M}),day('2026-12-15',5*M,{math:5*M})],'2026-12-15',15);
  expect([s.todayMs,s.weekMs,s.totalMs,s.activeDays]).toEqual([5*M,15*M,35*M,3]);
  expect(s.weekBySubject).toEqual([['physics',6*M],['math',5*M],['cs',4*M]]);
  expect(s.allBySubject[0]).toEqual(['cs',24*M]);
  expect(s.goalRatio).toBeCloseTo(1/3);expect(s.bestDay).toEqual({day:'2026-12-13',ms:20*M});
 });
 it('defends against tampered storage: caps days and ignores future rows',()=>{
  const s=summarize([day('2026-12-15',40*3_600_000),day('2027-01-01',60*M)],'2026-12-15',15);
  expect(s.todayMs).toBe(learningTimeConfig.dailyCapMs);expect(s.totalMs).toBe(learningTimeConfig.dailyCapMs);
  expect(s.allBySubject).toEqual([['cs',learningTimeConfig.dailyCapMs]]);
 });
 it('lays out a 53-week Monday-first heatmap ending in the current week',()=>{
  const grid=heatmapOf(map([['2026-12-15',45*M],['2025-12-15',5*M]]),'2026-12-15');
  expect(grid).toHaveLength(53);expect(grid.every(w=>w.length===7)).toBe(true);
  expect(grid[0][0].day).toBe('2025-12-15');expect(grid[0][0].level).toBe(1);
  const last=grid[52];expect(last[0].day).toBe('2026-12-14');expect(last[1]).toMatchObject({day:'2026-12-15',level:3,future:false});expect(last[6]).toMatchObject({day:'2026-12-20',future:true,level:0});
  expect([0,1,14.9,15,29.9,30,59.9,60].map(m=>levelOf(m*M))).toEqual([0,1,1,2,2,3,3,4]);
 });
 it('formats durations in both languages',()=>{
  expect([0,59_999,23*M,65*M,120*M].map(ms=>formatDuration(ms,'en'))).toEqual(['<1 min','<1 min','23 min','1 h 05 min','2 h']);
  expect([30_000,23*M,65*M].map(ms=>formatDuration(ms,'zh-CN'))).toEqual(['不到 1 分钟','23 分钟','1 小时 5 分钟']);
 });
});
