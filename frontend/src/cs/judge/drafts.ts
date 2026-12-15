import {learningStorage,type ScopedStorage} from '../../sync/scope';
import {codingProblems,codingProblem} from './catalog';
import type {ProblemId} from './contracts';
const memoryDrafts=new Map<string,string>();
export const DRAFT_KEY='vibelearning.cs.python-drafts.v1';
interface Drafts {schemaVersion:1;drafts:Partial<Record<ProblemId,{problemVersion:'1';sourceCode:string}>>}
export function validSource(value:unknown):value is string {return typeof value==='string'&&value.length<=20000&&new TextEncoder().encode(value).length<=20000&&!value.includes('\0');}
function read(storage:Pick<Storage,'getItem'>):Drafts {
 const raw=storage.getItem(DRAFT_KEY);if(!raw)return {schemaVersion:1,drafts:{}};
 if(raw.length>110000)throw new Error('Draft storage is oversized.');const d=JSON.parse(raw);
 if(!d||d.schemaVersion!==1||!d.drafts||typeof d.drafts!=='object'||Array.isArray(d.drafts))throw new Error('Draft version is invalid.');
 for(const [id,row] of Object.entries(d.drafts)){const p=codingProblems.find(p=>p.id===id);const v=row as {problemVersion:unknown;sourceCode:unknown};if(!p||!v||v.problemVersion!=='1'||!validSource(v.sourceCode))throw new Error('Invalid stored draft.');}
 return d;
}
export function loadDraft(id:ProblemId,storage:Pick<Storage,'getItem'>=learningStorage()):{source:string;notice:string} {
 try {const d=read(storage);return {source:memoryDrafts.get(((storage as Partial<ScopedStorage>).namespace??'')+id)??d.drafts[id]?.sourceCode??codingProblem(id).starterCode,notice:''};}
 catch{return {source:memoryDrafts.get(((storage as Partial<ScopedStorage>).namespace??'')+id)??codingProblem(id).starterCode,notice:'Saved Python drafts were invalid or unavailable. Existing storage was not overwritten.'};}
}
export function saveDraft(id:ProblemId,source:string,storage:Pick<Storage,'getItem'|'setItem'>=learningStorage()):void {
 if(!validSource(source))throw new Error('Python source exceeds 20 KB.');codingProblem(id);memoryDrafts.set(((storage as Partial<ScopedStorage>).namespace??'')+id,source);const d=read(storage);d.drafts[id]={problemVersion:'1',sourceCode:source};storage.setItem(DRAFT_KEY,JSON.stringify(d));
}
