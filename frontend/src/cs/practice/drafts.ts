import {learningStorage} from '../../sync/scope';
import type {ProblemId} from '../judge/contracts';
import {validSource} from '../judge/drafts';
import templates from './starters.json';
export const PRACTICE_DRAFT_KEY='vibelearning.cs.browser-practice.v1';
const starters=templates as Record<ProblemId,string>;
export const practiceStarter=(id:ProblemId)=>starters[id].replace('Use only a future approved sandbox.','Browser practice is not a secure official judge.');
function read(storage:Pick<Storage,'getItem'>){
 const raw=storage.getItem(PRACTICE_DRAFT_KEY);if(!raw)return {} as Partial<Record<ProblemId,string>>;
 if(raw.length>110000)throw Error('Oversized draft');const data=JSON.parse(raw);
 if(!data||typeof data!=='object'||Array.isArray(data)||Object.entries(data).some(([k,v])=>!Object.hasOwn(starters,k)||!validSource(v)))throw Error('Invalid draft');
 return data as Partial<Record<ProblemId,string>>;
}
export function loadPracticeDraft(id:ProblemId,storage:Pick<Storage,'getItem'>=learningStorage()){try{return {source:read(storage)[id]??practiceStarter(id),recovered:false};}catch{return {source:practiceStarter(id),recovered:true};}}
export function savePracticeDraft(id:ProblemId,source:string,storage:Pick<Storage,'getItem'|'setItem'>=learningStorage()){if(!validSource(source))throw Error('Invalid source');const data=read(storage);data[id]=source;storage.setItem(PRACTICE_DRAFT_KEY,JSON.stringify(data));}
