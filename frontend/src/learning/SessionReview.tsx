import {ReviewResources} from '../learningContext/ReviewResources';
import {useEffect} from 'react';
import {useStore} from 'zustand';
import {activityRecords} from './activityRecords';
import type {LearningContext} from '../learningContext/context';
export function SessionReview({context,objective,nextHref}:{context:LearningContext;objective:string;nextHref?:string}){
 const {data,blocked,saveError}=useStore(activityRecords.store),locale=context.locale,zh=locale==='zh-CN',say=(a:string,b:string)=>zh?b:a;
 useEffect(()=>activityRecords.load(),[]);
 const rows=data.events.filter(e=>e.context.activityId===context.activityId),predictions=rows.filter(e=>e.kind==='prediction'),practice=rows.filter(e=>e.kind==='practice'),observations=rows.filter(e=>e.kind==='exploration'),errors=practice.filter(e=>e.outcome==='incorrect');
 const corrected=errors.filter(e=>practice.slice(practice.indexOf(e)+1).some(later=>later.itemId===e.itemId&&later.outcome==='correct'));
 return <section data-testid="session-review" aria-label={say('Evidence-grounded session summary','基于证据的学习总结')}><h5>{say('Your recorded learning process','已记录的学习过程')}</h5><p>{objective}</p>
 {(blocked||saveError)&&<p role="alert">{say('Detailed process records could not be saved or read. Existing lesson progress is separate; no missing evidence is invented.','详细过程记录无法保存或读取。原课程进度独立保留；不会补造缺失证据。')}</p>}
 {!rows.length&&<p>{say('No detailed records are available for this compatible historical lesson. The existing saved progress is preserved.','此兼容历史课程暂无详细记录；原保存进度已保留。')}</p>}
 <ul><li>{say('Predictions submitted','已提交预测')}: {predictions.length}; {say('correct','正确')} {predictions.filter(e=>e.outcome==='correct').length}</li><li>{say('Meaningful observations recorded','已记录有效观察')}: {observations.length}</li><li>{say('Practice attempts','练习尝试')}: {practice.length}; {say('correct','正确')} {practice.filter(e=>e.outcome==='correct').length}</li><li>{say('Recorded practice errors / later corrected','已记录练习错误／后来纠正')}: {errors.length} / {corrected.length}</li></ul>
 {observations.length>0&&<details><summary>{say('Review captured experiment values','查看已捕获实验数值')}</summary>{observations.slice(-4).map(e=><p key={e.id}><code>{e.context.snapshotId}</code>: {JSON.stringify(e.context.facts)}</p>)}</details>}
 {rows.some(e=>e.kind==='completion')&&<p role="status">{say('Local activity review completed; this is a participation record only.','本地活动回顾已完成；这仅为参与记录。')}</p>}
 <p>{errors.length>corrected.length?say('Review the worked solution and try a new example; an uncorrected error is still recorded.','请复习解题步骤并尝试新例子；尚未纠正的错误仍保留记录。'):say('Compare your prediction, numerical result and model explanation. These records do not certify mastery.','比较预测、数值结果与模型解释。这些记录不构成掌握认证。')}</p>
 {data.truncated&&<p>{say('Only bounded recent records are shown; this is not a complete lifetime history.','仅显示有界的近期记录，并非完整历史。')}</p>}
 <ReviewResources context={context}/>
 {nextHref&&<a href={nextHref}>{say('Recommended next activity','推荐下一活动')}</a>}
 </section>;
}
