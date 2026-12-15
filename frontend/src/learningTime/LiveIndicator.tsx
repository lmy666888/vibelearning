import {usePreferences} from '../settings/preferences';
import {AppLink,useSay} from '../pages/ui';
import {formatDuration} from './aggregate';
import './learningTime.css';
import {useLearningTime,useTrackerStatus} from './runtime';

/** Workspace-bar chip: today's effective time and whether this tab is counting right now. */
export function LiveIndicator(){
 const {say,lang}=useSay(),goal=usePreferences(p=>p.dailyGoalMinutes),view=useLearningTime(goal),{state}=useTrackerStatus();
 const ms=view?.summary.todayMs??0;
 const why:Record<string,string>={counting:say('counting','计时中'),idle:say('paused: no recent activity','已暂停：近期无操作'),hidden:say('paused: tab in background','已暂停：标签页在后台'),unfocused:say('paused: window not focused','已暂停：窗口未聚焦'),follower:say('another tab is counting','由另一个标签页计时'),'no-context':say('not a learning page','非学习页面')};
 return <AppLink to="/me" className="lt-live" data-state={state} data-testid="learning-time-live" data-ms={Math.round(ms)}
  aria-label={say(`Learning time today: ${formatDuration(ms,lang)}, ${why[state]}. Open My learning.`,`今日学习时长：${formatDuration(ms,lang)}，${why[state]}。打开我的学习。`)}
  title={why[state]}><i aria-hidden="true"/>{formatDuration(ms,lang)}</AppLink>;
}
