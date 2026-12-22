import type {ActivityId,LearningContext} from './context';
import {relatedPro} from '../curriculum/catalog';
import policy from '../../../shared/learning-context-policy.json';
const links:readonly {from:ActivityId;to:ActivityId;en:string;zh:string}[]=[
 {from:'math-surfaces',to:'ml-gradient-descent',en:'Use this analytic gradient in gradient descent',zh:'将解析梯度用于梯度下降'},
 {from:'math-vectors',to:'ml-neural-network',en:'Matrix–vector operations in a small neural layer',zh:'小型神经层中的矩阵向量运算'},
 {from:'math-probability',to:'ml-neural-network',en:'Probability, classification and uncalibrated confidence',zh:'概率、分类与未经校准的置信度'},
 {from:'quick-sort',to:'ml-neural-network',en:'Logical memory and arrays as a foundation for tensor storage (analogy)',zh:'逻辑内存和数组作为张量存储的基础（类比）'},
 {from:'reverse-linked-list',to:'ml-gradient-descent',en:'Data structures support learning-data pipelines (conceptual connection)',zh:'数据结构支持学习数据管线（概念联系）'},
 {from:'harmonic-motion',to:'math-surfaces',en:'Restoring force and derivatives of potential energy',zh:'恢复力与势能的导数'},
 {from:'math-derivatives',to:'ml-gradient-descent',en:'From a derivative to a gradient update',zh:'从导数到梯度更新'}
];
export function relatedActivities(activity:string){return links.flatMap(l=>l.from===activity?[{id:l.to,label:l}]:l.to===activity?[{id:l.from,label:l}]:[]).map(({id,label})=>{const owner=policy.activities[id],extra=id==='quick-sort'?'&activity=computer-twin':id==='harmonic-motion'?'&module=harmonic-motion':'';return {id,en:label.en,zh:label.zh,href:`/?demo=local&lab=${owner.lab}&topic=${id}${extra}`};});}
export function ConceptLinks({context}:{context:LearningContext}){const rows=[...relatedActivities(context.activityId),...relatedPro(context.activityId).filter(r=>!relatedActivities(context.activityId).some(o=>o.id===r.course.id)).map(r=>({id:r.course.id,href:r.href,en:`${r.edge.kind}: ${r.course.name.en}`,zh:`${({'prerequisite':'先修联系','related':'相关概念','mathematical-foundation':'数学基础','suggested-next':'建议下一步'} as const)[r.edge.kind]}：${r.course.name['zh-CN']}`}))],zh=context.locale==='zh-CN';return rows.length?<aside aria-label={zh?'跨实验室概念联系':'Cross-Lab concept connections'}><h4>{zh?'将当前概念用于另一个实验室':'Connect this concept to another Lab'}</h4><p>{zh?'仅为教学联系，不表示课程等价或已掌握。当前已保存状态会保留。':'Connections are pedagogical, not equivalence or mastery. Compatible saved model state is preserved.'}</p><ul>{rows.map(r=><li key={r.id}><a href={r.href}>{zh?r.zh:r.en}</a></li>)}</ul></aside>:null;}
