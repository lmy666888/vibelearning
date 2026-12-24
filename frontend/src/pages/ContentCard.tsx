import {contentHref,contentName,subjectById,topicOf,topicHref,taxonomy,type ContentEntry} from '../catalog/taxonomy';
import {AppLink,useSay} from './ui';
import {ReviewStatus} from './ReviewStatus';

const kindIcon={interactive:'◇',experiment:'⚗',practice:'✎',review:'↻'} as const;
export function ContentCard({c}:{c:ContentEntry}){
 const {say,loc}=useSay(),s=subjectById(c.subject)!,t=topicOf(c.subject,c.topic)!,href=contentHref(c),stage=taxonomy.stages.find(x=>x.id===c.stage)!;
 const kind={interactive:say('Interactive','交互'),experiment:say('Experiment','实验'),practice:say('Practice','练习'),review:say('Review','复习')}[c.kind];
 return <article className="m6-card" data-availability={c.availability} data-subject={c.subject} data-testid={`content-${c.id}`}>
  <p className="m6-meta"><span className="m6-subject-dot" style={{background:`var(--subject-${c.subject},var(--accent))`}} aria-hidden="true"/>{loc(s.name)} · {loc(stage.name)} · <span aria-hidden="true">{kindIcon[c.kind]}</span> {kind}</p>
  <h3>{href?<AppLink to={href}>{loc(contentName(c))}</AppLink>:loc(contentName(c))}</h3>
  <p className="m6-topic"><AppLink to={topicHref(t)}>{loc(t.name)}</AppLink></p>
  {c.availability==='available'&&<ReviewStatus c={c}/>}
  {c.availability==='coming-soon'&&<p className="m6-badge">{say('Coming soon','即将推出')}{c.plannedMilestone?` · ${c.plannedMilestone}`:''}</p>}
 </article>;
}
export function CardGrid({items,empty}:{items:readonly ContentEntry[];empty?:string}){
 const {say}=useSay();
 if(!items.length)return <p role="status">{empty??say('Nothing matches these filters.','没有符合筛选条件的内容。')}</p>;
 return <div className="m6-grid">{items.map(c=><ContentCard key={c.id} c={c}/>)}</div>;
}
