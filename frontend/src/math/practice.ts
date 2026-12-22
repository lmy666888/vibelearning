import {derivativeAt,valueAt,defaultFunction} from './core/functions';
import {integrate} from './core/calculus';
import type {TopicId} from './curriculum';
import type {Localized} from '../platform/domain/contracts';
export interface NumericExercise {id:string;conceptId:string;difficulty:'foundation'|'introductory';prompt:Localized;hint:Localized;steps:Localized;expected:number;tolerance:number;provenance:'original-formula-checked';humanReview:'pending'}
export function parseNumeric(raw:string):number|null{
 if(raw.length>80)return null;const s=raw.trim();
 if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d{1,2})?(?:\s*\/\s*[+-]?\d+(?:\.\d*)?)?$/.test(s))return null;
 const parts=s.split('/'),value=Number(parts[0])/(parts.length===2?Number(parts[1]):1);
 return Number.isFinite(value)&&Math.abs(value)<=1e6?value:null;
}
export function exerciseFor(topic:TopicId):NumericExercise{
 const common={provenance:'original-formula-checked',humanReview:'pending',difficulty:'introductory',tolerance:1e-6} as const;
 if(topic==='math-derivatives'){
  const a=1,h=.01,expected=(valueAt(defaultFunction,a+h)!-valueAt(defaultFunction,a)!)/h;
  return {...common,id:'secant-numeric-v1',conceptId:'secant-derivative',expected,
   prompt:{en:'For f(x)=x², a=1 and Δx=0.01, calculate [f(a+Δx)−f(a)]/Δx. Enter a decimal or a number/number fraction.','zh-CN':'对于 f(x)=x²、a=1、Δx=0.01，计算 [f(a+Δx)−f(a)]/Δx。输入小数或 数字/数字 形式的分数。'},
   hint:{en:'Expand (a+h)²−a²=2ah+h², then divide by nonzero h.','zh-CN':'展开 (a+h)²−a²=2ah+h²，再除以非零的 h。'},
   steps:{en:`(1.01²−1)/0.01=2×1+0.01=2.01. The tangent slope is f′(1)=${derivativeAt(defaultFunction,1)}; a finite secant is not exactly the tangent. Tolerance: 0.000001.`, 'zh-CN':'(1.01²−1)/0.01=2×1+0.01=2.01。切线斜率为 f′(1)=2，有限割线并不恰好等于切线。容差：0.000001。'}};
 }
 if(topic==='math-functions')return {...common,id:'translation-numeric-v1',conceptId:'function-translations',difficulty:'foundation',expected:-2,prompt:{en:'What is the x-coordinate of the vertex of f(x)=(x+2)²?','zh-CN':'f(x)=(x+2)² 的顶点横坐标是多少？'},hint:{en:'Solve x+2=0.','zh-CN':'求解 x+2=0。'},steps:{en:'A square has minimum 0 when x+2=0; x=−2, so the vertex is (−2,0).','zh-CN':'平方项在 x+2=0 时取得最小值 0，因此 x=−2，顶点为 (−2,0)。'}};
 return {...common,id:'integral-numeric-v1',conceptId:'signed-area',expected:integrate(defaultFunction,0,1,64,'midpoint').reference!,prompt:{en:'Calculate the exact signed integral ∫₀¹x² dx. A fraction such as 1/3 is accepted.','zh-CN':'计算精确的有符号积分 ∫₀¹x² dx。可以输入 1/3 形式的分数。'},hint:{en:'Use the antiderivative x³/3.','zh-CN':'使用原函数 x³/3。'},steps:{en:'[x³/3]₀¹=1/3−0=1/3. The numerical rectangle approximation is a separate quantity.','zh-CN':'[x³/3]₀¹=1/3−0=1/3。数值矩形近似是另一个量。'}};
}
export function evaluateNumeric(item:NumericExercise,raw:string){const value=parseNumeric(raw);return value===null?{kind:'invalid' as const}:{kind:Math.abs(value-item.expected)<=item.tolerance?'correct' as const:'incorrect' as const,value};}
