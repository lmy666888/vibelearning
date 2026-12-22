# M4.6 LearningContext

2026-11-03。共享 policy 是 `shared/learning-context-policy.json`；前端 decoder 为 `learningContext/context.ts::validateContext`，后端为 `governance/learning_context.py::LearningContext`。

12 个活动（原 5 + CS 5 + 单位圆/简谐运动）有明确 lab/concept/facts/resource 所有权。新活动使用自己的 ID，没有伪装成原链表课或给旧 lesson 发完成证据。TS 类型之外还执行运行时校验；未知字段、无效 ID、跨活动字段、超限数组/动作/资源均拒绝。

Context v1 包含 modelVersion、locale、revision、snapshotId、stepIndex、所选 component/connection、最小 facts、最多 12 recentActions、8 evidence IDs、4 resource IDs、5 capabilities。事实最多 16 字段，文本参数 80 chars，数值有限且绝对值不超过 1e9，数组最多 16 个小整数；总 UTF-8 上限 12 KiB（HTTP 包装仍受原 body 总上限限制）。无 editor code、stdout、完整浏览器存储、cookie、凭据或历史全文。

Twin context 从同一个 trace/index 构造，snapshot ID 含 trace/step/run revision；新输入/reset 增加 revision。Math/Physics 新模块使用确定性数值，旧 Assistant 通过 `legacyContext` 投影已有白名单参数并展示，不改变原答案/评分所有者。

当前 `evidenceIds` 在新 Twin 请求中为空；最近动作仅为该活动的有界元数据。跨 Lab 过程汇总由只读 review 消费原证据，不自动把完整历史上传 Mock。需要证据增强的未来 Tutor 应按来源逐条投影，不能以本契约存在声称已经发送全部学习历史。

收到响应后检查 mode、原 snapshot/step、已登记 concept/inspection/resource ID 和 nextAction。答案不能写进度、改成绩、执行代码或打开模型生成 URL。客户端 facts 不等于后端硬件/考试真实性证明；Mock 明示该限制。
