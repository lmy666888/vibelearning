import {course} from '../learning/courses/catalog';
import type {ActivityRecord} from '../learning/activityRecords';
import {validateContext,type LearningContext} from './context';

/** Advisory projection, not a new evidence store, grader or misconception authority. */
const reviewTopics:Readonly<Record<string,readonly [string,string][]>>={
 'quick-sort':[['Last-element pivot; partition comparisons and swaps; recursive bounds','末元素基准；分区比较与交换；递归边界']],
 'heap-sort':[['Max-heap invariant; sift-down / heapify; extracting the maximum','最大堆不变量；下沉／堆化；取出最大值']],
 'binary-search':[['Sorted-array assumption; midpoint and shrinking search interval; O(log n)','有序数组前提；中点与搜索区间缩小；O(log n)']],
 bst:[['Left < node < right; insertion / search path; duplicate-key policy','左 < 根 < 右；插入／查找路径；重复键策略']],
 'hash-table':[['Hash slot; collision and linear probing; load factor','哈希槽位；冲突与线性探测；负载因子']],
 'harmonic-motion':[['Hooke restoring force F=−kx; acceleration a=−kx/m; period T=2π√(m/k)','胡克恢复力 F=−kx；加速度 a=−kx/m；周期 T=2π√(m/k)']],
 'uniform-electric-field':[['F=qE and a=qE/m; negative charge accelerates opposite E; SI units','F=qE、a=qE/m；负电荷加速度与电场反向；SI 单位']],
};
export function analyzeActivity(raw:LearningContext,records:readonly ActivityRecord[]){
 const context=validateContext(raw),rows=records.filter(r=>r.context.activityId===context.activityId),answers=rows.filter(r=>r.kind==='prediction'||r.kind==='practice'),latest=answers.at(-1);
 const state=!latest?'insufficient':latest.outcome==='correct'?'reinforcement':'review';
 return {version:1 as const,authority:'deterministic-advisory' as const,state,context,latest,
  evidenceIds:rows.map(r=>r.id),observed:rows.filter(r=>r.kind==='exploration').length,
  reviewTopics:reviewTopics[context.activityId]?.map(pair=>pair[context.locale==='zh-CN'?1:0])??[course(context.activityId)?.explanation[context.locale]??context.conceptId],
  // A wrong next-operation answer cannot establish a particular cognitive misconception.
  diagnosedMisconception:null,generatedInterpretation:false,grantsMastery:false,
  hardwareIntent:context.selectedComponent||context.selectedConnection?['CPU / instruction execution','cache / RAM / memory access','storage versus memory','stack and heap (conceptual only)']:[],
 };
}
