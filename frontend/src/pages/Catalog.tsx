import {lazy,Suspense,useMemo} from 'react';
import {Navigate,useSearchParams} from 'react-router';
import {searchContent,searchTopics,topicByKey} from '../catalog/discovery';
import {filterContent,subjectById,taxonomy,topicHref,topicKey,type DomainId,type Kind,type StageId} from '../catalog/taxonomy';
import {DomainList,plain,SitePage,UnitList} from '../unit/site/cards';
import {AppLink,useSay} from './ui';
import './catalog.css';
const CatalogMap=lazy(()=>import('./CatalogMap')),LearningPaths=lazy(()=>import('./LearningPaths'));
const VIEWS=['list','map','paths'] as const;

const pick=<T extends string>(v:string|null,allowed:readonly string[])=>v&&allowed.includes(v)?v as T:undefined;
/** Areas and subjects first. Searching or narrowing down lists the units themselves. */
export default function Catalog(){
 const {say,loc,lang}=useSay(),[params,setParams]=useSearchParams();
 const domain=pick<DomainId>(params.get('domain'),taxonomy.domains.map(d=>d.id)),stage=pick<StageId>(params.get('stage'),taxonomy.stages.map(s=>s.id));
 const subjects=taxonomy.subjects.filter(s=>!domain||s.domain===domain),subject=pick<string>(params.get('subject'),subjects.map(s=>s.id));
 const kind=pick<Kind>(params.get('kind'),taxonomy.kinds),q=params.get('q')??'',includeComingSoon=params.get('available')!=='1';
 // Read the latest URL, not this render's params: quick successive filter changes must not drop each other.
 const set=(k:string,v:string|undefined)=>{const n=new URLSearchParams(window.location.search);if(v)n.set(k,v);else n.delete(k);if(k==='domain')n.delete('subject');setParams(n,{replace:true});};
 const view=pick<typeof VIEWS[number]>(params.get('view'),VIEWS)??'list',picked=params.get('topic'),selected=picked&&topicByKey(picked)?picked:null;
 const items=useMemo(()=>searchContent(filterContent({domain,stage,subject,kind,includeComingSoon},lang),q),[domain,stage,subject,kind,includeComingSoon,lang,q]),available=items.filter(i=>i.availability==='available').length,planned=items.length-available;
 const inFilter=taxonomy.topics.filter(t=>(!domain||subjectById(t.subject)!.domain===domain)&&(!subject||t.subject===subject)&&(!stage||t.stages.includes(stage))&&(!kind||taxonomy.content.some(c=>c.kind===kind&&c.subject===t.subject&&c.topic===t.id)));
 const topics=searchTopics(inFilter,q).filter(t=>includeComingSoon||t.availability==='available');
 const narrowed=!!(q.trim()||domain||stage||subject||kind||!includeComingSoon);
 const kinds=taxonomy.kinds.filter(k=>taxonomy.content.some(c=>c.kind===k)),kindName:Record<Kind,string>={interactive:say('Lessons','讲解'),experiment:say('Experiments','实验'),practice:say('Practice','练习'),review:say('Review','复习')};
 const loading=<p role="status">{say('Loading…','正在加载…')}</p>,only=[...params.keys()];
 // A link to one subject is a link to its page.
 if(subject&&only.length===1)return <Navigate to={`/catalog/${subject}`} replace/>;
 return <SitePage title={say('Catalog','目录')} lead={say('Pick a subject, or search for what you want to learn.','选一个科目，或者搜一搜你想学的内容。')}>
  <div role="group" aria-label={say('View','视图')} className="u-segmented"><div>{VIEWS.map(v=><button key={v} aria-pressed={view===v} onClick={()=>set('view',v==='list'?undefined:v)}>{{list:say('Subjects','科目'),map:say('Topic map','关系图'),paths:say('Routes','学习路线')}[v]}</button>)}</div></div>
  {view==='paths'?<Suspense fallback={loading}><LearningPaths/></Suspense>:<>
  <section className="u-domain" aria-label={say('Search','搜索')}>
   <input className="u-search" type="search" aria-label={say('Search','搜索')} value={q} maxLength={80} onChange={e=>set('q',e.target.value||undefined)} placeholder={say('Try “heap” or “electric field”','试试“堆”或“电场”')}/>
   <details className="u-filters" open={!!(domain||stage||subject||kind||!includeComingSoon)||undefined}><summary>{say('Narrow down','缩小范围')}</summary><div role="group" aria-label={say('Filters','筛选')}>
    <label>{say('Area','大类')}<select value={domain??''} onChange={e=>set('domain',e.target.value||undefined)}><option value="">{say('Any area','全部大类')}</option>{taxonomy.domains.map(d=><option key={d.id} value={d.id}>{loc(d.name)}</option>)}</select></label>
    <label>{say('Subject','科目')}<select value={subject??''} onChange={e=>set('subject',e.target.value||undefined)}><option value="">{say('Any subject','全部科目')}</option>{subjects.map(s=><option key={s.id} value={s.id}>{loc(s.name)}</option>)}</select></label>
    <label>{say('Level','学段')}<select value={stage??''} onChange={e=>set('stage',e.target.value||undefined)}><option value="">{say('Any level','全部学段')}</option>{taxonomy.stages.map(s=><option key={s.id} value={s.id}>{loc(s.name)}</option>)}</select></label>
    <label>{say('Type','类型')}<select value={kind??''} onChange={e=>set('kind',e.target.value||undefined)}><option value="">{say('Any type','全部类型')}</option>{kinds.map(k=><option key={k} value={k}>{kindName[k]}</option>)}</select></label>
    <label className="u-check"><input type="checkbox" checked={!includeComingSoon} onChange={e=>set('available',e.target.checked?'1':undefined)}/>{say('Available only','只看可用')}</label>
   </div></details>
  </section>
  {view==='map'?<Suspense fallback={loading}><CatalogMap topics={topics} selected={selected} onSelect={k=>set('topic',k??undefined)}/></Suspense>
  :!narrowed?<DomainList/>:<>
   <p role="status" className="u-muted">{planned?say(`${available} units · ${planned} coming soon`,`${available} 个单元 · ${planned} 个即将推出`):say(`${available} unit${available===1?'':'s'}`,`${available} 个单元`)}</p>
   {(!!q.trim()||!!subject)&&topics.length>0&&<section className="u-domain" aria-label={say('Topics','主题')}><h2>{say('Topics','主题')}</h2><ul className="u-subjects">{topics.map(t=>{const line=plain.topics[topicKey(t)];return <li key={topicKey(t)} data-topic={topicKey(t)} data-availability={t.availability}><AppLink to={topicHref(t)}><b>{loc(t.name)}</b>{line&&<span>{loc(line)}</span>}{t.availability==='coming-soon'&&<small>{say('Coming soon','即将推出')}</small>}</AppLink></li>;})}</ul></section>}
   <section className="u-domain" aria-label={say('Units','单元')}><h2>{say('Units','单元')}</h2><UnitList items={items} empty={say('Nothing found. Try a shorter word.','没有找到，换个短一点的词试试。')}/></section></>}
  </>}
 </SitePage>;
}
