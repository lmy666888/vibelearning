import {useState} from 'react';
import {exerciseFor,evaluateNumeric,type NumericExercise} from '../practice';
import type {TopicId} from '../curriculum';
import type {LearningContext} from '../../learningContext/context';
import {activityRecords} from '../../learning/activityRecords';
export function NumericPractice({topic,context,onCorrect,item:override}:{topic:TopicId;context:LearningContext;onCorrect:()=>void;item?:NumericExercise}){
 const locale=context.locale,zh=locale==='zh-CN',say=(en:string,cn:string)=>zh?cn:en,item=override??exerciseFor(topic);
 const [draft,setDraft]=useState(''),[result,setResult]=useState<ReturnType<typeof evaluateNumeric>|null>(null);
 return <section data-testid="numeric-practice" className="numeric-practice"><h5>{say('Optional numerical exercise · same verified concept','可选数值题 · 同一已核验概念')}</h5>
 <p>{item.prompt[locale]}</p><p>{say('Original formula-checked exercise; human instructional review pending. Difficulty','原创公式核验题；人工教学审核待完成。难度')}: {item.difficulty} · <code>{item.id}</code> · {item.conceptId}</p>
 <label>{say('Numerical answer','数值答案')}<input aria-label={say('Numerical answer','数值答案')} inputMode="decimal" maxLength={80} value={draft} onChange={e=>{setDraft(e.target.value);setResult(null);}}/></label>
 <button onClick={()=>{const r=evaluateNumeric(item,draft);setResult(r);if(r.kind!=='invalid'){activityRecords.append(context,'practice',r.kind,r.value,item.id);if(r.kind==='correct')onCorrect();}}}>{say('Check numerical answer','检查数值答案')}</button>
 <details><summary>{say('Show a hint','查看提示')}</summary><p>{item.hint[locale]}</p></details>
 {result&&<div role="status">{result.kind==='invalid'?say('Use a finite decimal or number/number fraction. No expression evaluation is performed.','请输入有限小数或数字/数字形式的分数，不执行表达式。'):result.kind==='correct'?say('Numerically correct for this exercise. Record the experiment evidence as well.','本题数值正确。还需记录实验观察证据。'):say('Not correct yet. Compare the worked steps, edit your answer and retry.','暂未答对。对照解题步骤，修改答案后重试。')}{result.kind!=='invalid'&&<p>{item.steps[locale]}</p>}</div>}
 </section>;
}
