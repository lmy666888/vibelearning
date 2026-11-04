# M4.6 Learner Process Review

2026-11-03。`learningContext/review.ts` 是只读聚合；`ProcessReview.tsx` 是通用展示，三个 Lab 共用同一结构。

来源分开：原 `intelligence/evidence` 和 `reassessment` 仍拥有 lesson/checkpoint/结果；新 `activityObservations` 只记录新活动 inspect/predict/practice 元数据，最多 120 条内存记录。检查只能是 observed，不能因点击组件产生 correct/incorrect。预测/本地模型练习有自己的明确问题和确定性比较，不写原 lesson、不制造再评估资格。

展示观察活动、检查/预测数量、原错误来源数量、本地预测错误、原练习与再评估尝试；解释/建议独立于事实。未知项包括 mastery、观看理解、资源因果效果、未观察活动和跨设备历史。没有把“看过动画/视频”当成理解，没有官方新分数。

保留原证据存储/过期/格式和 source-linked reassessment 门槛。新模块的练习仅为 formative-local，不构成原正式 reassessment；用户可继续原课程，而不是在 Twin 中自动获得旧题资格。

限制：新活动记录目前仅当前 document；刷新后可恢复 Twin 输入/步骤，但不恢复新动作历史。跨设备/账号、长期误解轨迹与生成式个性化复盘尚未完成。活跃秒数复用原 analytics per-document clock 的只读 summary，不另计时，不表示理解或累计账号学习时长；源不存在时为 unknown。原证据最多 120 条/30 天，不能称无限期“完整历史”。UI 的过程回顾是确定性汇总，不是 Gemini 评语。全体教学文案仍待人工审核。

打开 review 才调用原 evidence/reassessment 的 load；仅显示助教回答不改变原 loaded 状态。另汇总同一 checkpoint 的错误次数与后来答对的事实，不把“先错后对”表述为永久纠正。新模块本地练习与原题练习分开计数。
