# M4.4 Content Review

2026-11-02。审查对象是既有五份双语确定性讲解及其教学接线。没有人工教育专家批准，也没有真实模型评测。`reviewed` 旧响应 kind 和历史 explanation ID 为兼容保留，不能解读为 human_approved。

## 可追溯状态

`intelligence/contentReview.ts`：schemaVersion1、status、checkIds、evidencePaths、humanApprovalId。状态为 unreviewed / automated_checked / human_review_required / human_approved。当前五讲解均 automated_checked，六资源均 human_review_required；人工批准记录集合为空，验证器拒绝自报 human_approved、伪造approval ID、额外authority/getter和未登记检查ID。

`assistant/content.ts` 是实际文本和别名的所有者，`core.ts` 保留原公开导出及 Provider/snapshot 行为。没有第二份知识目录。`coverage.ts::educationalReviewQueue()` 从原所有者生成11条队列记录：需审内容、概念、检查依据、为什么还需审及当前推荐资格。验证入口为 contentReview / contentGovernance / coverage 测试，非管理后台。

|检查 ID|可确定的结论|真实依据|仍需人工审查|
|---|---|---|---|
|translation-example|y=A f(k(x-b))+c；x²平移顶点(2,0)，垂移顶点(0,2)|原 valueAt，独立代数期望值；contentReview.test|k=0退化、常量/振幅为0时图形变化的教学说明是否充分|
|derivative-example|x²在a=1的有限差商2+h；h=.01得2.01，导数2；h=0差商无定义|原 slopes / derivativeAt、固定数值和黄金样例|小h浮点消减、非光滑点、双语术语难度是否适龄|
|signed-area-example|∫[-1,1]x=0，几何面积1，反转上下限改变有符号值|原 integrate、三角形与解析积分独立期望|不可把MVP定义域限制推广成所有积分理论|
|electric-units|q=-2nC=-2e-9C，m=1mg=1e-6kg，Ey=200；Fy=-4e-7N，ay=-.4m/s²；E加倍则a加倍|原 calculateForce/Acceleration，独立SI换算；科学检查保留|均匀静电场、正质量、忽略其他力；不能推广为速度必须同向|
|list-prefix|第二次修改前，A.next已为null，prev=A/curr=B/saved=C；原后缀仍可达|真实 immutable listTrace 状态和完整结果[3,2,1]|原题中“A→B→C”到底指原链还是当前状态，后续版本化文字仍可澄清|

## 本轮修正

1. 积分讲解将“无定义的区间必须拒绝”的泛化说法明确为“本MVP只计算支持的连续有限区间，不处理反常积分”。数值算法和拒绝条件未变，不暗示数学上不存在可积的特殊情形。
2. 链表讲解明确区分“原链A→B→C”与“处理A后A→null和B→C”的当前状态，避免错误地把前缀仍接原后缀作为不变量。没有修改 trace、题目、答案或评分规则。
3. 助教和两处资源展示增加同一 ContentReviewNotice；自动示例检查与人类教学认可明确区分。

本轮没有发现足以安全改变权威评分的依据。原固定题、知识目标和语义均保留。限制和可能误导内容进入队列，不静默批准。

## 轻量人工工作流程（后续工作，不在本轮自动批准）

1. 运行 `npm test -- src/assistant/contentReview.test.ts src/intelligence/contentGovernance.test.ts src/intelligence/coverage.test.ts --silent=false`，查看11项队列、检查ID和仓库证据。
2. 对照 [覆盖矩阵](M44_EDUCATIONAL_COVERAGE.md) 审核双语准确性、目标、适用域和学习者假设；视频必须实际观看其相关片段并记录范围，不能只看标题。
3. 若发现问题，记录内容ID/版本、原断言、可重现反例、修正建议；修改版本化内容前单独评审既有题/引用兼容，不能改 trusted scoring 达成指标。
4. 只有实际人类给出可核对的审批材料后，才可添加真实approval记录及对应内容引用；当前 allowlist为空，单改 flag无效。本轮未创建虚构 reviewer/date/approval，也未放开这一门槛。

这里的 evidencePaths 是仓库自动检查或历史记录的位置，不是外部视频的教学质量证明。黄金数据和本地练习只能支持窄数学/物理/算法断言，不证明长期教学效果。
