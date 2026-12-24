import {useEffect,useState} from 'react';
import {useParams} from 'react-router';
import {contentById,contentHref} from '../catalog/taxonomy';
import {unitProblems} from '../unit/contract';
import type {UnitModule} from '../unit/player/types';
import {unitLoaders} from '../unit/units';
import {unitCards} from '../unit/units/ids';
import {readLog,currentScope} from '../review/evidence';
import {loadUnits,oldSteps} from '../unit/player/progress';

const hash=(v:unknown)=>{let h=0x811c9dc5;for(const c of JSON.stringify(v)){h^=c.charCodeAt(0);h=Math.imul(h,0x01000193);}return (h>>>0).toString(16).padStart(8,'0');};
/** Development builds only: everything the learner page leaves out — ids, versions, sources, checks, stored records. */
export default function UnitDetails(){
 const {id=''}=useParams(),[m,setM]=useState<UnitModule|null>(null);useEffect(()=>{void unitLoaders[id]?.().then(setM);},[id]);
 if(!unitLoaders[id])return <main id="demo-main"><h1>No unit “{id}”</h1><ul>{Object.keys(unitLoaders).map(k=><li key={k}><a href={`/dev/unit/${k}`}>{k}</a></li>)}</ul></main>;
 if(!m)return <p>Loading…</p>;const u=m.unit,problems=unitProblems(u);
 return <main id="demo-main" style={{padding:24,font:'14px/1.6 system-ui',color:'var(--text)'}}><h1>{u.id}</h1><p><a href={contentHref(contentById(u.id)!)!}>Open the unit</a></p>
  <pre style={{whiteSpace:'pre-wrap'}}>{JSON.stringify({version:u.version,hash:hash(u),path:u.path,origin:u.origin,verified:u.verified,contentReview:u.contentReview,catalog:contentById(u.id),card:unitCards[u.id],next:m.next,original:m.original??null,problems,steps:u.steps.map(s=>({id:s.id,kind:s.kind,widgets:s.widgets,gate:s.gate,facts:s.aiContext.facts,questions:s.questions?.map(q=>({id:q.id,level:q.level,answer:q.answer}))})),faq:u.faq.map(f=>({id:f.id,step:f.step,misconception:!!f.misconception,variants:{en:f.variants.en.length,'zh-CN':f.variants['zh-CN'].length}})),oldProgress:oldSteps(u.id),record:loadUnits(currentScope())[u.id]??null,events:readLog().filter(e=>e.payload.contentId===u.id)},null,2)}</pre></main>;
}
