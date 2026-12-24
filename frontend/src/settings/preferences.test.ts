import {describe,expect,it} from 'vitest';
import {parsePreferences,defaults,daysUntil} from './preferences';

describe('preferences',()=>{
 it('defaults on missing or corrupt storage',()=>{expect(parsePreferences(null)).toEqual(defaults);expect(parsePreferences('{oops')).toEqual(defaults);expect(parsePreferences('[1]')).toEqual(defaults);});
 it('keeps valid fields and drops invalid ones',()=>{
  const p=parsePreferences(JSON.stringify({onboarded:true,stage:'high',interests:['chemistry','chemistry','<x>'],goal:'exam',examDate:'2027-01-10',motion:'reduce',theme:'light'}));
  expect(p).toEqual({version:1,onboarded:true,stage:'high',interests:['chemistry'],goal:'exam',examDate:'2027-01-10',motion:'reduce',theme:'light',dailyGoalMinutes:15,tips:true,tipsSeen:[]});
  expect(parsePreferences(JSON.stringify({dailyGoalMinutes:30})).dailyGoalMinutes).toBe(30);expect(parsePreferences(JSON.stringify({dailyGoalMinutes:1e9})).dailyGoalMinutes).toBe(15);
  expect(parsePreferences(JSON.stringify({stage:'phd',goal:'daily',examDate:'2027-01-10',motion:'x'}))).toMatchObject({stage:null,goal:'daily',examDate:null,motion:'system'});
 });
 it('counts calendar days to the exam',()=>{expect(daysUntil('2026-12-20',new Date(2026,11,15,23,59))).toBe(5);});
});
