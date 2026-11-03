import {createStore} from 'zustand/vanilla';
import {knowledgeForLesson,knowledgeTopic,type Concept,type KnowledgeTopicId} from './knowledge';
import {LESSONS,type Lesson} from '../learning/progress';
export const EVIDENCE_KEY='vibelearning.learning-evidence.v1',MAX_EVENTS=120,RETENTION_MS=30*86400000,MAX_BYTES=65536;
export type Source='prediction'|'comprehension'|'exploration'|'practice';
export type Outcome='correct'|'incorrect'|'observed'|'incomplete';
export interface LearningEvidence {id:string;topicId:KnowledgeTopicId;conceptId:Concept;lessonId:Lesson;source:Source;outcome:Outcome;recordedAt:number;checkpointId:string;sampleIndex?:0|1}
interface Envelope {version:1;events:LearningEvidence[]}
const exact=(x:object,keys:string[])=>Object.keys(x).sort().join()===keys.sort().join();
export function checkpoint(lesson:Lesson,source:Source,sampleIndex?:0|1){return `${lesson}:${source}${source==='practice'?`:${sampleIndex}`:''}:v1`;}
/** Local event metadata only. Code, stdout, answer prose and identifiers cannot enter this schema. */
export function validateEvidence(value:unknown,now=Date.now()):LearningEvidence{
 if(!value||typeof value!=='object')throw Error('invalid_evidence');const e=value as LearningEvidence;
 const sources:Source[]=['prediction','comprehension','exploration','practice'];if(!sources.includes(e.source)||!LESSONS.includes(e.lessonId)||!['correct','incorrect','observed','incomplete'].includes(e.outcome))throw Error('invalid_evidence');
 const owner=knowledgeForLesson(e.lessonId);if(owner.id!==e.topicId||!owner.conceptIds.includes(e.conceptId)||knowledgeTopic(e.topicId)!==owner)throw Error('invalid_evidence_reference');
 if(e.source==='practice'&&(e.lessonId!=='cs'||![0,1].includes(e.sampleIndex as number)))throw Error('invalid_practice_evidence');
 if(!exact(e,['id','topicId','conceptId','lessonId','source','outcome','recordedAt','checkpointId',...(e.source==='practice'?['sampleIndex']:[])]))throw Error('unexpected_evidence_field');
 if(!/^ev-[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(e.id)||!Number.isSafeInteger(e.recordedAt)||e.recordedAt<0||e.recordedAt>now+300000||e.checkpointId!==checkpoint(e.lessonId,e.source,e.sampleIndex))throw Error('invalid_evidence');
 if(['prediction','comprehension'].includes(e.source)&&!['correct','incorrect'].includes(e.outcome)||e.source==='exploration'&&!['observed','incomplete'].includes(e.outcome)||e.source==='practice'&&!['correct','incorrect','incomplete'].includes(e.outcome))throw Error('invalid_evidence_outcome');
 return {...e};
}
export function decodeEvidence(raw:string|null,now=Date.now()):LearningEvidence[]{
 if(raw===null)return [];if(new TextEncoder().encode(raw).length>MAX_BYTES)throw Error('evidence_too_large');const p=JSON.parse(raw) as Envelope;
 if(!p||!exact(p,['version','events'])||p.version!==1||!Array.isArray(p.events)||p.events.length>MAX_EVENTS)throw Error('unsupported_evidence');
 const events=p.events.map(e=>validateEvidence(e,now));if(new Set(events.map(e=>e.id)).size!==events.length)throw Error('duplicate_evidence');
 return events.filter(e=>e.recordedAt>=now-RETENTION_MS).sort((a,b)=>a.recordedAt-b.recordedAt);
}
export function createEvidenceStore(storage:()=>Pick<Storage,'getItem'|'setItem'>=()=>localStorage,now=()=>Date.now()){
 const store=createStore(()=>({events:[] as LearningEvidence[],loaded:false,blocked:false,saveError:false,epoch:0}));
 function save(events:LearningEvidence[],force=false){if(store.getState().blocked&&!force)return;if(!force){let raw:string|null;try{raw=storage().getItem(EVIDENCE_KEY);}catch{store.setState({events,saveError:true});return;}try{decodeEvidence(raw,now());}catch{store.setState({blocked:true});return;}}let saveError=false;try{storage().setItem(EVIDENCE_KEY,JSON.stringify({version:1,events}));}catch{saveError=true;}store.setState({events,saveError});}
 const api={store,
 load(){if(store.getState().loaded)return;let raw:string|null;try{raw=storage().getItem(EVIDENCE_KEY);}catch{store.setState({loaded:true,saveError:true});return;}try{const events=decodeEvidence(raw,now());store.setState({loaded:true,events});if(raw!==null&&JSON.parse(raw).events.length!==events.length)save(events);}catch{store.setState({loaded:true,blocked:true});}},
 ticket(){api.load();return store.getState().epoch;},
 record(lessonId:Lesson,source:Source,outcome:Outcome,sampleIndex?:0|1,ticket?:number){api.load();const s=store.getState();if(s.blocked||ticket!==undefined&&ticket!==s.epoch)return;
  const topic=knowledgeForLesson(lessonId),event=validateEvidence({id:`ev-${crypto.randomUUID()}`,topicId:topic.id,conceptId:topic.conceptIds[0],lessonId,source,outcome,recordedAt:now(),checkpointId:checkpoint(lessonId,source,sampleIndex),...(source==='practice'?{sampleIndex}:{})},now());
  save([...s.events.filter(e=>e.recordedAt>=now()-RETENTION_MS),event].slice(-MAX_EVENTS));
 },
 reset(){store.setState(s=>({blocked:false,epoch:s.epoch+1}));save([],true);}
 };return api;
}
export const evidence=createEvidenceStore();
