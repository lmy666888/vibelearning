import {useMemo} from 'react';
import {ConceptMap,type ConceptMapSpec} from '../interactive/primitives/ConceptMap';
import {reach} from '../catalog/discovery';
import {subjectById,taxonomy,topicHref,topicKey,type Topic} from '../catalog/taxonomy';
import {TopicList} from './TopicList';
import {AppLink,useSay} from './ui';

/** Prerequisite graph of the given topics plus whatever they directly need from other subjects. */
export default function CatalogMap({topics,selected,onSelect}:{topics:readonly Topic[];selected:string|null;onSelect:(key:string|null)=>void}){
 const {say,loc,lang}=useSay();
 const base=useMemo(()=>{
  const keys=new Set([...topics.map(topicKey),...topics.flatMap(t=>t.prerequisites??[]),...(selected?[selected,...reach(selected,'up')]:[])]),shown=taxonomy.topics.filter(t=>keys.has(topicKey(t)));
  return {nodes:shown.map(t=>({id:topicKey(t),label:t.name[lang],group:subjectById(t.subject)!.name[lang],status:t.availability==='available'?'available' as const:'planned' as const})),
   edges:shown.flatMap(t=>(t.prerequisites??[]).filter(p=>keys.has(p)).map(p=>({from:p,to:topicKey(t),kind:'prerequisite' as const})))};
 },[topics,selected,lang]);
 const spec:ConceptMapSpec=useMemo(()=>({...base,selected}),[base,selected]),at=selected?taxonomy.topics.find(t=>topicKey(t)===selected):undefined;
 if(!base.nodes.length)return <p role="status">{say('Nothing matches these filters.','没有符合筛选条件的内容。')}</p>;
 return <><p className="m6-note">{say('Choose a topic to see what to learn first and where it leads. Links are teaching suggestions, not requirements.','选择一个主题，查看应先学什么、之后通向哪里。这些关系是学习建议，不是硬性要求。')}</p>
  <ConceptMap spec={spec} lang={lang} label={say('Map of topics','主题关系图')} onSelect={onSelect}/>
  {at&&<section className="cat-selected" aria-label={say('Selected topic','选中的主题')}><h2>{loc(at.name)}</h2><p><AppLink to={topicHref(at)}>{say('Open this topic','打开这个主题')}</AppLink></p>
   <div className="m6-concepts">{([['up',say('Learn first','先学')],['down',say('Leads to','后续')]] as const).map(([dir,title])=>{const keys=reach(topicKey(at),dir),list=taxonomy.topics.filter(t=>keys.has(topicKey(t)));return <div key={dir}><h3>{title}</h3>{list.length?<TopicList topics={list}/>:<p>{say('Nothing.','没有。')}</p>}</div>;})}</div></section>}</>;
}
