import {lazy,Suspense} from 'react';
import {Navigate,useParams} from 'react-router';
import {filterContent,subjectById,contentById,contentName,type Kind} from '../catalog/taxonomy';
import {contentRedirect} from '../app/routes/content';
import {SitePage,UnitList} from '../unit/site/cards';
import {AppLink,Page,useSay} from './ui';
import NotFound from './NotFound';
const LessonRoute=lazy(()=>import('../interactive/LessonRoute'));
const UnitRoute=lazy(()=>import('../unit/player/UnitRoute'));
const LabRoute=lazy(()=>import('../lab/LabRoute'));

function Hub({kind}:{kind:'interactive'|'experiment'}){
 const {say,loc,lang}=useSay(),items=filterContent({kind},lang),subjects=[...new Set(items.map(i=>i.subject))];
 return <SitePage title={kind==='interactive'?say('Interactive lessons','交互式学习'):say('Experiments','实验')}
  lead={kind==='interactive'?say('Predict, try it, get feedback, then read the short explanation.','先预测、再动手、看反馈，最后读简短讲解。'):say('Run real simulations: change the setup, measure, and record what you find.','运行真实的模拟：调整装置、测量并记录发现。')}>
  {subjects.map(s=><section className="u-domain" key={s} aria-label={loc(subjectById(s)!.name)}><h2>{loc(subjectById(s)!.name)}</h2><UnitList items={items.filter(i=>i.subject===s)}/></section>)}
 </SitePage>;
}
export const InteractiveHub=()=> <Hub kind="interactive"/>;
export const ExperimentHub=()=> <Hub kind="experiment"/>;

export function ContentRoute({kind}:{kind:Kind&('interactive'|'experiment')}){
 const {id}=useParams(),{say,loc}=useSay(),r=contentRedirect(kind,id);
 if(!r)return <NotFound/>;
 if('href' in r)return <Navigate to={r.href} replace/>;
 if('unit' in r)return <Suspense fallback={<div className="m6-loading"><p role="status">{say('Loading…','正在加载…')}</p></div>}><UnitRoute id={r.unit}/></Suspense>;
 if('lab' in r)return <Suspense fallback={<div className="m6-loading"><p role="status">{say('Loading experiment…','正在加载实验…')}</p></div>}><LabRoute id={r.lab} loading={say('Loading experiment…','正在加载实验…')}/></Suspense>;
 if('lesson' in r)return <Suspense fallback={<div className="m6-loading"><p role="status">{say('Loading lesson…','正在加载课程…')}</p></div>}><LessonRoute id={r.lesson}/></Suspense>;
 const c=contentById(r.id)!;
 return <Page title={loc(contentName(c))} lead={<span className="m6-badge">{say('Coming soon','即将推出')}{c.plannedMilestone?` · ${c.plannedMilestone}`:''}</span>}>
  <p>{say('This is planned and not built yet. Nothing here is a working lesson.','该内容已列入计划，但尚未实现，这里还不是可用的课程。')}</p>
  <p><AppLink to={kind==='interactive'?'/interactive':'/experiment'}>{say('See what is available now','查看当前可用内容')}</AppLink> · <AppLink to={`/catalog/${c.subject}`}>{loc(subjectById(c.subject)!.name)}</AppLink></p>
 </Page>;
}
