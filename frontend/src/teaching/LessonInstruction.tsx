import {useState} from 'react';
import {useLocale} from '../i18n/core';
import {activityRecords} from '../learning/activityRecords';
import {LearningLink} from '../learning/LearningLink';
import {course,courseHref} from '../learning/courses/catalog';
import type {LearningContext} from '../learningContext/context';
import {instruction,instructionText} from './instruction';
export function LessonInstruction({id,stage,context}:{id:string;stage:number;context?:LearningContext}){
 const locale=useLocale(),zh=locale==='zh-CN',item=instruction[id],[answer,setAnswer]=useState(''),[feedback,setFeedback]=useState('');if(!item)return null;const text=(pair:readonly [string,string])=>instructionText(pair,locale);
 return <section className="lesson-instruction" data-testid="lesson-instruction"><h3>{zh?'深入理解与迁移':'Understand and transfer'}</h3>
 {stage===0&&<><h4>{zh?'先修回顾':'Prerequisite review'}</h4><p>{text(item.prerequisite)}</p><p>{text(item.intuition)}</p></>}
 {stage===1&&<><h4>{zh?'正式定义与推导':'Definition and derivation'}</h4><code>{item.definition}</code><p>{text(item.derivation)}</p><details><summary>{zh?'展开固定参考例题':'Reveal worked reference case'}</summary><p>{text(item.worked)}</p></details><h4>{zh?'先作预测':'Predict first'}</h4><p>{text(item.predict)}</p><h4>{zh?'常见误区（并非对你的诊断）':'Common pitfall (not a diagnosis of you)'}</h4><p>{text(item.misconception)}</p></>}
 {stage===3&&<><h4>{zh?'有目的的探索':'Purposeful exploration'}</h4><p>{text(item.explore)}</p><p>{text(item.predict)}</p></>}
 {(stage===4||stage===5)&&<><h4>{zh?'独立固定迁移案例':'Independent fixed transfer case'}</h4><p>{zh?'与当前模拟快照分开；不会替代原课程考核、完成或掌握判定。':'Separate from the current simulation snapshot; does not replace course assessment, completion or mastery.'}</p><p>{text(item.practice.prompt)}</p><label>{zh?'迁移案例答案':'Transfer case answer'} <input aria-label={zh?'迁移案例答案':'Transfer case answer'} maxLength={80} value={answer} onChange={e=>setAnswer(e.target.value)}/></label><button type="button" disabled={!context} onClick={()=>{const v=Number(answer.trim());if(!answer.trim()||!Number.isFinite(v)||Math.abs(v)>1e6){setFeedback(zh?'请输入有界有限小数。':'Enter a bounded finite decimal.');return;}const correct=Math.abs(v-item.practice.expected)<=1e-8*Math.max(1,Math.abs(item.practice.expected)),saved=context&&activityRecords.append(context,'practice',correct?'correct':'incorrect',v,`${id}:instruction-transfer:v1`);setFeedback(!saved?(zh?'证据保存受阻；原记录保留。':'Evidence save blocked; existing records preserved.'):(correct?(zh?'此固定案例正确。':'Correct for this fixed case. '):(zh?'此固定案例未答对；对照以下推导，不推断你的具体误解。':'Not correct for this fixed case; compare the derivation without inferring a misconception. '))+text(item.practice.solution));}}>{zh?'核验迁移案例':'Check transfer case'}</button><p role="status">{feedback}</p><details><summary>{zh?'参考解与反馈':'Reference solution and feedback'}</summary><p>{text(item.practice.solution)}</p><p>{text(item.misconception)}</p></details></>}
 {stage===5&&<><h4>{zh?'总结与下一步':'Summary and next steps'}</h4><p>{text(item.summary)}</p></>}
 {item.links.length>0&&<nav aria-label={zh?'相关与先修课例':'Related and prerequisite lessons'}>{item.links.map(id=>{const c=course(id);return c?<LearningLink key={id} href={courseHref(c)}>{c.name[locale]} </LearningLink>:null;})}</nav>}
 </section>;
}
