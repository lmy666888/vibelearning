import {LessonInstruction} from '../teaching/LessonInstruction';
import {useCallback,useEffect,useRef,useState,type ReactNode} from 'react';
import {useLocale} from '../i18n/core';
import {CourseBridge} from '../learning/courses/bridge';
import {checkModelAnswer,courseStages,type CourseDefinition,type CourseSnapshot} from '../learning/courses/contracts';
import {useAccountLearning} from './useLearning';
import {ContextTutor} from '../learningContext/ContextTutor';
/** Uses existing model snapshots and model-owned restoration; no anonymous progress import. */
export function AccountJourney({course,children}:{course:CourseDefinition;children:ReactNode}){
 const zh=useLocale()==='zh-CN',sync=useAccountLearning(course.id),p=sync.progress;
 const [snapshot,setSnapshot]=useState<CourseSnapshot|null>(null),[answer,setAnswer]=useState(''),[feedback,setFeedback]=useState(''),restored=useRef(false),started=useRef(false),[free,setFree]=useState(false);
 const publish=useCallback((s:CourseSnapshot)=>{if(s.context.activityId===course.id)setSnapshot(old=>JSON.stringify(old)===JSON.stringify(s)?old:s);else setSnapshot(null);},[course.id]);
 useEffect(()=>{if(!sync.ready||!snapshot?.restoreCheckpoint||restored.current)return;restored.current=true;
  if(Object.keys(p.checkpoint).length){try{snapshot.restoreCheckpoint(p.checkpoint);}catch{setFeedback(zh?'服务器 checkpoint 无法恢复；已保留记录。':'Server checkpoint could not be restored; records preserved.');}}
 },[sync.ready,snapshot,p.checkpoint,zh]);
 function start(){if(!snapshot?.checkpoint||!sync.ready)return;if(!started.current){if(!sync.append('lesson_started',{checkpoint:snapshot.checkpoint}))return;started.current=true;}setFree(false);}
 function move(stage:number){if(!snapshot?.checkpoint||!sync.ready)return;start();sync.append('stage_completed',{stage});setAnswer('');setFeedback('');}
 function submit(){if(!snapshot?.checkpoint)return;try{const r=checkModelAnswer(p.stage===2?snapshot.prediction:snapshot.practice,answer);setFeedback(r.correct?(zh?'本地检查正确；等待服务器确认。':'Local check correct; waiting for server acknowledgment.'):(zh?'暂未答对，请重试。':'Not correct yet. Try again.'));
  if(r.correct){start();sync.append(p.stage===2?'prediction_submitted':'practice_submitted',{answer:r.value,checkpoint:snapshot.checkpoint});}
  else sync.append(p.stage===2?'prediction_submitted':'practice_submitted',{answer:r.value,checkpoint:snapshot.checkpoint});
 }catch{setFeedback(zh?'请输入有界有限数值。':'Enter a bounded finite decimal.');}}
 const syncLabels:Record<string,string>={loading:zh?'正在读取账号记录':'Loading account records',pending:zh?'待同步（仅本机暂存）':'Pending sync (local only)',syncing:zh?'正在同步':'Syncing','server-acknowledged':zh?'已获服务器确认':'Saved to account','storage-error':zh?'本机存储失败，未安全保存':'Local storage failed; not safely saved',unavailable:zh?'服务暂不可用，请重试':'Service unavailable; retry','conflict-review':zh?'另一设备有更新，请重试并核对':'Another device updated this lesson; retry and review',blocked:zh?'记录暂不能同步，请重新登录或核对课程':'Sync blocked; sign in again or review lesson','generation-conflict':zh?'旧记录已失效，请重新登录':'Previous records invalidated; sign in again'};
 const titles=zh?['目标','概念','预测','探索','练习','总结','完成']:courseStages;
 const active=free||p.stage===3||p.stage===4;
 const nextAllowed=p.stage===2?p.prediction_correct:p.stage===3?p.explored:p.stage===4?p.practice_correct:true;
 return <CourseBridge.Provider value={{activityId:course.id,active,publish}}><section className="account-journey" data-testid="account-journey"><h1>{course.name[zh?'zh-CN':'en']}</h1>
 <p role="status" data-testid="account-sync-status" data-sync-state={sync.status}>{zh?'账号同步':'Account sync'}: {syncLabels[sync.status]??sync.status} · {zh?'待同步':'Pending'} {sync.pending}</p><p>{zh?'仅保存阶段、形成性练习和有界模型输入；不代表掌握或正式成绩。':'Stores stages, formative attempts and bounded model inputs; no mastery or official grade.'}</p>
 {sync.error&&<p role="alert">{zh?'本次记录未获服务器确认。请保留本机数据，重试同步；若账号记录已删除，请重新登录。':'This write is not server-confirmed. Preserve local data and retry; sign in again if account records were deleted.'}</p>}<button onClick={sync.retry}>{zh?'重试同步':'Retry sync'}</button><button disabled={!sync.ready} onClick={start}>{zh?'开始／继续账号课程':'Start / resume account course'}</button><button onClick={()=>setFree(!free)}>{zh?'自由探索':'Free exploration'}</button>
 <nav aria-label={zh?'账号课程阶段':'Account course stages'}>{titles.map((title,i)=><button key={i} aria-current={i===p.stage?'step':undefined} disabled={!sync.ready||i>p.stage+1||i>=3&&!p.prediction_correct||i>=4&&!p.explored||i>=5&&!p.practice_correct} onClick={()=>move(i)}>{i+1}. {title}</button>)}</nav>
 <h2>{p.stage+1}. {titles[p.stage]}</h2>{[0,1,3,4,5].includes(p.stage)&&<LessonInstruction id={course.id} stage={p.stage} context={snapshot?.context}/>}{p.stage===0&&<ul>{course.objectives.map((x,i)=><li key={i}>{x[zh?'zh-CN':'en']}</li>)}</ul>}
 {[1,5].includes(p.stage)&&<><p>{course.explanation[zh?'zh-CN':'en']}</p><p>{course.assumptions[zh?'zh-CN':'en']}</p>{snapshot&&<ContextTutor context={snapshot.context}/>}</>}
 {[2,4].includes(p.stage)&&<><p>{(p.stage===2?snapshot?.prediction:snapshot?.practice)?.prompt[zh?'zh-CN':'en']}</p><label>{zh?'课程答案':'Course answer'}<input aria-label={zh?'账号课程答案':'Account course answer'} maxLength={80} value={answer} onChange={e=>setAnswer(e.target.value)}/></label><button disabled={!sync.ready||!snapshot||snapshot.running} onClick={submit}>{zh?'检查并记录答案':'Check and record answer'}</button><p role="status">{feedback}</p></>}
 {p.stage===3&&<><p>{zh?'改变实际模型参数或推进参考轨迹，然后记录。':'Change actual model inputs or advance the reference trace, then record.'}</p><button disabled={!snapshot?.checkpoint||JSON.stringify(snapshot.checkpoint)===JSON.stringify(p.checkpoint)} onClick={()=>snapshot?.checkpoint&&sync.append('exploration_observed',{checkpoint:snapshot.checkpoint})}>{zh?'记录课程探索':'Record course exploration'}</button></>}
 {p.stage===6&&<><p>{p.completed?(zh?'已完成（形成性参与记录）':'Completed (formative participation record)'):(zh?'需要正确预测、实际模型探索和正确练习。':'Requires correct prediction, changed-model exploration and correct practice.')}</p><button disabled={!p.prediction_correct||!p.explored||!p.practice_correct||p.completed} onClick={()=>sync.append('lesson_completed',{})}>{zh?'完成本课程':'Complete this course'}</button></>}
 <button disabled={p.stage===0||!sync.ready} onClick={()=>move(p.stage-1)}>{zh?'上一阶段':'Previous stage'}</button><button disabled={p.stage===6||!nextAllowed||!sync.ready} onClick={()=>move(p.stage+1)}>{zh?'继续课程':'Continue course'}</button>
 </section><div className="course-model" hidden={!active}>{children}</div></CourseBridge.Provider>;
}
