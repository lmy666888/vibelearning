import {course} from '../learning/courses/catalog';
import {useEffect,useRef,useState} from 'react';
import {useStore} from 'zustand';
import {activityRecords} from '../learning/activityRecords';
import {analyzeActivity} from './analysis';
import {ReviewResources} from './ReviewResources';
import type {LearningContext} from './context';
import '../intelligence/intelligence.css';

export function ActivityEvidenceSummary({context}:{context:LearningContext}){
 const {data,blocked,saveError}=useStore(activityRecords.store);useEffect(()=>activityRecords.load(),[]);
 const a=analyzeActivity(context,data.events),zh=context.locale==='zh-CN',say=(en:string,cn:string)=>zh?cn:en;
 return <section data-testid="activity-analysis-summary"><p>{say('Local deterministic analysis; no live AI or assessment credit.','本地确定性分析；未调用真实 AI，不授予测评成绩。')}</p>
 {(blocked||saveError)&&<p role="alert">{say('Local evidence is unavailable or could not be saved; preserved records are not overwritten.','本地证据不可用或无法保存；保留原记录。')}</p>}
 <p>{context.lab} / {context.activityId} · {context.conceptId}</p>
 <p role="status">{a.state==='insufficient'?say('Insufficient answer evidence. Introductory resources only; no misconception is diagnosed.','回答证据不足，仅提供入门资源；未诊断误区。'):a.state==='reinforcement'?say('Latest recorded answer: correct. Reinforce this concept; no mistake is fabricated.','最近记录的回答：正确。巩固此概念，不虚构错误。'):say('Latest recorded answer: incorrect. Review the concept and compare the reference snapshot; a specific misconception is not established.','最近记录的回答：错误。复查概念并对照参考快照；尚不能确定具体认知误区。')}</p>
 {a.latest&&<p>{say('Recorded question / snapshot / step','记录的题目／快照／步骤')}: {a.latest.itemId??say('not recorded','未记录')} · {a.latest.context.snapshotId} · {a.latest.context.stepIndex+1}{a.latest.context.snapshotId!==context.snapshotId?say(' · Earlier snapshot or fixed question scenario; distinct from the current model.',' · 旧快照或固定题目情境，与当前模型区分。'):''}</p>}
 <p>{say('Current snapshot (read only)','当前快照（只读）')}: {context.snapshotId} · {context.stepIndex+1}</p>
 <p>{say('Current bounded model parameters','当前有界模型参数')}: <code style={{overflowWrap:'anywhere'}}>{JSON.stringify(context.facts)}</code></p>
 {a.latest&&<details><summary>{say('Recorded question / answer snapshot parameters','记录的题目／作答快照参数')}</summary><code style={{overflowWrap:'anywhere'}}>{JSON.stringify(a.latest.context.facts)}</code></details>}
 {context.lab==='physics'&&(context.activityId==='uniform-electric-field'||context.activityId==='harmonic-motion')&&<p>{context.activityId==='harmonic-motion'?say('SI: kg, N/m, m, s. Ideal 1D Hooke spring; no friction or drive.','SI：kg、N/m、m、s。一维理想胡克弹簧，无摩擦或驱动。'):say('SI: C, kg, N/C. Uniform static electric field; a=qE/m.','SI：C、kg、N/C。匀强静电场；a=qE/m。')}</p>}
 {context.lab==='physics'&&!['uniform-electric-field','harmonic-motion'].includes(context.activityId)&&<p>{course(context.activityId)?.assumptions[context.locale]}</p>}
 <h3>{say('Suggested review topics','建议复习主题')}</h3><ul>{a.reviewTopics.map(topic=><li key={topic}>{topic}</li>)}</ul>
 {(context.selectedComponent||context.selectedConnection)&&<p>{say('Observed inspection target','已观察的检查目标')}: {context.selectedComponent} {context.selectedConnection} · {say('Conceptual CPU, cache, RAM, storage and stack/heap flows; not hardware telemetry.','CPU、缓存、RAM、存储及栈／堆的概念数据流；非真实硬件遥测。')}</p>}
 <p>{say('Unknown: exact selected option when not recorded, understanding, mastery and video viewing. Opening a resource proves none of these.','未知：未记录时的具体选项、理解程度、掌握程度与视频观看情况。打开资源不能证明这些。')}</p></section>;
}
export function ActivityAnalysisAccess({context,onReturn}:{context:LearningContext;onReturn?:()=>void}){
 const [open,setOpen]=useState(false),button=useRef<HTMLButtonElement>(null),zh=context.locale==='zh-CN';
 return <div className="intelligence-access"><button ref={button} aria-expanded={open} onClick={()=>setOpen(!open)}>{zh?'打开学习分析与视频':'Open learning analysis & videos'}</button>{open&&<aside className="learning-intelligence" aria-label={zh?'学习分析与资源':'Learning analysis & resources'}><h2>{zh?'学习分析与视频':'Learning Analysis & Videos'}</h2><ActivityEvidenceSummary context={context}/><ReviewResources context={context}/><button onClick={()=>{setOpen(false);requestAnimationFrame(()=>{button.current?.focus();onReturn?.();});}}>{zh?'返回学习活动':'Return to learning'}</button></aside>}</div>;
}
