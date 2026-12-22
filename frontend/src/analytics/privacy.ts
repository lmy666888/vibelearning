import {knowledgeTopics} from '../intelligence/knowledge';
import type {AnalyticsEvent,Scope,Source} from './events';
const scope=['labId','topicId','conceptId'];
const schemas:Record<string,readonly string[]>={
  landing_viewed:['source'],lab_opened:['labId'],concept_opened:scope,experiment_started:scope,
  experiment_interacted:[...scope,'action'],tutor_prompt_submitted:[...scope,'lengthBucket'],
  tutor_response_received:[...scope,'result','latencyBucket','provider'],
  resource_recommended:[...scope,'resourceId'],resource_opened:[...scope,'resourceId'],
  practice_started:[...scope,'activityId'],practice_submitted:[...scope,'activityId','result'],
  learning_loop_completed:[...scope,'activityId','kind'],feedback_submitted:['destination'],
  session_activity_summary:['pageOpenSeconds','activeSeconds','completedActivities'],
};
const choices:Record<string,readonly string[]>={labId:['math','physics','cs','ml'],source:['direct','douyin','instagram','other'],
  action:['parameter_commit','graph_gesture','reference_step','simulation_play'],lengthBucket:['short','medium','long'],
  latencyBucket:['under100ms','under1s','over1s'],provider:['local_deterministic'],destination:['local_only'],
  kind:['ordinary_lesson','source_linked_reassessment']};
function plain(x:unknown):x is Record<string,unknown>{
  return !!x&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype
    &&Reflect.ownKeys(x).every(k=>typeof k==='string'&&'value' in Object.getOwnPropertyDescriptor(x,k)!);
}
/** Closed schema: validate before any provider; never inspect DOM, storage, text or URLs. */
export function validateEvent(value:unknown):value is AnalyticsEvent{
  try{
    if(!plain(value)||Object.keys(value).sort().join()!=='data,name'||typeof value.name!=='string'
      ||!Object.hasOwn(schemas,value.name)||!plain(value.data))return false;
    const d=value.data,keys=schemas[value.name];
    if(Object.keys(d).sort().join()!==[...keys].sort().join())return false;
    for(const key of keys){
      if(choices[key]&&!choices[key].includes(d[key] as string))return false;
      if(['pageOpenSeconds','activeSeconds'].includes(key)&&(!Number.isInteger(d[key])||Number(d[key])<0||Number(d[key])>14400))return false;
      if(key==='completedActivities'&&(!Number.isInteger(d[key])||Number(d[key])<0||Number(d[key])>30))return false;
    }
    if(keys.includes('topicId')){
      const topic=knowledgeTopics.find(t=>t.id===d.topicId&&t.subject===d.labId&&t.conceptIds.includes(d.conceptId as Scope['conceptId']));
      if(!topic)return false;
      if(keys.includes('resourceId')&&!topic.resourceIds.includes(d.resourceId as never))return false;
      // Existing lesson IDs are used as activity IDs, not a new assessment namespace.
      if(keys.includes('activityId')&&!topic.lessonIds.includes(d.activityId as never))return false;
    }
    if(keys.includes('result')&&!(value.name==='practice_submitted'?['correct','incorrect']:['supported','unsupported','clarification','failure']).includes(d.result as string))return false;
    if(value.name==='session_activity_summary'&&Number(d.activeSeconds)>Number(d.pageOpenSeconds))return false;
    return true;
  }catch{return false;}
}
/** Accept only a single known acquisition source. No referrer, raw query or campaign stored. */
export function acquisition(search:string):Source{
  if(search.length>2048)return 'other';
  const p=new URLSearchParams(search),xs=p.getAll('utm_source');
  return xs.length===0?'direct':xs.length===1&&['douyin','instagram','direct'].includes(xs[0])?xs[0] as Source:'other';
}
export function scopeFor(lessonOrTopic:string):Scope|null{
  const t=knowledgeTopics.find(t=>t.id===lessonOrTopic||t.lessonIds.includes(lessonOrTopic as never));
  return t?{labId:t.subject,topicId:t.id,conceptId:t.conceptIds[0]}:null;
}
