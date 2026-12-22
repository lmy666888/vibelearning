import type {Concept} from '../intelligence/knowledge';
import {checkedExplanation,type ContentReview} from '../intelligence/contentReview';
export const aliases:Readonly<Record<Concept,readonly RegExp[]>>={
 'function-translations':[/\b(function transformations?|horizontal shift|vertical shift|shifting functions?|translations?)\b/i,/函数.*(变换|平移)|水平平移|竖直平移|图像.*平移/],
 'secant-derivative':[/\b(secant|derivative|finite difference|difference quotient)\b/i,/割线|导数|差商|有限.*斜率/],
 'signed-area':[/\b(integral|integration|signed area|geometric area)\b/i,/积分|有向面积|几何面积/],
 'charge-direction':[/\b(electric field|negative charge|positive charge|electric force)\b/i,/电场|负电荷|正电荷|电场力/],
 'saved-successor':[/\b(linked[- ]list|next pointer|nextnode|savednext|successor|reversing a link)\b/i,/链表|next\s*指针|保存.*(后继|指针)|后继节点/]
};
export interface Explanation {review:ContentReview;id:string;conceptId:Concept;en:string;'zh-CN':string}
/** Explanation records reference the authoritative concept registry, not another knowledge index. */
const authoredExplanations:readonly Omit<Explanation,'review'>[]=[
 {id:'translation-reviewed-v1',conceptId:'function-translations',en:'For y=A·f(k(x-b))+c, b shifts the graph right when positive and c shifts it up. Example: (x-2)² has its vertex at (2,0), while x²+2 has its vertex at (0,2). A and k also change scale; k=0 collapses the input and needs separate treatment. This is a reviewed conceptual example, not a claim about every current graph.', 'zh-CN':'对 y=A·f(k(x-b))+c，b 为正时图像向右平移，c 为正时向上平移。例如 (x-2)² 的顶点为 (2,0)，x²+2 的顶点为 (0,2)。A 和 k 还会改变尺度；k=0 时输入退化，需单独讨论。这是经核对的概念示例，不代表所有当前图像。'},
 {id:'secant-reviewed-v1',conceptId:'secant-derivative',en:'The secant slope is [f(a+h)-f(a)]/h for nonzero h. The derivative is its limit as h approaches zero, when that limit exists. For f(x)=x², a=1 and h=0.01, the secant is 2.01 and the derivative is 2. A finite secant need not equal the derivative. At h=0 the quotient is undefined; smaller h also faces floating-point cancellation.', 'zh-CN':'割线斜率为 [f(a+h)-f(a)]/h，其中 h 不为零。导数是 h 趋于零时该差商的极限，且极限必须存在。对 f(x)=x²、a=1、h=0.01，割线斜率为 2.01，导数为 2。有限间隔的割线斜率不一定等于导数；h=0 时差商无定义，过小的 h 还会遇到浮点消减误差。'},
 {id:'area-reviewed-v1',conceptId:'signed-area',en:'A definite integral counts signed area: below the x-axis contributes negatively. Geometric area integrates |f(x)| over an ordered interval. For f(x)=x on [-1,1], the integral is 0 but geometric area is 1. Reversing bounds reverses the signed integral. Numerical sums are approximations. This MVP only evaluates supported continuous finite intervals; it does not evaluate improper integrals.', 'zh-CN':'定积分计算有向面积：x 轴下方贡献为负。几何面积是在有序区间上对 |f(x)| 积分。对 f(x)=x，在 [-1,1] 上定积分为 0，几何面积为 1。交换上下限会改变定积分的符号。数值求和是近似值。本 MVP 仅计算支持的连续有限区间，不处理反常积分。'},
 {id:'charge-reviewed-v1',conceptId:'charge-direction',en:'Electric field direction is defined by the force on a positive test charge. F=qE, so a negative charge feels force opposite E; for positive mass, a=qE/m has that same force direction. With q=-2 nC, m=1 mg and Ey=+200 N/C, Fy=-4×10⁻⁷ N and ay=-0.4 m/s². Velocity need not point along acceleration. This example assumes a uniform electric field and no other forces.', 'zh-CN':'电场方向定义为正试探电荷的受力方向。F=qE，因此负电荷受力与电场相反；质量为正时，a=qE/m 与合力同向。q=-2 nC、m=1 mg、Ey=+200 N/C 时，Fy=-4×10⁻⁷ N，ay=-0.4 m/s²。速度方向不一定等于加速度方向。本例假设匀强电场且没有其他力。'},
 {id:'successor-reviewed-v1',conceptId:'saved-successor',en:'Save nextNode=current.next before assigning current.next=prev. Starting from the original A→B→C, after processing A the state is A→null and B→C, with prev=A and current=B. Save C first; after B.next=A, reading B.next gives A instead of C. Then advance prev=B and current=savedNext. The invariant is a reversed prefix plus an accessible untouched suffix. This is the built-in singly linked-list algorithm, not execution of your editor code.', 'zh-CN':'先保存 nextNode=current.next，再执行 current.next=prev。原链为 A→B→C；处理 A 后，当前状态是 A→null 与 B→C，prev=A、current=B。此时先保存 C；B.next=A 后再读取 B.next 只会得到 A，而非 C。随后令 prev=B、current=savedNext。不变量是已反转前缀与仍可访问的未处理后缀。本例来自内置单链表算法，不是对编辑器代码的执行。'}
];

const checks:Record<Concept,string>={
 'function-translations':'translation-example','secant-derivative':'derivative-example',
 'signed-area':'signed-area-example','charge-direction':'electric-units','saved-successor':'list-prefix'
};
export const explanations:readonly Explanation[]=Object.freeze(authoredExplanations.map(e=>Object.freeze({...e,review:checkedExplanation(checks[e.conceptId])})));
