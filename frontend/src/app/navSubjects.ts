import type {LabId} from '../platform/labContracts';
/** Labs shown in the site header. nav.test.ts checks this list against the lab metadata. */
export const navSubjects:readonly {id:LabId;name:{en:string;'zh-CN':string}}[]=[
 {id:'physics',name:{en:'Physics Lab','zh-CN':'物理实验室'}},{id:'cs',name:{en:'Computer Science Lab','zh-CN':'计算机科学实验室'}},
 {id:'math',name:{en:'Math Lab','zh-CN':'数学实验室'}},{id:'ml',name:{en:'Machine Learning Lab','zh-CN':'机器学习实验室'}},
];
