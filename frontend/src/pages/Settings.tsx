import {STATIC} from '../deployment';
import {StaticNotice,StaticPrivacy} from '../static/StaticNotice';
import {taxonomy} from '../catalog/taxonomy';
import {useLanguageStore,type Language} from '../stores/languageStore';
import {GOAL_MINUTES,usePreferences,type MotionPref,type ThemePref} from '../settings/preferences';
import {Page,useSay} from './ui';

export default function Settings(){
 const {say,loc}=useSay(),p=usePreferences(),{language,setLanguage}=useLanguageStore();
 const toggle=(id:string)=>p.update({interests:p.interests.includes(id)?p.interests.filter(x=>x!==id):[...p.interests,id]});
 return <Page title={say('Settings','设置')} lead={say('Stored only in this browser.','仅保存在本浏览器中。')}>
  <form className="m6-form" onSubmit={e=>e.preventDefault()}>
   <label>{say('Level','学段')}<select value={p.stage??''} onChange={e=>p.update({stage:(e.target.value||null) as never})}><option value="">{say('Not set','未设置')}</option>{taxonomy.stages.map(s=><option key={s.id} value={s.id}>{loc(s.name)}</option>)}</select></label>
   <fieldset><legend>{say('Interests','感兴趣的方向')}</legend><div className="m6-chips">{taxonomy.subjects.map(s=><label key={s.id} className="m6-check"><input type="checkbox" checked={p.interests.includes(s.id)} onChange={()=>toggle(s.id)}/>{loc(s.name)}</label>)}</div></fieldset>
   <fieldset><legend>{say('Goal','目标')}</legend>
    <label className="m6-check"><input type="radio" name="goal" checked={p.goal==='daily'} onChange={()=>p.update({goal:'daily'})}/>{say('Steady daily learning','日常学习')}</label>
    <label className="m6-check"><input type="radio" name="goal" checked={p.goal==='exam'} onChange={()=>p.update({goal:'exam'})}/>{say('Preparing for an exam','备考')}</label>
    {p.goal==='exam'&&<label>{say('Exam date','考试日期')}<input type="date" value={p.examDate??''} onChange={e=>p.update({examDate:e.target.value||null})}/></label>}
    <p className="m6-note">{say('Your exam date reorders the review queue: what you would have forgotten by then comes first.','考试日期会影响复习队列的排序：到考试时可能会忘的内容排在前面。')}</p>
   </fieldset>
   <label>{say('Daily learning goal','每日学习目标')}<select value={p.dailyGoalMinutes} onChange={e=>p.update({dailyGoalMinutes:Number(e.target.value)})}>{GOAL_MINUTES.map(m=><option key={m} value={m}>{say(`${m} minutes`,`${m} 分钟`)}</option>)}</select></label>
   <label>{say('Language','语言')}<select value={language} onChange={e=>setLanguage(e.target.value as Language)}><option value="en">English</option><option value="zh-CN">简体中文</option></select></label>
   <label>{say('Theme','主题')}<select value={p.theme} onChange={e=>p.update({theme:e.target.value as ThemePref})}><option value="dark">{say('Dark','深色')}</option><option value="light">{say('Light','浅色')}</option></select><small>{say('Code editors, 3D scenes and graph canvases stay dark in both themes.','代码编辑器、3D 场景和函数图画布在两种主题下都保持深色。')}</small></label>
   <label>{say('Motion','动效')}<select value={p.motion} onChange={e=>p.update({motion:e.target.value as MotionPref})}><option value="system">{say('Follow system setting','跟随系统')}</option><option value="reduce">{say('Reduce motion','减少动效')}</option><option value="full">{say('Full motion','完整动效')}</option></select></label>
   <label className="m6-check"><input type="checkbox" checked={p.tips} onChange={e=>p.update({tips:e.target.checked,tipsSeen:[]})}/>{say('Show short tips in the two starter units','在两个入门单元里显示小提示')}</label>
   <button type="button" onClick={()=>p.update({onboarded:false})}>{say('Show the welcome guide again','重新显示新手引导')}</button>
  </form>
  {STATIC&&<section aria-labelledby="static-privacy-h"><h2 id="static-privacy-h">{say('Privacy','隐私说明')}</h2><StaticNotice/><StaticPrivacy/></section>}
 </Page>;
}
