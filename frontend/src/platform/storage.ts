import {PROGRESS_KEY,decodeProgress} from '../learning/progress';
import {EVIDENCE_KEY,decodeEvidence} from '../intelligence/evidence';
import {REASSESSMENT_KEY,decodeSessions} from '../intelligence/reassessment';
import {MATH_KEY,validateMath} from '../math/state';
import {STORAGE_KEY,validateSaved} from '../workspace/persistence';
import {CS_STORAGE_KEY} from '../cs/persistence';
import {PRACTICE_DRAFT_KEY} from '../cs/practice/drafts';
import {DRAFT_KEY} from '../cs/judge/drafts';
import {LANGUAGE_KEY} from '../stores/languageStore';
export interface OwnedStorageContract<T> {id:string;owner:'learning'|'intelligence'|'math'|'physics';key:string;version:number;maxBytes:number;decode:(raw:string|null)=>T;unknownPolicy:'preserve';resetOwner:string}
/** Read-only compatibility adapters. No global storage object, writer, migration or automatic enumeration. */
export const storageContracts={
 progress:{id:'learning-progress',owner:'learning',key:PROGRESS_KEY,version:2,maxBytes:8192,decode:decodeProgress,unknownPolicy:'preserve',resetOwner:'LearningJourney'},
 evidence:{id:'learning-evidence',owner:'intelligence',key:EVIDENCE_KEY,version:1,maxBytes:65536,decode:decodeEvidence,unknownPolicy:'preserve',resetOwner:'LearningIntelligencePanel'},
 reassessment:{id:'reassessment',owner:'intelligence',key:REASSESSMENT_KEY,version:1,maxBytes:65536,decode:decodeSessions,unknownPolicy:'preserve',resetOwner:'ReassessmentArea'},
 math:{id:'math-workspace',owner:'math',key:MATH_KEY,version:1,maxBytes:8192,decode:(raw:string|null)=>raw===null?null:validateMath(JSON.parse(raw)),unknownPolicy:'preserve',resetOwner:'MathLab'},
 physics:{id:'physics-workspace',owner:'physics',key:STORAGE_KEY,version:1,maxBytes:100000,decode:(raw:string|null)=>raw===null?null:validateSaved(JSON.parse(raw)),unknownPolicy:'preserve',resetOwner:'existing Physics workspace'}
} as const;
/** Inventory only. Never automatically read editor code or synthesize a new decoder for legacy stores. */
export const legacyStorageOwnership=[{key:CS_STORAGE_KEY,owner:'CS playback',policy:'paused-defaults; invalid stored setup is preserved by the existing writer guard'},{key:PRACTICE_DRAFT_KEY,owner:'Browser practice editor',policy:'preserve invalid data; explicit valid draft edits only'},{key:DRAFT_KEY,owner:'Judge editor',policy:'preserve invalid data; explicit valid draft edits only'},{key:LANGUAGE_KEY,owner:'Language preference',policy:'fallback; explicit preference change may replace'}] as const;
export type StorageInspection<T>={kind:'missing'}|{kind:'valid';value:T}|{kind:'invalid';preserved:true}|{kind:'unavailable'};
export function inspectOwnedStorage<T>(contract:OwnedStorageContract<T>,storage:Pick<Storage,'getItem'>):StorageInspection<T>{let raw:string|null;try{raw=storage.getItem(contract.key);}catch{return {kind:'unavailable'};}if(raw===null)return {kind:'missing'};try{if(new TextEncoder().encode(raw).length>contract.maxBytes)throw Error();return {kind:'valid',value:contract.decode(raw)};}catch{return {kind:'invalid',preserved:true};}}
