import {discovery,topicByKey} from '../catalog/discovery';
import {TopicList} from './TopicList';
import {useSay} from './ui';

export default function LearningPaths(){
 const {say,loc}=useSay();
 return <><p className="m6-note">{say('Suggested orders, not requirements. A topic marked “Coming soon” has nothing to open yet.','这是建议的学习顺序，不是硬性要求。标为“即将推出”的主题目前还没有内容。')}</p>
  <div className="cat-paths">{discovery.paths.map(p=>{const topics=p.topics.map(k=>topicByKey(k)!),ready=topics.filter(t=>t.availability==='available').length;
   return <section key={p.id} className="cat-path" aria-label={loc(p.name)} data-path={p.id}><h2>{loc(p.name)}</h2><p>{loc(p.description)}</p><p className="m6-count">{say(`${ready} of ${topics.length} topics have content now`,`${topics.length} 个主题中，${ready} 个已有内容`)}</p><TopicList topics={topics} ordered/>{p.note&&<p className="m6-note">{loc(p.note)}</p>}</section>;})}</div></>;
}
