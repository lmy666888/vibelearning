import {LessonInstruction} from '../../teaching/LessonInstruction';
import {CourseOutline} from './CourseOutline';
import {LearningLink} from '../LearningLink';
import {ProPracticePanel} from '../../teaching/PracticePanel';
import {useCallback,useEffect,useLayoutEffect,useRef,useState,type ReactNode} from 'react';
import {useStore} from 'zustand';
import {useLocale} from '../../i18n/core';
import {validateContext} from '../../learningContext/context';
import {ActivityEvidenceSummary} from '../../learningContext/AnalysisAccess';
import {ReviewResources} from '../../learningContext/ReviewResources';
import {ContextTutor} from '../../learningContext/ContextTutor';
import {activityRecords} from '../activityRecords';
import {CourseBridge} from './bridge';
import {courseProgress,emptyCourse,requirements,type Receipt} from './progress';
import {checkModelAnswer,type CourseDefinition,type CourseSnapshot} from './contracts';
import '../journey.css';
import './courses.css';
const labels={en:['Learning Objectives','Concept Explanation','Prediction','Interactive Exploration','Practice','Explanation and Learning Summary','Completion and Next Steps'],'zh-CN':['学习目标','概念解释','预测','交互探索','练习','解释与学习总结','完成与下一步']};
export function UnifiedJourney({course,children,nextHref}:{course:CourseDefinition;children:ReactNode;nextHref?:string}){
 const locale=useLocale(),zh=locale==='zh-CN',say=(en:string,cn:string)=>zh?cn:en,{data,blocked,saveError}=useStore(courseProgress.store),p=data.courses[course.id]??emptyCourse(),q=requirements(p);
 const [snapshot,setSnapshot]=useState<CourseSnapshot|null>(null),[answerState,setAnswerState]=useState({key:'',value:''}),[feedbackState,setFeedbackState]=useState({key:'',value:''}),[confirm,setConfirm]=useState(false),[analysis,setAnalysis]=useState(false),[interaction,setInteraction]=useState(0),baselineInteraction=useRef(0),heading=useRef<HTMLHeadingElement>(null);
 const publish=useCallback((value:CourseSnapshot)=>{validateContext(value.context);if(value.version!==1||value.context.activityId!==course.id){setSnapshot(null);return;}setSnapshot(old=>JSON.stringify(old)===JSON.stringify(value)?old:value);},[course.id]);
 useEffect(()=>{courseProgress.load();activityRecords.load();},[]);
 // Focus during commit, before typing can begin; delayed rAF focus can steal WebKit input.
 useLayoutEffect(()=>{heading.current?.focus();},[p.stage,p.mode]);
 const item=p.stage===2?snapshot?.prediction:snapshot?.practice,changed=!!snapshot&&snapshot.explorationKey!==p.explorationBaseline&&interaction>baselineInteraction.current;
 const questionKey=JSON.stringify([p.stage,snapshot?.context.snapshotId,item]),answer=answerState.key===questionKey?answerState.value:'',feedback=feedbackState.key===questionKey?feedbackState.value:'';
 const setAnswer=(value:string)=>setAnswerState({key:questionKey,value}),setFeedback=(value:string)=>setFeedbackState({key:questionKey,value});
 const nextAllowed=p.stage===2?q.prediction:p.stage===3?q.exploration:p.stage===4?q.practice:true;
 function move(stage:number){if(stage<0||stage>6||stage>2&&!q.prediction||stage>3&&!q.exploration||stage>4&&!q.practice)return;
  courseProgress.update(course.id,old=>({...old,stage,...(stage===3&&!old.explorationBaseline?{explorationBaseline:snapshot?.explorationKey??null}:{})}));
  if(stage===3)baselineInteraction.current=interaction;
 }
 function record(role:Receipt['role'],outcome:Receipt['outcome'],value:number|null,itemId:string){if(!snapshot||blocked)return;const context=validateContext(snapshot.context);
  const saved=activityRecords.append(context,role==='exploration'?'exploration':role,outcome,value!==null&&Math.abs(value)<=1e6?value:null,itemId);
  if(!saved){setFeedback(say('Evidence storage is blocked. Existing records are preserved.','证据存储受阻，保留原记录。'));return;}
  courseProgress.record(course.id,{id:crypto.randomUUID(),role,outcome,itemId,value,context});
 }
 function submit(){if(!item||!snapshot)return;try{const r=checkModelAnswer(item,answer);record(p.stage===2?'prediction':'practice',r.correct?'correct':'incorrect',r.value,item.id);setFeedback(r.correct?say('Correct for this captured model snapshot.','对此已捕获模型快照正确。'):say('Not correct yet. Compare the model and formula, then retry.','暂未答对。对照模型与公式后重试。'));}catch{setFeedback(say('Enter a finite decimal within the supported range.','请输入支持范围内的有限小数。'));}}
 const active=p.mode==='free'||p.stage===3||p.stage===4;
 return <CourseBridge.Provider value={{activityId:course.id,active,publish}}><section className="learning-journey unified-course" data-testid="unified-journey" data-course-id={course.id}>
 <h1>{course.name[locale]}</h1><CourseOutline id={course.id}/><p>{say('Seven-stage local formative course. Completion records participation and verified exercises, not mastery or official grades.','七阶段本地形成性课程。完成仅记录参与和已核验练习，不代表掌握或正式成绩。')}</p><p>{say('Prerequisites','先修要求')}: {course.prerequisites.join(', ')||say('No required prior course.','无强制先修课程。')}</p>
 <div className="journey-actions"><button disabled={blocked} aria-pressed={p.mode==='guided'} onClick={()=>courseProgress.update(course.id,old=>({...old,mode:'guided'}))}>{say('Start / resume guided learning','开始／继续引导学习')}</button><button disabled={blocked} aria-pressed={p.mode==='free'} onClick={()=>courseProgress.update(course.id,old=>({...old,mode:'free'}))}>{say('Free exploration','自由探索')}</button><button disabled={blocked} onClick={()=>setConfirm(true)}>{say('Reset this course progress','重置本课程进度')}</button><button onClick={()=>setAnalysis(!analysis)} aria-expanded={analysis}>{say('Open learning analysis & videos','打开学习分析与视频')}</button></div>
 {confirm&&<div role="group"><p>{say('Reset only this course? Other courses and model settings remain saved.','仅重置本课程？其他课程和模型设置将保留。')}</p><button onClick={()=>{courseProgress.reset(course.id);activityRecords.reset(course.id);setConfirm(false);}}>{say('Confirm course reset','确认重置本课程')}</button><button onClick={()=>setConfirm(false)}>{say('Cancel','取消')}</button></div>}
 {(blocked||saveError)&&<p role="alert">{say('Unknown/corrupt progress is preserved read-only, or storage failed. No unrelated record is overwritten.','未知／损坏进度保留只读，或存储失败。不覆盖其他记录。')}</p>}
 {p.mode==='guided'&&<><nav aria-label={say('Course stages','课程阶段')} className="journey-steps">{labels[locale].map((text,i)=><button key={i} disabled={i>2&&!q.prediction||i>3&&!q.exploration||i>4&&!q.practice||blocked} aria-current={i===p.stage?'step':undefined} onClick={()=>move(i)}>{i+1}. {text}</button>)}</nav><h2 ref={heading} tabIndex={-1}>{p.stage+1}. {labels[locale][p.stage]}</h2>
 {[0,1,3,4,5].includes(p.stage)&&<LessonInstruction key={`${course.id}:${p.stage}`} id={course.id} stage={p.stage} context={snapshot?.context}/>}
 {p.stage===0&&<ul>{course.objectives.map((o,i)=><li key={i}>{o[locale]}</li>)}</ul>}
 {p.stage===1&&<>{snapshot&&<ProPracticePanel key={course.id} context={snapshot.context}/>}<p>{course.explanation[locale]}</p><p>{course.assumptions[locale]}</p>{snapshot&&<ContextTutor context={snapshot.context}/>}</>}
 {(p.stage===2||p.stage===4)&&<section data-testid="course-question">{snapshot?.running&&<p role="status">{say('Pause the model before answering this snapshot.','请先暂停模型，再回答当前快照。')}</p>}<p>{item?.prompt[locale]??say('Loading the actual model snapshot…','正在加载实际模型快照…')}</p><p>{say('Unit','单位')}: {item?.unit||'1'} · {say('Tolerance: |error| ≤ tolerance × max(1, |reference|)','容差：|误差|≤容差×max(1,|参考值|)')}: {item?.tolerance}</p><label>{say('Course answer','课程答案')}<input disabled={!item||blocked||snapshot?.running} aria-label={say('Course answer','课程答案')} maxLength={80} value={answer} onChange={e=>setAnswer(e.target.value)}/></label><button disabled={!item||blocked||snapshot?.running} onClick={submit}>{say('Check course answer','检查课程答案')}</button><p role="status">{feedback}</p></section>}
 {p.stage===3&&<><p>{say('Change a model parameter, advance the real timeline, or inspect a different model target. Then record the resulting snapshot. Reloading alone cannot satisfy this step.','改变模型参数、推进实际时间线，或检查另一个模型目标，再记录结果快照。仅刷新不能完成此步。')}</p><button disabled={!changed||blocked} onClick={()=>record('exploration','observed',null,`${course.id}:exploration:v1`)}>{say('Record course exploration','记录课程探索')}</button><p role="status">{q.exploration?say('Model exploration recorded.','已记录模型探索。'):say('Required: an actual model interaction that changes the displayed snapshot.','要求：实际模型交互并改变显示快照。')}</p></>}
 {p.stage===5&&<><p>{say('Recorded outcomes for this course only','仅本课程的已记录结果')}: {p.receipts.filter(r=>r.role==='prediction').at(-1)?.outcome??say('unknown','未知')} / {p.receipts.filter(r=>r.role==='practice').at(-1)?.outcome??say('unknown','未知')}</p><p>{course.explanation[locale]}</p>{snapshot&&<><ProPracticePanel key={course.id} context={snapshot.context}/><ActivityEvidenceSummary context={snapshot.context}/><ReviewResources context={snapshot.context}/><ContextTutor context={snapshot.context}/></>}<button onClick={()=>move(3)}>{say('Return to exploration','返回探索')}</button></>}
 {p.stage===6&&<><p>{say('Required evidence: correct prediction, changed-model exploration and correct practice.','所需证据：正确预测、模型变化探索、正确练习。')}</p>{p.completed?<p role="status">{say('Course completed locally. No mastery certification.','课程已在本地完成，不构成掌握认证。')}</p>:<button disabled={!q.complete||blocked} onClick={()=>{if(snapshot&&q.complete&&activityRecords.append(snapshot.context,'completion','observed',null,`${course.id}:completion:v1`))courseProgress.update(course.id,old=>({...old,completed:requirements(old).complete}));}}>{say('Complete this course','完成本课程')}</button>}<button onClick={()=>move(3)}>{say('Revisit exploration','重访探索')}</button>{nextHref&&<LearningLink href={nextHref}>{say('Next related course','下一相关课程')}</LearningLink>}</>}
 <p role="status">{!nextAllowed?say(`To continue: ${p.stage===2?'answer the prediction correctly':p.stage===3?'record a changed model':'answer the practice correctly'}.`,`继续要求：${p.stage===2?'答对预测题':p.stage===3?'记录变化后的模型':'答对练习题'}。`):say('Current stage requirements satisfied.','当前阶段要求已满足。')}</p><div className="journey-actions"><button disabled={p.stage===0||blocked} onClick={()=>move(p.stage-1)}>{say('Previous stage','上一阶段')}</button><button disabled={p.stage===6||!nextAllowed||blocked} onClick={()=>move(p.stage+1)}>{say('Continue course','继续课程')}</button></div></>}
 {analysis&&snapshot&&<aside className="learning-intelligence" aria-label={say('Course learning analysis','课程学习分析')}><ProPracticePanel key={course.id} context={snapshot.context}/><ActivityEvidenceSummary context={snapshot.context}/><ReviewResources context={snapshot.context}/><button onClick={()=>setAnalysis(false)}>{say('Return to course','返回课程')}</button></aside>}
 </section><div className="course-model" data-testid="course-model" hidden={!active} onChangeCapture={()=>setInteraction(n=>n+1)} onClickCapture={e=>{if((e.target as HTMLElement).closest('button,input,select,canvas,svg'))setInteraction(n=>n+1);}}>{children}</div></CourseBridge.Provider>;
}
