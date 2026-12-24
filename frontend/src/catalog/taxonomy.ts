import data from '../../../shared/catalog-taxonomy.json';
import {course,courseHref} from '../learning/courses/catalog';
import {conceptEdges} from '../curriculum/catalog';
import type {Localized} from '../platform/domain/contracts';
import {hasLesson} from '../interactive/lessons';
import {hasLab} from '../lab';
import {hasUnit} from '../unit/units/ids';

export type DomainId='science'|'engineering'|'humanities';
export type StageId='primary'|'middle'|'high'|'undergrad'|'advanced'|'self';
export type Kind='interactive'|'experiment'|'practice'|'review';
export type Availability='available'|'coming-soon';
export interface Subject {id:string;domain:DomainId;name:Localized;legacyLab?:'math'|'physics'|'cs'|'ml'}
export type ContentReview='pending'|'reviewed';
/** `prerequisites` are teaching suggestions written as `subject/topic`, never a gate. */
export interface Topic {id:string;subject:string;name:Localized;academicCourseId?:string;stages:StageId[];availability:Availability;prerequisites?:string[]}
export interface ContentEntry {id:string;activityId?:string;subject:string;topic:string;stage:StageId;kind:Kind;name?:Localized;availability:Availability;player?:'lesson'|'lab';plannedMilestone?:string;origin:'curated'|'generated';verified:boolean;contentReview?:ContentReview}
export interface Taxonomy {version:1;domains:{id:DomainId;name:Localized}[];stages:{id:StageId;name:Localized}[];kinds:Kind[];subjects:Subject[];topics:Topic[];content:ContentEntry[]}

export class TaxonomyError extends Error {}
const ID=/^[a-z0-9][a-z0-9-]{0,79}$/;
const loc=(v:unknown)=>!!v&&typeof v==='object'&&typeof (v as Localized).en==='string'&&!!(v as Localized).en&&typeof (v as Localized)['zh-CN']==='string'&&!!(v as Localized)['zh-CN'];

export const topicKey=(t:Pick<Topic,'subject'|'id'>)=>`${t.subject}/${t.id}`;
/** Every prerequisite exists, the graph has no cycle, and no link repeats what a longer chain already says. */
function checkPrerequisites(topics:readonly Topic[],fail:(m:string)=>never){
 const pre=new Map(topics.map(t=>[topicKey(t),t.prerequisites??[]])),done=new Map<string,Set<string>>(),open=new Set<string>();
 const above=(k:string):Set<string>=>{
  const known=done.get(k);if(known)return known;
  if(open.has(k))fail(`prerequisite_cycle:${k}`);open.add(k);
  const direct=pre.get(k)!,out=new Set<string>();
  if(new Set(direct).size!==direct.length)fail(`prerequisite_duplicate:${k}`);
  for(const p of direct){if(!pre.has(p))fail(`prerequisite_missing:${k}->${p}`);for(const a of above(p))out.add(a);}
  for(const p of direct)if(out.has(p))fail(`prerequisite_redundant:${k}->${p}`);
  for(const p of direct)out.add(p);
  open.delete(k);done.set(k,out);return out;
 };
 for(const k of pre.keys())above(k);
}

/** Structural + referential validation mirroring shared/catalog-taxonomy.schema.json. */
export function validateTaxonomy(t:Taxonomy){
 const fail=(m:string):never=>{throw new TaxonomyError(m);};
 if(t.version!==1)fail('version');
 const domains=new Set(t.domains.map(d=>d.id)),stages=new Set(t.stages.map(s=>s.id)),kinds=new Set(t.kinds);
 const uniq=(xs:{id:string}[],what:string)=>{const s=new Set<string>();for(const x of xs){if(!ID.test(x.id))fail(`${what}_id:${x.id}`);if(s.has(x.id))fail(`${what}_duplicate:${x.id}`);s.add(x.id);}return s;};
 const subjects=uniq(t.subjects,'subject');
 for(const s of t.subjects){if(!domains.has(s.domain)||!loc(s.name))fail(`subject:${s.id}`);}
 const topicKeys=new Set<string>();
 for(const x of t.topics){const k=`${x.subject}/${x.id}`;if(!ID.test(x.id)||topicKeys.has(k)||!subjects.has(x.subject)||!loc(x.name)||!x.stages.length||x.stages.some(s=>!stages.has(s)))fail(`topic:${k}`);topicKeys.add(k);}
 uniq(t.content,'content');
 const activityIds=new Set<string>();
 for(const c of t.content){
  if(!topicKeys.has(`${c.subject}/${c.topic}`)||!stages.has(c.stage)||!kinds.has(c.kind)||!['curated','generated'].includes(c.origin)||typeof c.verified!=='boolean'||c.contentReview!==undefined&&!['pending','reviewed'].includes(c.contentReview))fail(`content:${c.id}`);
  if(c.player!==undefined&&(c.activityId||!loc(c.name)||!(c.player==='lesson'&&c.kind==='interactive'&&hasLesson(c.id)||c.player==='lab'&&c.kind==='experiment'&&hasLab(c.id))))fail(`player_shape:${c.id}`);
  if(c.availability==='available'){if(!c.player&&(!c.activityId||!course(c.activityId)))fail(`available_without_activity:${c.id}`);}
  else if(c.availability==='coming-soon'){if(c.activityId||c.player||!loc(c.name)||c.verified||c.contentReview==='reviewed')fail(`coming_soon_shape:${c.id}`);}
  else fail(`availability:${c.id}`);
  if(c.activityId){if(activityIds.has(c.activityId))fail(`activity_duplicate:${c.activityId}`);activityIds.add(c.activityId);}
 }
 for(const x of t.topics){const has=t.content.some(c=>c.subject===x.subject&&c.topic===x.id&&c.availability==='available');if((x.availability==='available')!==has)fail(`topic_availability:${x.id}`);}
 checkPrerequisites(t.topics,fail);
 return t;
}

export const taxonomy:Taxonomy=validateTaxonomy(data as unknown as Taxonomy);
export const subjectById=(id:string)=>taxonomy.subjects.find(s=>s.id===id);
/** A missing value means nobody has reviewed the text yet. */
export const reviewOf=(c:ContentEntry):ContentReview=>c.contentReview??'pending';
export const topicOf=(subject:string,id:string)=>taxonomy.topics.find(t=>t.subject===subject&&t.id===id);
export function contentName(c:ContentEntry):Localized{return c.name??course(c.activityId)!.name;}
/** Units have one address. Activities not yet moved keep their original one. */
export function contentHref(c:ContentEntry):string|null{if(c.availability!=='available')return null;if(hasUnit(c.id))return `/${c.kind}/${c.id}`;if(c.player==='lesson')return `/interactive/${c.id}`;if(c.player==='lab')return `/experiment/${c.id}`;if(!c.activityId)return null;return courseHref(course(c.activityId)!);}
export function contentById(id:string){return taxonomy.content.find(c=>c.id===id);}
export function topicHref(t:Pick<Topic,'subject'|'id'>){return `/catalog/${t.subject}/${t.id}`;}

export interface Filters {domain?:DomainId;stage?:StageId;subject?:string;kind?:Kind;includeComingSoon?:boolean}
export function filterContent(f:Filters,lang:'en'|'zh-CN'='en'){
 return taxonomy.content.filter(c=>{
  const s=subjectById(c.subject)!;
  if(f.domain&&s.domain!==f.domain)return false;if(f.stage&&c.stage!==f.stage)return false;
  if(f.subject&&c.subject!==f.subject)return false;if(f.kind&&c.kind!==f.kind)return false;
  if(f.includeComingSoon===false&&c.availability!=='available')return false;
  return true;
 }).sort((a,b)=>Number(b.availability==='available')-Number(a.availability==='available')||contentName(a)[lang].localeCompare(contentName(b)[lang]));
}
/** Concept edges touching any activity in a topic (pedagogical, not mastery claims). */
export function topicConceptEdges(subject:string,topic:string){
 const ids=new Set(taxonomy.content.filter(c=>c.subject===subject&&c.topic===topic&&c.activityId).map(c=>c.activityId!));
 return conceptEdges.filter(e=>ids.has(e.from)||ids.has(e.to));
}
