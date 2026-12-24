import {useParams} from 'react-router';
import {course,courseHref} from '../learning/courses/catalog';
import {contentById,contentHref,subjectById,taxonomy,topicKey,topicOf,topicConceptEdges} from '../catalog/taxonomy';
import {TopicList} from './TopicList';
import {plain,SitePage,UnitList} from '../unit/site/cards';
import {AppLink,useSay} from './ui';
import NotFound from './NotFound';

export default function Topic(){
 const {subject='',topic=''}=useParams(),{say,loc}=useSay(),t=topicOf(subject,topic);
 if(!t)return <NotFound/>;
 const s=subjectById(subject)!,items=taxonomy.content.filter(c=>c.subject===subject&&c.topic===topic);
 const own=new Set(items.map(c=>c.activityId).filter(Boolean)),edges=topicConceptEdges(subject,topic);
 const prereq=edges.filter(e=>own.has(e.to)&&!own.has(e.from)&&(e.kind==='prerequisite'||e.kind==='mathematical-foundation')),related=edges.filter(e=>!prereq.includes(e)).map(e=>own.has(e.from)?e.to:e.from).filter(id=>!own.has(id));
 const first=(t.prerequisites??[]).map(k=>taxonomy.topics.find(x=>topicKey(x)===k)!),next=taxonomy.topics.filter(x=>x.prerequisites?.includes(topicKey(t)));
 const linkTo=(id:string)=>{const c=course(id),known=contentById(id);return c?<li key={id}><AppLink to={known&&contentHref(known)||courseHref(c)}>{loc(c.name)}</AppLink></li>:null;};
 const says=plain.topics[topicKey(t)],linked=first.length+next.length+prereq.length+related.length>0;
 return <SitePage title={loc(t.name)} lead={<>{says&&loc(says)} <AppLink to={`/catalog/${s.id}`}>{loc(s.name)}</AppLink>{t.availability==='coming-soon'&&<> · {say('Coming soon','即将推出')}</>}</>}>
  <section className="u-domain" aria-label={say('Units','单元')}><h2>{say('Units','单元')}</h2><UnitList items={items} empty={say('Nothing here yet.','这里还没有内容。')}/></section>
  {linked&&<section className="u-domain" aria-label={say('Before and after','学之前，学之后')}>
   {first.length>0&&<><h2>{say('Helpful to know first','最好先学')}</h2><TopicList topics={first}/></>}
   {next.length>0&&<><h2>{say('Leads to','学完可以继续')}</h2><TopicList topics={next}/></>}
   {prereq.length>0&&<><h2>{say('Helpful units first','最好先看这些单元')}</h2><ul className="u-plain">{[...new Set(prereq.map(e=>e.from))].map(linkTo)}</ul></>}
   {related.length>0&&<><h2>{say('Related units','相关单元')}</h2><ul className="u-plain">{[...new Set(related)].map(linkTo)}</ul></>}
   <p className="u-muted">{say('These are suggestions. You can start anywhere.','这些只是建议，从哪里开始都可以。')} <AppLink to={`/catalog?view=map&topic=${topicKey(t)}`}>{say('See this topic on the map','在关系图中查看')}</AppLink></p>
  </section>}
 </SitePage>;
}
