# M4.0 知识与证据契约

## 知识目录

Math 沿用 math-functions / math-derivatives / math-integrals，教育阶段、先修关系和 lesson 从现有 curriculum 投影。Physics uniform-electric-field → physics；CS reverse-linked-list → cs。概念依次为 function-translations、secant-derivative、signed-area、charge-direction、saved-successor。

注册表拒绝重复主题、悬空关系、重复/缺失 lesson；资源关联双向校验。它是现有内容索引，不是另一个课程数据库。并非所有 Physics 实验和 CS 题都有诊断规则。

## 持久化

独立 key `vibelearning.learning-evidence.v1`：`{version:1,events:LearningEvidence[]}`。没有改动进度 v2 或 Math workspace 版本。

每条事件精确允许 id、topicId、conceptId、lessonId、source、outcome、recordedAt、checkpointId，以及仅 CS practice 的 sampleIndex（0/1）。id 为本地 UUID v4；checkpointId 为稳定 `lesson:source[:sampleIndex]:v1`。不保存原始答案文字，用当前固定题目的 source/outcome 对照题干和既有错误选项显示证据；若未来修改题目选项或语义，必须升级 checkpoint 版本并适配规则，不可重解释旧数据。

- prediction/comprehension：仅 correct/incorrect，来自真实提交的二选一题目。
- exploration：observed/incomplete，仅表示活动，不能证明误解。
- practice：correct/incorrect/incomplete，来自 CS 已有样例比较/错误回调，不能直接推断指针误解。
- 额外字段（代码、stdout、学生自由文本等）、非法引用、重复 ID、错误结果组合、未来超过 5 分钟或不安全时间戳均拒绝。
- 最多 120 条、30 天；解码最多 UTF-8 65536 字节。写入时裁剪旧记录，过期记录加载时清理。
- 首次缺失 key 没有伪造历史；未知 version/损坏内容阻断读写，保留原值，需用户明确确认清除此证据 key。每次保存重新检查存储，避免覆盖后来出现的未知版本。
- 存储不可用时仅当前页内存记录并明确 saveError；不把它当成已保存。重置不删除学习进度、工作区或代码草稿；epoch 阻止重置前未完成的 CS 请求回写。

## 威胁及限制

这是用户可修改的 localStorage 数据，不是可信考试记录或服务端成绩。UUID 去重/严格结构检查不是防作弊。重复点击不会增加诊断置信度。无账号、PII、设备追踪、后台上传或无界事件流。未实现多标签协调，另一个标签可能持有旧内存；重置只保证当前实例及其异步回调边界。清浏览器数据会失去记录，不能跨设备恢复。
