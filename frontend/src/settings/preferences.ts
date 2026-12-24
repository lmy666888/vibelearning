import {create} from 'zustand';
import type {StageId} from '../catalog/taxonomy';

export const PREFERENCES_KEY='vibelearning.preferences.v1';
export type Goal='daily'|'exam';
export type MotionPref='system'|'reduce'|'full';
export type ThemePref='dark'|'light';
export interface Preferences {version:1;onboarded:boolean;stage:StageId|null;interests:string[];goal:Goal|null;examDate:string|null;motion:MotionPref;theme:ThemePref;dailyGoalMinutes:number;/** Short notes in the two starter units. */tips:boolean;tipsSeen:string[]}
export const GOAL_MINUTES=[5,10,15,20,30,45,60,90,120] as const;
export const defaults:Preferences={version:1,onboarded:false,stage:null,interests:[],goal:null,examDate:null,motion:'system',theme:'dark',dailyGoalMinutes:15,tips:true,tipsSeen:[]};
const STAGES:readonly string[]=['primary','middle','high','undergrad','advanced','self'];

/** Untrusted storage → bounded preferences; anything invalid falls back field by field. */
export function parsePreferences(raw:string|null):Preferences{
 let v:Record<string,unknown>;try{v=raw?JSON.parse(raw):{};}catch{return {...defaults};}
 if(!v||typeof v!=='object'||Array.isArray(v))return {...defaults};
 const interests=Array.isArray(v.interests)?v.interests.filter((x):x is string=>typeof x==='string'&&/^[a-z0-9-]{1,40}$/.test(x)).slice(0,12):[];
 const examDate=typeof v.examDate==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v.examDate)&&!Number.isNaN(Date.parse(v.examDate))?v.examDate:null;
 return {version:1,onboarded:v.onboarded===true,stage:STAGES.includes(v.stage as string)?v.stage as StageId:null,interests:[...new Set(interests)],
  goal:v.goal==='daily'||v.goal==='exam'?v.goal:null,examDate:v.goal==='exam'?examDate:null,
  motion:v.motion==='reduce'||v.motion==='full'?v.motion:'system',theme:v.theme==='light'?'light':'dark',
  dailyGoalMinutes:(GOAL_MINUTES as readonly unknown[]).includes(v.dailyGoalMinutes)?v.dailyGoalMinutes as number:15,
  tips:v.tips!==false,tipsSeen:Array.isArray(v.tipsSeen)?[...new Set(v.tipsSeen.filter((x):x is string=>typeof x==='string'&&/^[a-z-]{1,20}$/.test(x)))].slice(0,20):[]};
}
function load(){try{return parsePreferences(localStorage.getItem(PREFERENCES_KEY));}catch{return {...defaults};}}
export const usePreferences=create<Preferences&{update:(patch:Partial<Preferences>)=>void}>(set=>({...load(),update:patch=>set(old=>{
 const next=parsePreferences(JSON.stringify({...old,...patch}));try{localStorage.setItem(PREFERENCES_KEY,JSON.stringify(next));}catch{/* memory only */}return next;})}));
/** Theme/motion are read by tokens.css via data attributes on <html>. The router layout applies them on every change. */
export function applyDocumentPreferences(p:Pick<Preferences,'theme'|'motion'>){if(typeof document==='undefined')return;const el=document.documentElement;el.dataset.theme=p.theme;if(p.motion==='system')delete el.dataset.motion;else el.dataset.motion=p.motion;}
export function daysUntil(date:string,now=new Date()){const t=Date.parse(date+'T00:00:00');const today=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime();return Math.round((t-today)/864e5);}
