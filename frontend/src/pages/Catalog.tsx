import {lazy,Suspense} from 'react';
import {useSearchParams} from 'react-router';
import {searchContent,searchTopics,topicByKey} from '../catalog/discovery';
import {filterContent,subjectById,taxonomy,topicKey,type DomainId,type Kind,type StageId} from '../catalog/taxonomy';
import {CardGrid} from './ContentCard';
import {TopicList} from './TopicList';
import {Page,useSay} from './ui';
import './catalog.css';
const CatalogMap=lazy(()=>import('./CatalogMap')),LearningPaths=lazy(()=>import('./LearningPaths'));
const VIEWS=['list','map','paths'] as const;

const pick=<T extends string>(v:string|null,allowed:readonly string[])=>v&&allowed.includes(v)?v as T:undefined;
export default function Catalog(){
 const {say,loc,lang}=useSay(),[params,setParams]=useSearchParams();
 const domain=pick<DomainId>(params.get('domain'),taxonomy.domains.map(d=>d.id)),stage=pick<StageId>(params.get('stage'),taxonomy.stages.map(s=>s.id));
 const subjects=taxonomy.subjects.filter(s=>!domain||s.domain===domain),subject=pick<string>(params.get('subject'),subjects.map(s=>s.id));
 const kind=pick<Kind>(params.get('kind'),taxonomy.kinds),q=params.get('q')??'',includeComingSoon=params.get('available')!=='1';
 // Read the latest URL, not this render's params: quick successive filter changes must not drop each other.
 const set=(k:string,v:string|undefined)=>{const n=new URLSearchParams(window.location.search);if(v)n.set(k,v);else n.delete(k);if(k==='domain')n.delete('subject');setParams(n,{replace:true});};
 const view=pick<typeof VIEWS[number]>(params.get('view'),VIEWS)??'list',picked=params.get('topic'),selected=picked&&topicByKey(picked)?picked:null;
 const items=searchContent(filterContent({domain,stage,subject,kind,includeComingSoon},lang),q),available=items.filter(i=>i.availability==='available').length,planned=items.length-available;
 const inFilter=taxonomy.topics.filter(t=>(!domain||subjectById(t.subject)!.domain===domain)&&(!subject||t.subject===subject)&&(!stage||t.stages.includes(stage))&&(!kind||taxonomy.content.some(c=>c.kind===kind&&c.subject===t.subject&&c.topic===t.id)));
 const found=searchTopics(inFilter,q),topics=found.filter(t=>includeComingSoon||t.availability==='available');
 // Topics appear once the learner has narrowed something down; “Available only” matters only when something here is planned.
 const showTopics=(!!q.trim()||!!subject)&&topics.length>0,hasPlanned=found.some(t=>t.availability==='coming-soon')||planned>0;
 const kindName:Record<Kind,string>={interactive:say('Interactive','交互式学习'),experiment:say('Experiment','实验'),practice:say('Practice','练习'),review:say('Review','复习')};
 const viewName={list:say('List','列表'),map:say('Topic map','主题关系图'),paths:say('Learning paths','学习路径')};
 const loading=<p role="status">{say('Loading…','正在加载…')}</p>;
 return <Page title={say('Catalog','课程目录')} lead={say('Find something to learn by area, level, subject and type.','按大类、学段、科目和类型查找内容。')}>
  <div role="group" aria-label={say('View','视图')} className="m6-chips cat-views">{VIEWS.map(v=><button key={v} aria-pressed={view===v} onClick={()=>set('view',v==='list'?undefined:v)}>{viewName[v]}</button>)}</div>
  {view==='paths'?<Suspense fallback={loading}><LearningPaths/></Suspense>:<>
  <section className="m6-filters" aria-label={say('Filters','筛选')}>
   <div role="group" aria-label={say('Area','大类')} className="m6-chips">
    <button aria-pressed={!domain} onClick={()=>set('domain',undefined)}>{say('All areas','全部')}</button>
    {taxonomy.domains.map(d=><button key={d.id} aria-pressed={domain===d.id} onClick={()=>set('domain',d.id)}>{loc(d.name)}</button>)}
   </div>
   <div role="group" aria-label={say('Subject','科目')} className="m6-chips">
    {subjects.map(s=><button key={s.id} aria-pressed={subject===s.id} onClick={()=>set('subject',subject===s.id?undefined:s.id)}>{loc(s.name)}</button>)}
   </div>
   <div className="m6-filter-row">
    <label>{say('Level','学段')}<select value={stage??''} onChange={e=>set('stage',e.target.value||undefined)}><option value="">{say('Any level','全部学段')}</option>{taxonomy.stages.map(s=><option key={s.id} value={s.id}>{loc(s.name)}</option>)}</select></label>
    <label>{say('Type','类型')}<select value={kind??''} onChange={e=>set('kind',e.target.value||undefined)}><option value="">{say('Any type','全部类型')}</option>{taxonomy.kinds.map(k=><option key={k} value={k}>{kindName[k]}</option>)}</select></label>
    <label className="m6-search">{say('Search','搜索')}<input type="search" value={q} maxLength={80} onChange={e=>set('q',e.target.value||undefined)} placeholder={say('e.g. heap, 导数, OS, eigenvalue','例如：堆、derivative、操作系统、特征值')}/></label>
    {(hasPlanned||!includeComingSoon)&&<label className="m6-check"><input type="checkbox" checked={!includeComingSoon} onChange={e=>set('available',e.target.checked?'1':undefined)}/>{say('Available only','只看可用')}</label>}
   </div>
  </section>
  {view==='map'?<Suspense fallback={loading}><CatalogMap topics={topics} selected={selected} onSelect={k=>set('topic',k??undefined)}/></Suspense>:<>
  <p role="status" className="m6-count">{planned?say(`${available} available · ${planned} coming soon`,`${available} 个可用 · ${planned} 个即将推出`):say(`${available} item${available===1?'':'s'}`,`${available} 个内容`)}</p>
  {showTopics&&<section aria-label={say('Topics','主题')}><h2>{say('Topics','主题')}</h2><TopicList topics={topics}/></section>}
  <h2 className={showTopics?undefined:'m6-sr'}>{showTopics?say('Lessons and experiments','课程与实验'):say('Results','结果')}</h2>
  <CardGrid items={items} empty={showTopics?say('No lessons or experiments match yet.','还没有符合条件的课程或实验。'):undefined}/></>}
  </>}
 </Page>;
}
