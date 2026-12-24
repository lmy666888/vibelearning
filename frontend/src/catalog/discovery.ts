import data from '../../../shared/catalog-discovery.json';
import type {Localized} from '../platform/domain/contracts';
import {contentName,subjectById,taxonomy,topicKey,topicOf,type ContentEntry,type StageId,type Taxonomy,type Topic} from './taxonomy';

/** Search aliases and recommended paths. Loaded only by the catalog pages, so the rest of the site does not pay for them. */
export interface LearningPath {id:string;name:Localized;description:Localized;stage:StageId;topics:string[];note?:Localized}
export interface Discovery {version:number;aliases:{subjects:Record<string,string[]>;topics:Record<string,string[]>;content:Record<string,string[]>};paths:LearningPath[]}

/** Problems, as readable codes. Empty means valid. */
export function discoveryProblems(d:Discovery,t:Taxonomy=taxonomy):string[]{
 const out:string[]=[],topics=new Map(t.topics.map(x=>[topicKey(x),x])),has={subjects:new Set(t.subjects.map(s=>s.id)),topics:new Set(topics.keys()),content:new Set(t.content.map(c=>c.id))};
 if(d.version!==1)out.push('discovery_version');
 for(const kind of ['subjects','topics','content'] as const)for(const [id,words] of Object.entries(d.aliases[kind])){
  if(!has[kind].has(id))out.push(`alias_target_missing:${kind}/${id}`);
  if(!words.length||words.some(w=>!normalize(w))||new Set(words.map(normalize)).size!==words.length)out.push(`alias_words:${kind}/${id}`);
 }
 if(new Set(d.paths.map(p=>p.id)).size!==d.paths.length)out.push('path_duplicate');
 for(const p of d.paths){
  for(const v of [p.name,p.description,...(p.note?[p.note]:[])])if(!v.en?.trim()||!v['zh-CN']?.trim())out.push(`path_text:${p.id}`);
  if(!t.stages.some(s=>s.id===p.stage))out.push(`path_stage:${p.id}`);
  if(!p.topics.length||new Set(p.topics).size!==p.topics.length)out.push(`path_topics:${p.id}`);
  p.topics.forEach((k,i)=>{const x=topics.get(k);if(!x){out.push(`path_topic_missing:${p.id}/${k}`);return;}
   for(const pre of x.prerequisites??[])if(p.topics.indexOf(pre)>i)out.push(`path_order:${p.id}/${k} before ${pre}`);});
 }
 return out;
}

/** Case, width, accents, hyphens and spacing never decide a match. */
export function normalize(s:string){return s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').normalize('NFKC').toLowerCase().replace(/[-–—_/·,，、。.()（）]+/g,' ').replace(/\s+/g,' ').trim();}
/** Short Latin terms ("os", "ai", "em") must match a word start, or they would hit half the catalog. */
function score(term:string,field:string){
 if(field===term)return 4;
 const at=field.indexOf(term);if(at<0)return 0;
 const latin=/^[\x00-\x7f]+$/.test(term),start=field.startsWith(term)||field.includes(` ${term}`);
 if(!latin)return start?3:2;
 const whole=` ${field} `.includes(` ${term} `);
 return whole?3:start?(term.length<3?0:2.5):term.length<4?0:1;
}
interface Field {text:string;weight:number}
const names=(v:Localized,weight:number):Field[]=>[{text:normalize(v.en),weight},{text:normalize(v['zh-CN']),weight}];
const words=(xs:readonly string[]|undefined,weight:number):Field[]=>(xs??[]).map(x=>({text:normalize(x),weight}));
function rank(q:string,fields:readonly Field[]):number{
 const best=(term:string)=>Math.max(0,...fields.map(f=>score(term,f.text)*f.weight));
 // The whole phrase first; otherwise every word must match something.
 const phrase=best(q);if(phrase>0)return phrase*2;
 const terms=q.split(' ');if(terms.length<2)return 0;
 const each=terms.map(best);return each.every(x=>x>0)?each.reduce((a,b)=>a+b,0)/terms.length:0;
}
export const discovery=data as Discovery;
const alias=discovery.aliases;
const topicFields=(t:Topic,own:number):Field[]=>[...names(t.name,own),...words(alias.topics[topicKey(t)],own*.9),...names(subjectById(t.subject)!.name,own*.4),...words(alias.subjects[t.subject],own*.4)];
const contentFields=new Map<string,Field[]>(taxonomy.content.map(c=>[c.id,[...names(contentName(c),4),{text:normalize(c.id),weight:2},...words(alias.content[c.id],3.5),...topicFields(topicOf(c.subject,c.topic)!,2)]]));
const topicIndex=new Map<string,Field[]>(taxonomy.topics.map(t=>[topicKey(t),topicFields(t,4)]));

/** Keeps the given order for an empty query; otherwise best match first, ties in the given order. */
function search<T>(items:readonly T[],query:string,fields:(x:T)=>Field[]):T[]{
 const q=normalize(query);if(!q)return [...items];
 return items.map((x,i)=>({x,i,s:rank(q,fields(x))})).filter(r=>r.s>0).sort((a,b)=>b.s-a.s||a.i-b.i).map(r=>r.x);
}
export const searchContent=(items:readonly ContentEntry[],q:string)=>search(items,q,c=>contentFields.get(c.id)!);
export const searchTopics=(items:readonly Topic[],q:string)=>search(items,q,t=>topicIndex.get(topicKey(t))!);

/** Everything a topic builds on (`up`) or leads to (`down`), at any distance. */
export function reach(key:string,direction:'up'|'down',topics:readonly Topic[]=taxonomy.topics):Set<string>{
 const next=(k:string)=>direction==='up'?topics.find(t=>topicKey(t)===k)?.prerequisites??[]:topics.filter(t=>t.prerequisites?.includes(k)).map(topicKey);
 const out=new Set<string>(),queue=[...next(key)];while(queue.length){const k=queue.pop()!;if(out.has(k))continue;out.add(k);queue.push(...next(k));}return out;
}
export const topicByKey=(key:string)=>{const [s,t]=key.split('/');return topicOf(s,t);};
export const availableIn=(t:Pick<Topic,'subject'|'id'>)=>taxonomy.content.filter(c=>c.subject===t.subject&&c.topic===t.id&&c.availability==='available');
