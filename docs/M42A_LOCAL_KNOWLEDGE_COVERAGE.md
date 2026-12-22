# M4.2A — Local Knowledge Coverage

日期：2026-11-02。有限、确定性的词汇匹配，不是任意自然语言理解。

|既有 concept / explanation ID|主题与支持问题示例|概念示例及权威依据|
|---|---|---|
|function-translations / translation-reviewed-v1|Math Functions: “Why does a horizontal shift move right?” / “函数图像为什么向右平移？”|A·f(k(x-b))+c；(x-2)² 顶点(2,0)；Math functions valueAt；k=0 单独说明|
|secant-derivative / secant-reviewed-v1|Math Derivatives: “Why does a finite secant differ from the derivative?” / “为什么有限割线斜率与导数不同？”|x²,a=1,h=.01：2.01 vs2；既有 slopes/derivativeAt；h=0 无定义、浮点误差|
|signed-area / area-reviewed-v1|Math Integrals: “Why is signed area different from geometric area?” / “为什么有向面积不同于几何面积？”|x在[-1,1]积分0/几何面积1；integrate/analyticIntegral；积分方向与近似限制|
|charge-direction / charge-reviewed-v1|Uniform Electric Field: “Why is force on a negative charge opposite the electric field?” / “为什么负电荷受力与电场方向相反？”|q=-2nC,m=1mg,Ey=200：Fy=-4e-7N,ay=-.4；calculateForce/Acceleration；速度不等于加速度方向|
|saved-successor / successor-reviewed-v1|Reverse Linked List: “Why save the next pointer before reversing a link?” / “反转链表之前为什么保存 next 指针？”|A→B→C时prev=A,current=B，保存C后改B.next；原listTrace验证不变量|

每条说明都有独立中英文、稳定 ID、概念关联、例子、限制，通过原 knowledge/rules 找课程与再评估。文本在本轮与引擎/原算法核对，未宣称经过独立教育专家审定。

## 不支持和歧义

- 天气、首都、密码、执行代码等：unsupported，无资源编造。
- “secant integral” / “割线和电场有什么关系”：多个概念，要求拆问。
- 在 Math Derivatives 问负电荷：clarification，提示切换课程。
- 未出现有限 reviewed aliases：unsupported，即使人类可能判断相关。
- 树遍历、堆、非匀强电场、其他学科、任意表达式推导/代码审查/作业评分：未覆盖。

匹配只识别概念，不能解析全部意图、事实前提、任意公式或数值问题。命中也只给该概念受审说明与分开的当前快照计算，不承诺直接解答任意题目。没有学习者能力评分或 mastery 推断。

## 数值核对

`assistant/core.test.ts` 用原 Math 引擎验证顶点、2.01/2、0/1，原 CS listTrace 验证保存后继顺序；当前电场输出直接调用原力/加速度函数。完整科学回归另有独立参考样本。快照中缺少可计算字段时只给概念说明，不填默认的“当前值”。
