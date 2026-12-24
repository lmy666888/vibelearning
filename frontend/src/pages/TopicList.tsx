import {topicHref,topicKey,taxonomy,type Topic} from '../catalog/taxonomy';
import {plain} from '../unit/site/cards';
import {AppLink,useSay} from './ui';

/** Topic links that always say whether something can be learned there today. */
export function TopicList({topics,ordered=false}:{topics:readonly Topic[];ordered?:boolean}){
 const {say,loc}=useSay(),List=ordered?'ol':'ul';
 return <List className={ordered?"u-subjects u-route":"u-subjects"}>{topics.map(t=>{const n=taxonomy.content.filter(c=>c.subject===t.subject&&c.topic===t.id&&c.availability==='available').length,line=plain.topics[topicKey(t)];
  return <li key={topicKey(t)} data-topic={topicKey(t)} data-availability={t.availability}><AppLink to={topicHref(t)}><b>{loc(t.name)}</b>{line&&!ordered&&<span>{loc(line)}</span>}<small>{n?say(`${n} unit${n===1?'':'s'}`,`${n} 个单元`):say('Coming soon','即将推出')}</small></AppLink></li>;})}</List>;
}
