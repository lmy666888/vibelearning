import {topicHref,topicKey,taxonomy,type Topic} from '../catalog/taxonomy';
import {AppLink,useSay} from './ui';
import './catalog.css';

/** Topic links that always say whether something can be learned there today. */
export function TopicList({topics,ordered=false}:{topics:readonly Topic[];ordered?:boolean}){
 const {say,loc}=useSay(),List=ordered?'ol':'ul';
 return <List className="cat-topics">{topics.map(t=>{const n=taxonomy.content.filter(c=>c.subject===t.subject&&c.topic===t.id&&c.availability==='available').length;
  return <li key={topicKey(t)} data-topic={topicKey(t)} data-availability={t.availability}><AppLink to={topicHref(t)}>{loc(t.name)}</AppLink> <small>{n?say(`${n} item${n===1?'':'s'}`,`${n} 个内容`):say('Coming soon','即将推出')}</small></li>;})}</List>;
}
