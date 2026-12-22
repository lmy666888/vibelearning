import {useParams} from 'react-router';
import {course,courseHref} from '../learning/courses/catalog';
import {subjectById,taxonomy,topicOf,topicConceptEdges,type ContentEntry} from '../catalog/taxonomy';
import {CardGrid} from './ContentCard';
import {AppLink,Page,useSay} from './ui';
import NotFound from './NotFound';

export default function Topic(){
 const {subject='',topic=''}=useParams(),{say,loc}=useSay(),t=topicOf(subject,topic);
 if(!t)return <NotFound/>;
 const s=subjectById(subject)!,items=taxonomy.content.filter(c=>c.subject===subject&&c.topic===topic),by=(k:ContentEntry['kind'])=>items.filter(c=>c.kind===k);
 const own=new Set(items.map(c=>c.activityId).filter(Boolean)),edges=topicConceptEdges(subject,topic);
 const prereq=edges.filter(e=>own.has(e.to)&&!own.has(e.from)&&(e.kind==='prerequisite'||e.kind==='mathematical-foundation')),related=edges.filter(e=>!prereq.includes(e)).map(e=>own.has(e.from)?e.to:e.from).filter(id=>!own.has(id));
 const linkTo=(id:string)=>{const c=course(id);return c?<li key={id}><AppLink to={courseHref(c)}>{loc(c.name)}</AppLink></li>:null;};
 return <Page title={loc(t.name)} lead={<><AppLink to={`/catalog?subject=${s.id}`}>{loc(s.name)}</AppLink>{t.availability==='coming-soon'&&<> · <span className="m6-badge">{say('Coming soon','即将推出')}</span></>}</>}>
  {(prereq.length>0||related.length>0)&&<section className="m6-concepts" aria-label={say('Concept map','概念图')}>
   {prereq.length>0&&<div><h2>{say('Helpful before you start','建议先学')}</h2><ul>{[...new Set(prereq.map(e=>e.from))].map(linkTo)}</ul></div>}
   {related.length>0&&<div><h2>{say('Related','相关内容')}</h2><ul>{[...new Set(related)].map(linkTo)}</ul></div>}
   <p className="m6-note">{say('Links are teaching suggestions, not mastery requirements.','这些链接是学习建议，不是掌握要求。')}</p>
  </section>}
  <section aria-label={say('Interactive','交互式学习')}><h2>{say('Interactive','交互式学习')}</h2><CardGrid items={by('interactive')} empty={say('No interactive lessons in this topic yet.','该主题暂无交互课。')}/></section>
  <section aria-label={say('Experiments','实验')}><h2>{say('Experiments','实验')}</h2><CardGrid items={by('experiment')} empty={say('No experiments in this topic yet.','该主题暂无实验。')}/></section>
 </Page>;
}
