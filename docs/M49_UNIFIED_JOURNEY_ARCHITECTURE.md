# M4.9 — Unified journey architecture

2026-11-04。以下为已实现基础，不是四个独立Journey引擎。专题接入状态分别见课程和验收报告。

## 状态与权限

- `learning/courses/contracts.ts` 定义CourseDefinition v1 / progressVersion1：稳定ID、Lab、概念、目标、先修、原模型、预测/练习项、证据/Context/资源投影与完成条件。
- `UnifiedJourney` 是扩展课程唯一的七阶段控制器：Objectives → Concepts → Prediction → Exploration → Practice → Summary → Completion。显式显示继续条件；前进/后退/重访、guided/free/resume/reset均真实接线。
- 原五课的progress v2、原evidence、misconception与source-linked reassessment仍是原有权限所有者。原Math三门课继续使用原Journey与其数值练习，不用新store替代旧成绩。新课程是versioned local formative adapter；它不制造旧检查点或再评估资格。
- `CourseBridge` 只允许本地模型发布完整校验的LearningContext和当前数值问题。AI不向Bridge写数据；Gateway仅接收Context，不接收完整CourseSnapshot或评分expected。
- 单模型实例持续挂载；只有探索/练习或自由模式显示交互，其他阶段隐藏。原模型仍拥有参数、时间线、结果和已有workspace。Physics隐藏时暂停，模型snapshot按显示时钟5Hz取样，未引入另一积分或rAF循环。

## 证据与合法完成

预测和练习用原模型输出/独立公式产生ModelItem，有限小数解析不使用eval；显示单位与数值容差。记录真实提交/正误/题目ID/完整有界Context；科学与算法引擎不接受AI的判定。

探索必须既发生模型区域用户交互，又改变explorationKey（参数/时间线/实际检查目标）；仅点击步骤或刷新不能生成观察。进入探索保存baseline并显示操作要求。完成需要已记录正确预测+变化后的模型探索+正确练习。完成仅为本地参与和形成性练习，不是mastery、正式Judge或可信考试成绩。

新progress存储 `vibelearning.course-progress.v1`，最多64课程、每课24 receipts、256KiB总上限；保留各类型最近成功证据和有界重试。严格校验scope、Context、receipt、阶段前置条件；未知/损坏版本保持只读。只重置所选课程，其他课程及模型设置不删除。原Journey已知schema的reset也改为选中lesson；原明确确认的未知schema恢复路径保留兼容。

补充activityRecords仍是原有owner，并支持按活动重置；新progress不自动同步到M48云端或trusted assessment。课程自身receipts与补充记录分别用于阶段门槛和只读分析，不互相冒充权限。存储失败有提示，不把内存状态称为已经持久化。

## 目录与路由

课程声明按既有模型ID投影；CourseCatalog显示目标、分类、先修、状态与稳定链接。`?course=<id>` 是显式课程入口；旧URL保留原工作区和学习数据。Lab与course不匹配时不把另一Lab课程加载到当前Lab。

Physics使用各自原runtime/Canvas/参数/observables，不另造实验。SHM/Math/ML/CS通过同一Bridge和Journey接入，而不是复制七阶段业务逻辑。旧资源目录与CuratedResourceProvider继续是唯一推荐资格/排序authority。没有新外部Provider、搜索或模型URL。

## 已验证基础

GateB TypeScript通过；基础controller/进度/旧Journey测试21 passed。使用实际harmonic()的组件测试完成七阶段、错误后重试、参数变化、合法完成及selected reset。GateC七种Physics实际浏览器流程在Chromium/Firefox/WebKit共24 passed；逐课验证真实模型交互、practice、总结、资源/空态、完成、刷新与重访。完整最终数量另见M49_TEST_RESULTS，不叠加多轮结果。

## 边界与后续

Context是客户端教学快照，不是服务端科学测量证明。新physics投影使用精确字段集合、数值边界及归一化单位；不放宽旧五主题或旧算法facts。新课完成不修改正式assessment。真实Gemini、Judge、搜索、生产同步或部署未启用。
