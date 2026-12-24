import {useState} from 'react';
import {useStore} from 'zustand';
import {STATIC} from '../deployment';
import {StaticAccountNote} from '../static/StaticNotice';
import {accountStore} from '../account/state';
import {AccountRecords} from '../account/Dashboard';
import {ImportLocal} from '../review/ImportPanel';
import {ShadowView} from '../review/ShadowView';
import {contentHref,contentName,subjectById,taxonomy} from '../catalog/taxonomy';
const lessonById=(id:string)=>taxonomy.content.find(c=>c.id===id&&!!c.player);
import {formatDuration} from '../learningTime/aggregate';
import {GoalRing,Heatmap,StatTile,SubjectBars,streakText} from '../learningTime/components';
import {learningTimeConfig} from '../learningTime/config';
import {clearLearningTime,exportLearningTime,scopeOf,useLearningTime} from '../learningTime/runtime';
import type {Segment} from '../learningTime/engine';
import {usePreferences} from '../settings/preferences';
import {LocalLearningReview} from '../learning/courses/CourseOutline';
import {MyUnits} from '../unit/site/cards';
import {AppLink,Page,useSay} from './ui';

const byActivity=new Map(taxonomy.content.filter(c=>c.activityId).map(c=>[c.activityId!,c]));
export function activityLabel(s:Pick<Segment,'activityId'|'subjectId'>,lang:'en'|'zh-CN'){
 const c=s.activityId?byActivity.get(s.activityId)??lessonById(s.activityId):undefined,subject=subjectById(s.subjectId)?.name[lang]??s.subjectId;
 return {name:c?contentName(c)[lang]:lang==='zh-CN'?`${subject}实验室`:`${subject} lab`,subject,href:c?contentHref(c):null};
}
const MIN_STREAK=learningTimeConfig.streakMinMs/60_000;

export default function MyLearning(){
 const {say,lang}=useSay(),goal=usePreferences(p=>p.dailyGoalMinutes),account=useStore(accountStore,s=>s.account),view=useLearningTime(goal);
 const [range,setRange]=useState<'week'|'all'>('week'),[message,setMessage]=useState('');
 const scope=scopeOf(account);
 async function download(){
  const segments=await exportLearningTime(scope),blob=new Blob([JSON.stringify({version:1,kind:'vibelearning-learning-time',scope:account?'account':'anonymous',exportedAt:new Date().toISOString(),segments},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='vibelearning-learning-time.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 async function erase(){
  if(!confirm(say('Delete the learning time recorded in this browser? This cannot be undone.','删除本浏览器记录的学习时长？此操作无法撤销。')))return;
  try{await clearLearningTime(scope);setMessage(say('Learning time deleted from this browser.','已从本浏览器删除学习时长。'));}catch{setMessage(say('Deletion failed. Nothing was changed.','删除失败，数据未改变。'));}
 }
 const lead=STATIC?say('Everything here is saved only in this browser.','这里的记录只保存在本浏览器。'):account?say('Learning time is counted in this browser and uploaded to your account (events v3), where it feeds your daily activity and review queue.','学习时长在本浏览器计时，并上传到你的账号（事件 v3），用于每日学习统计和复习队列。')
  :say('Learning time is saved only in this browser. It is uploaded only if you sign in and choose to import it.','学习时长仅保存在本浏览器。只有你登录后主动选择导入，才会上传。');
 return <Page title={say('My Learning','我的')} lead={lead}>
  <MyUnits/>
  {STATIC?<StaticAccountNote/>:<ImportLocal/>}
  {!view?<div className="m6-loading"><p role="status">{say('Loading learning time…','正在读取学习时长…')}</p></div>:<>
   {!view.durable&&<p className="m6-badge" role="note">{say('This browser blocks local storage (private mode?). Time is kept only until this tab closes.','本浏览器禁用了本地存储（可能是隐私模式），时长只保留到关闭标签页。')}</p>}
   <section className="lt-overview" aria-labelledby="lt-today-h">
    <h2 id="lt-today-h">{say('Today','今天')}</h2>
    <div className="lt-overview-grid">
     <GoalRing todayMs={view.summary.todayMs} goalMs={view.summary.goalMs} lang={lang}/>
     <div className="lt-stats">
      <StatTile label={say('Today','今天')} ms={view.summary.todayMs} lang={lang} testId="lt-today" sub={say(`Goal ${goal} min`,`目标 ${goal} 分钟`)}/>
      <StatTile label={say('This week','本周')} ms={view.summary.weekMs} lang={lang} testId="lt-week" sub={say('Since Monday','从周一起')}/>
      <StatTile label={say('All time','累计')} ms={view.summary.totalMs} lang={lang} testId="lt-total" sub={say(`${view.summary.activeDays} active days`,`共 ${view.summary.activeDays} 天`)}/>
     </div>
     <p className="lt-streak" data-testid="lt-streak" data-state={view.summary.streak.state} data-current={view.summary.streak.current}>
      <strong>{view.summary.streak.state==='broken'?say('New start','重新开始'):view.summary.streak.state==='none'?say('No streak yet','尚无连续记录'):say(`${view.summary.streak.current} day${view.summary.streak.current===1?'':'s'} in a row`,`连续 ${view.summary.streak.current} 天`)}</strong>
      {streakText(view.summary.streak,lang,MIN_STREAK)}{view.summary.streak.longest>1&&<small>{say(`Longest: ${view.summary.streak.longest} days`,`最长：${view.summary.streak.longest} 天`)}</small>}
     </p>
    </div>
    <p className="m6-note"><AppLink to="/settings">{say('Change the daily goal','修改每日目标')}</AppLink></p>
   </section>
   <section aria-labelledby="lt-year-h"><h2 id="lt-year-h">{say('Last 12 months','过去 12 个月')}</h2>
    <Heatmap weeks={view.summary.heatmap} lang={lang} summary={say(`${view.summary.activeDays} active days, ${formatDuration(view.summary.totalMs,lang)} in total${view.summary.bestDay?`; best day ${view.summary.bestDay.day} (${formatDuration(view.summary.bestDay.ms,lang)})`:''}.`,`共 ${view.summary.activeDays} 天有学习，合计 ${formatDuration(view.summary.totalMs,lang)}${view.summary.bestDay?`；最多的一天是 ${view.summary.bestDay.day}（${formatDuration(view.summary.bestDay.ms,lang)}）`:''}。`)}/>
   </section>
   <section aria-labelledby="lt-subject-h"><div className="m6-row"><h2 id="lt-subject-h">{say('By subject','按学科')}</h2>
    <div className="m6-chips" role="group" aria-label={say('Period','时间范围')}><button aria-pressed={range==='week'} onClick={()=>setRange('week')}>{say('This week','本周')}</button><button aria-pressed={range==='all'} onClick={()=>setRange('all')}>{say('All time','累计')}</button></div></div>
    <SubjectBars rows={range==='week'?view.summary.weekBySubject:view.summary.allBySubject} lang={lang} empty={say('Nothing recorded for this period yet.','这段时间还没有记录。')}/>
   </section>
   <section aria-labelledby="lt-recent-h"><h2 id="lt-recent-h">{say('Recent sessions','最近的学习')}</h2>
    {view.recent.length?<ul className="lt-recent">{view.recent.slice(0,10).map(s=>{const a=activityLabel(s,lang);return <li key={s.id}>
     <span>{a.href?<AppLink to={a.href}>{a.name}</AppLink>:a.name}<small>{a.subject} · {s.day} {new Date(s.startedAt).toLocaleTimeString(lang,{hour:'2-digit',minute:'2-digit'})}</small></span>
     <span className="lt-bar-value">{formatDuration(s.activeMs,lang)}</span></li>;})}</ul>
     :<p>{say('No learning time yet. Open any lesson or experiment; time counts while you work in it.','还没有学习时长。打开任意课程或实验，操作时就会计时。')} <AppLink to="/catalog">{say('Browse the catalog','浏览目录')}</AppLink></p>}
   </section>
   <details className="lt-how"><summary>{say('How learning time is counted','学习时长如何计算')}</summary>
    <ul>
     <li>{say('Only lesson and lab pages count — not the catalog, settings or this page.','只计算课程和实验页面，目录、设置和本页不计时。')}</li>
     <li>{say('The tab must be visible and focused, and you must have used the mouse, keyboard, touch or scroll within the last minute.','标签页需可见并处于焦点，且最近 1 分钟内有鼠标、键盘、触摸或滚动操作。')}</li>
     <li>{say('With several tabs open, only the one you used last counts.','打开多个标签页时，只有最近使用的那个计时。')}</li>
     <li>{say(`A day joins your streak at ${MIN_STREAK} minutes. Days are counted in your time zone (${Intl.DateTimeFormat().resolvedOptions().timeZone}).`,`一天学满 ${MIN_STREAK} 分钟计入连续天数，按你的时区（${Intl.DateTimeFormat().resolvedOptions().timeZone}）划分日期。`)}</li>
     <li>{say('Time is a record of practice, not proof of mastery.','学习时长只记录练习投入，不代表掌握程度。')}</li>
    </ul>
   </details>
   <div className="m6-actions"><button onClick={()=>void download()}>{say('Save a copy of my learning time','保存一份学习时长')}</button><button onClick={()=>void erase()}>{say('Delete learning time in this browser','删除本浏览器中的学习时长')}</button></div>
   {message&&<p role="status">{message}</p>}
  </>}
  {!STATIC&&view&&<><AccountRecords/><ShadowView/></>}
  <LocalLearningReview/>
 </Page>;
}
