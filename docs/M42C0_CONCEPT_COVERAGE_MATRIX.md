# M4.2C.0 覆盖矩阵（实施前审计）

2026-11-02。依据 intelligence/knowledge.ts、assistant/core.ts、intelligence/resources.ts、diagnosis.ts、reassessmentItems.ts、learning/Journey.tsx；不从README推断。

|Lab/topic|概念|本地讲解|既有实践|再评估|来源核验资源/教学人工审核|整体|
|---|---|---|---|---|---|---|
|Math/functions|function-translations|有|变换预测/图像观察|2题，需先前错误证据|2 / 0|本地教学闭环支持；视频教学审核部分支持|
|Math/derivatives|secant-derivative|有+当前引擎计算|改变h/割线导数比较|2题，同上|1 / 0|同上|
|Math/integrals|signed-area|有|有向/几何面积比较|2题，同上|1 / 0|同上|
|Physics/uniform-electric-field|charge-direction|有+当前引擎计算|负电荷预测/场强比较|2题，同上|1 / 0|同上|
|CS/reverse-linked-list|saved-successor|有|原指针可视化/预测|2题，同上|1 / 0|同上|
|其余物理实验/CS算法|无现有教学映射|不支持|原模拟/算法仍可独立使用|本闭环不支持|不推荐跨主题资源|Unsupported|

6条资源：ka-shifts、cn-transformations、3b1b-derivative、3b1b-integration、ka-electric-field、neetcode-reverse。5英语YouTube可用现有官方embed，1中文Bilibili仅外链；所有humanReview=pending，instructionalReview=metadata_topic_match。不晋升审核状态，不添加资源/概念。只显示human_reviewed时5概念均无资源，仍能走本地练习。

实践及评分复用现有课程；没有真实错误时再评估缺少来源，显示限制而不是造错题。Completed只表示本地流程/既有评估已完成，不等于掌握。允许参数沿用assistant/core.ts的Lab白名单；CS仅algorithmId、stepIndex、nodeCount，绝不读取编辑器草稿。

实验注册表实际范围：Math 3主题中3有闭环；Physics 6实验中1有闭环，Lorentz、multi-zone EM、double-slit、Kepler、collisions这5个没有教学映射；CS 3算法中1有闭环，binary-tree-traversal及min-heap未覆盖。不要将科学引擎存在等同教学内容完备。

“本地reviewed讲解/题目”沿用项目作者已核对内容及authored_formula_checked标记，不声称独立教师认证；视频humanReview另有明确字段，当前均pending。
