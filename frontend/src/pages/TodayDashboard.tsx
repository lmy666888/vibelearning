import type {ReactNode} from 'react';
import {contentById,contentHref,contentName,subjectById,taxonomy,type ContentEntry,type Kind} from '../catalog/taxonomy';
import {currentScope,readLog} from '../review/evidence';
import {formatDuration} from '../learningTime/aggregate';
import {GoalRing,SubjectBars,streakText} from '../learningTime/components';
import {learningTimeConfig} from '../learningTime/config';
import {useLearningTime} from '../learningTime/runtime';
import {daysUntil,usePreferences} from '../settings/preferences';
import {activityLabel} from './MyLearning';
import {AppLink,useSay} from './ui';
import {ReviewSummary} from '../review/ReturnPanel';

/** Best available item of a kind for the learner's level/interests, skipping what they studied recently. */
export function recommend(kind:Kind,stage:string|null,interests:readonly string[],recent:readonly string[]):{entry:ContentEntry;matched:boolean}|null{
 const pool=taxonomy.content.filter(c=>c.kind===kind&&c.availability==='available'&&!recent.includes(c.activityId!));
 const score=(c:ContentEntry)=>(interests.includes(c.subject)?2:0)+(stage&&c.stage===stage?1:0);
 const best=[...pool].sort((a,b)=>score(b)-score(a))[0];
 return best?{entry:best,matched:score(best)>0}:null;
}
function Card({title,to,children,testId}:{title:string;to:string;children:ReactNode;testId:string}){
 return <article className="today-card" data-testid={testId}><h2><AppLink to={to}>{title}</AppLink></h2>{children}</article>;
}

/** Signed-in home: every card is a summary that links to the page that owns it. */
export default function TodayDashboard(){
 const {say,lang,loc}=useSay(),p=usePreferences(),view=useLearningTime(p.dailyGoalMinutes);
 if(!view)return <main className="m6-page" id="demo-main"><div className="m6-loading"><p role="status">{say('Loading your day…','正在读取今天的学习…')}</p></div></main>;
 const {summary,recent}=view,last=recent.find(s=>s.activityId)??recent[0],lastLabel=last?activityLabel(last,lang):null;
 const recentIds=[...new Set(recent.map(s=>s.activityId).filter((x):x is string=>!!x))];
 const days=p.goal==='exam'&&p.examDate?daysUntil(p.examDate):null;
 // No timed segment yet (e.g. answers synced from another device): fall back to the latest learning fact.
 const latest=readLog(currentScope()).at(-1),fallbackEntry=latest?contentById(String((latest.payload as {contentId?:unknown}).contentId??'')):undefined;
 const fallback=fallbackEntry?{entry:fallbackEntry,href:contentHref(fallbackEntry)}:null;
 const pick=(kind:Kind)=>{const r=recommend(kind,p.stage,p.interests,recentIds.slice(0,5));if(!r)return <p>{say('Nothing available yet.','暂无可用内容。')}</p>;
  const href=contentHref(r.entry)!;return <><p className="today-pick"><AppLink to={href}>{loc(contentName(r.entry))}</AppLink></p><p className="m6-meta">{loc(subjectById(r.entry.subject)!.name)} · {r.matched?say('matches your level or interests','符合你的学段或兴趣'):say('a good place to start','适合入门')}</p></>;};
 return <main className="m6-page" id="demo-main" tabIndex={-1}>
  <div className="m6-page-head"><h1>{say('Today','今天')}</h1><p className="m6-lead">{say('Your learning at a glance. Each card opens its full page.','今天的学习概况，点卡片标题查看详情。')}</p></div>
  <div className="today-grid">
   <Card title={say('Today’s review','今日复习')} to="/review" testId="card-review"><ReviewSummary/></Card>
   <Card title={say('Continue learning','继续学习')} to={lastLabel?.href??fallback?.href??'/catalog'} testId="card-continue">
    {!lastLabel&&fallback?<><p className="today-pick">{fallback.href?<AppLink to={fallback.href}>{loc(contentName(fallback.entry))}</AppLink>:loc(contentName(fallback.entry))}</p><p className="m6-meta">{loc(subjectById(fallback.entry.subject)!.name)} · {say('your latest answer','最近一次作答')}</p></>
    :lastLabel?<><p className="today-pick">{lastLabel.href?<AppLink to={lastLabel.href}>{lastLabel.name}</AppLink>:lastLabel.name}</p><p className="m6-meta">{lastLabel.subject} · {say('last studied','上次学习')} {last!.day}</p></>
     :<p>{say('Nothing studied yet. Pick a lesson in the catalog.','还没有学习记录，去目录挑一门课吧。')}</p>}
   </Card>
   <Card title={say('Learning time','学习时长')} to="/me" testId="card-time">
    <div className="today-time"><GoalRing todayMs={summary.todayMs} goalMs={summary.goalMs} lang={lang} size={84}/>
     <dl><dt>{say('Today','今天')}</dt><dd data-testid="today-ms" data-ms={summary.todayMs}>{formatDuration(summary.todayMs,lang)}</dd><dt>{say('This week','本周')}</dt><dd data-ms={summary.weekMs}>{formatDuration(summary.weekMs,lang)}</dd></dl></div>
   </Card>
   <Card title={say('Streak','连续学习')} to="/me" testId="card-streak">
    <p className="today-big" data-state={summary.streak.state}>{summary.streak.state==='broken'||summary.streak.state==='none'?say('Start today','从今天开始'):say(`${summary.streak.current} day${summary.streak.current===1?'':'s'}`,`${summary.streak.current} 天`)}</p>
    <p>{streakText(summary.streak,lang,learningTimeConfig.streakMinMs/60_000)}</p>
   </Card>
   <Card title={say('Exam countdown','考试倒计时')} to="/settings" testId="card-exam">
    {days===null?<p>{say('No exam date set. Add one in Settings if you are preparing for an exam.','尚未设置考试日期。如在备考，可在设置中添加。')}</p>
     :<><p className="today-big">{days>0?say(`${days} day${days===1?'':'s'}`,`${days} 天`):days===0?say('Today','就是今天'):say('Passed','已结束')}</p><p className="m6-meta">{p.examDate}</p></>}
   </Card>
   <Card title={say('Recommended interactive','推荐交互课程')} to="/interactive" testId="card-interactive">{pick('interactive')}</Card>
   <Card title={say('Recommended experiment','推荐实验')} to="/experiment" testId="card-experiment">{pick('experiment')}</Card>
   <Card title={say('This week by subject','本周学科分布')} to="/me" testId="card-subjects">
    <SubjectBars rows={summary.weekBySubject.slice(0,5)} lang={lang} empty={say('No time recorded this week yet.','本周还没有学习记录。')}/>
   </Card>
  </div>
 </main>;
}
