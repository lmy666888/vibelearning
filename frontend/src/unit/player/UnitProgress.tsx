import {useEffect,useState} from 'react';
import {useNavigate,useParams} from 'react-router';
import {useStore} from 'zustand';
import {accountStore} from '../../account/state';
import {contentById,contentHref} from '../../catalog/taxonomy';
import {formatDuration} from '../../learningTime/aggregate';
import {exportLearningTime,scopeOf} from '../../learningTime/runtime';
import NotFound from '../../pages/NotFound';
import {AppLink,useSay} from '../../pages/ui';
import {downloadText} from '../../lab/bench/report';
import {readLog} from '../../review/evidence';
import {reasonText} from '../../review/text';
import {Readout,stepName} from '../ui';
import {hasUnit} from '../units/ids';
import {unitLoaders} from '../units';
import type {Unit} from '../contract';
import {openRecord,saveUnit} from './progress';
import {readReports,REPORTS_KEY} from './Report';
import {nextReview,stateOf} from './review';

/** Everything recorded about one unit, in one place, with a copy to keep and a way to delete it. */
export default function UnitProgress(){const {id=''}=useParams();return hasUnit(id)?<Loaded key={id} id={id}/>:<NotFound/>;}
function Loaded({id}:{id:string}){
 const {say,loc,lang}=useSay(),go=useNavigate(),scope=scopeOf(useStore(accountStore,s=>s.account)),[unit,setUnit]=useState<Unit|null>(null),[ms,setMs]=useState(0),[revision,setRevision]=useState(0),[asked,setAsked]=useState(false),[done,setDone]=useState(false);
 useEffect(()=>{let live=true;unitLoaders[id]().then(m=>{if(live)setUnit(m.unit);},e=>{if(live)setUnit(()=>{throw e;});});/* shown by the error page */return()=>{live=false;};},[id]);
 useEffect(()=>{let live=true;void exportLearningTime(scope).then(all=>{if(live)setMs(all.filter(s=>s.activityId===id).reduce((a,s)=>a+s.activeMs,0));}).catch(()=>{});return()=>{live=false;};},[id,scope]);
 if(!unit)return <main className="u-flow" id="demo-main"><p role="status">{say('Loading…','正在加载…')}</p></main>;
 const rec=openRecord(unit,scope),questions=unit.steps.flatMap(s=>(s.kind==='predict'?[]:s.questions??[]).map(q=>({q,a:rec.answers[q.id]}))).filter(x=>x.a),right=questions.filter(x=>x.a.correct).length;
 const state=stateOf(id,scope),next=nextReview(state,Date.now()),passed=unit.steps.filter(s=>rec.finished.includes(s.id)).length,href=contentHref(contentById(id)!)!;
 const result=(a:(typeof questions)[number]['a'])=>!a.correct?say('Not yet','还没答对'):a.hints?say('Correct, with a hint','看提示后答对'):a.firstTry?say('Correct at once','一次答对'):say(`Correct after ${a.attempts} tries`,`试了 ${a.attempts} 次后答对`);
 const save=()=>downloadText(`${id}-progress.json`,JSON.stringify({version:1,kind:'vibelearning-unit-progress',unit:id,exportedAt:new Date().toISOString(),record:rec,learningEvents:readLog(scope).filter(e=>e.payload.contentId===id),activeMs:ms,reports:readReports().filter(r=>r.unit===id)},null,2));
 const clear=()=>{saveUnit(scope,id,null);try{localStorage.setItem(REPORTS_KEY,JSON.stringify(readReports().filter(r=>r.unit!==id)));}catch{/* nothing stored */}setAsked(false);setDone(true);setRevision(revision+1);};
 return <main className="u-flow" id="demo-main" tabIndex={-1} key={revision}><div className="u-column">
  <h1>{say(`Me: ${loc(unit.title)}`,`我的：${loc(unit.title)}`)}</h1>{done&&<p role="status">{say('Cleared. This unit starts from the beginning.','已清除，本单元会从头开始。')}</p>}
  <Readout items={[{id:'s',label:say('Steps finished','完成步骤'),value:`${passed} / ${unit.steps.length}`},{id:'a',label:say('Answered correctly','答对'),value:questions.length?say(`${right} of ${questions.length}`,`${questions.length} 题中 ${right} 题`):say('No answers yet','还没有答题')},{id:'t',label:say('Time spent','用时'),value:formatDuration(ms,lang)},{id:'r',label:say('Next review','下次复习'),value:!next?say('Not planned yet','还没有安排'):next.at<=Date.now()?say('Now','现在'):new Date(next.at).toLocaleDateString(lang,{month:'long',day:'numeric'})}]}/>
  {next?.reason&&<p className="u-muted">{reasonText(next.reason,lang)}</p>}
  {questions.length>0&&<section className="u-domain"><h3>{say('Your answers','你的作答')}</h3><table className="u-table"><thead><tr><th scope="col">{say('Question','题目')}</th><th scope="col">{say('Result','结果')}</th></tr></thead><tbody>{questions.map(({q,a})=><tr key={q.id}><td>{loc(q.prompt)}</td><td>{result(a)}</td></tr>)}</tbody></table></section>}
  <section className="u-domain"><h3>{say('Steps','步骤')}</h3><ul className="u-learned">{unit.steps.map(s=><li key={s.id} data-open={!rec.finished.includes(s.id)||undefined}>{stepName(s.kind,say)}{!rec.finished.includes(s.id)&&<span className="u-muted">{say(' (not yet)','（还没做）')}</span>}</li>)}</ul></section>
  <div className="u-row"><AppLink className="u-button" to={href}>{rec.visited.length>1?say('Continue learning','继续学习'):say('Start','开始')}</AppLink><button className="u-button" onClick={save}>{say('Save a copy','导出记录')}</button><button className="u-button" onClick={()=>setAsked(true)}>{say('Clear this unit','清除本单元记录')}</button></div>
  {asked&&<section className="u-feedback" data-tone="wrong" role="alertdialog" aria-label={say('Clear this unit','清除本单元记录')}><p>{say('Your place, answers and reports for this unit will be deleted from this browser. This cannot be undone. Your review schedule stays.','本单元的进度、作答和错误报告会从这个浏览器删除，无法恢复。复习安排会保留。')}</p><div className="u-row"><button className="u-button" onClick={clear}>{say('Delete','删除')}</button><button className="u-button" onClick={()=>setAsked(false)}>{say('Keep it','不删除')}</button></div></section>}
  <p className="u-muted">{say('Saved in this browser.','记录保存在这个浏览器里。')} <button className="u-link" onClick={()=>go('/me')}>{say('All my learning','查看全部学习记录')}</button></p>
 </div></main>;
}
