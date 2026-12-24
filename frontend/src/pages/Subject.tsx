import {useParams} from 'react-router';
import {subjectById,taxonomy,topicHref,topicKey} from '../catalog/taxonomy';
import {plannedMLCourses} from '../platform/extensionCurriculum';
import {course} from '../learning/courses/catalog';
import {plain,SitePage,UnitList} from '../unit/site/cards';
import {AppLink,useSay} from './ui';
import NotFound from './NotFound';

/** One subject: its topics, each with a plain sentence and its units. */
export default function SubjectPage(){
 const {subject=''}=useParams(),{say,loc}=useSay(),s=subjectById(subject);
 if(!s)return <NotFound/>;
 const own=taxonomy.topics.filter(t=>t.subject===s.id),ready=own.filter(t=>t.availability==='available'),later=own.filter(t=>t.availability!=='available'),line=plain.subjects[s.id],planned=s.legacyLab==='ml'?plannedMLCourses.filter(c=>!course(c.id)):[];
 return <SitePage title={loc(s.name)} lead={<>{line&&loc(line)} <AppLink to="/catalog">{say('All subjects','全部科目')}</AppLink></>}>
  {ready.map(t=>{const says=plain.topics[topicKey(t)];return <section className="u-domain" key={t.id} aria-label={loc(t.name)} data-topic={topicKey(t)}><h2><AppLink to={topicHref(t)}>{loc(t.name)}</AppLink></h2>{says&&<p className="u-muted">{loc(says)}</p>}<UnitList items={taxonomy.content.filter(c=>c.subject===s.id&&c.topic===t.id)}/></section>;})}
  {s.legacyLab&&<section className="u-domain"><h2>{say('Try things freely','自由动手')}</h2><ul className="u-subjects"><li><AppLink to={`/?demo=local&lab=${s.legacyLab}&open=lab`}><b>{say('Free lab','自由实验台')}</b><span>{say('All tools of this subject on one screen, without steps.','本科目的全部工具放在一屏，没有步骤。')}</span></AppLink></li></ul></section>}
  {(later.length>0||planned.length>0||!own.length)&&<section className="u-domain"><h2>{say('Coming soon','即将推出')}</h2><ul className="u-plain">{!own.length&&<li>{say('Nothing here yet.','这里还没有内容。')}</li>}{later.map(t=><li key={t.id}><AppLink to={topicHref(t)}>{loc(t.name)}</AppLink></li>)}{planned.map(c=><li key={c.id}>{loc(c.name)}</li>)}</ul></section>}
 </SitePage>;
}
