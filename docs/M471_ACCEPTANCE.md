# M4.7.1 本地交付与验收

日期：2026-11-04（America/New_York）。分支 `feat/release-hardening-scientific-qa`，起点 `bf2d14c84d9863a8d71ab302bc09f5bc98750c63`。已核验 M4.6 `3f51e2a7e36befda340ce2df27d242130a661a74`。M4.8 原交付为 partial，不把本轮当成公开 Beta 批准。

## Gate 状态
|Gate|真实状态|证据与限制|
|---|---|---|
|A|完成|全量基线、实际390px浏览器复现；旧七阶段能在已知控件下完成，问题是阶段内交互和反馈缺口|
|B|已实现并浏览器通过|中英文七阶段、阶段内原图像、点控制、数值重试、真实观察和回顾、刷新与历史导航；先通过30项再进入后续Gate|
|C|本地路径实现；真实生成阻塞|用户另行批准≤$0.02/10次。实际首个Google countTokens返回404；0次generateContent、0次真实生成成功。kill已确认、专用进程停止|
|D|本地原创变式与来源候选完成；外部检索关闭|15个解析恒等式变式；OpenStax公开核验metadata/link-only；没有检索到可评分外部题或模型生成题|
|E|小型已实现集合|三曲面、截线、切平面、解析梯度、等高线带、方向导数、向量矩阵、有限概率统计；高级内容仅规划|
|F|已实现并专项通过|第四Lab、可控梯度下降、2→2→1网络、九参数反向传播与本地实践|
|G|已实现有界本地集成|17项LearningContext活动、7条跨Lab关系、共享学习Loop/视频目录/过程记录；ML无已核验视频则诚实为空|
|H|实际结果见TEST_RESULTS|本地全量测试、科学与安全检查、性能采样；仅对已验证文件作本地allowlist提交，不推送或部署|

## 最主要的可用路径
`/?demo=local&lab=math&topic=math-derivatives` → 引导课程 → 目标 → 概念/本地助教 → 实际预测 → 在本阶段图像设a、非零|h|≤0.5并记录 → 练习a=1,h=0.01，输入2后改2.01或201/100，记录实验 → 查看预测/观察/错误纠正/视频目录 → 标记完成 → 刷新恢复/复访/返回自由Lab。旧选择题同样是有效形成性练习；不强制先犯错来获得课程完成。

ML：`/?demo=local&lab=ml&topic=ml-gradient-descent` 或 `ml-neural-network`。单步和播放均为本地确定性计算。完成活动回顾是本地参与报告，未接入旧来源关联再评估或云端成绩。

## 明确未完成/未授权
真实Gemini输出及完整live矩阵、授权搜索provider、真正外部可评分题、人工教学批准、实体手机/读屏器、公开部署、官方Judge、真实身份账户旅程、生产Analytics均不声明完成。无新增依赖，无push/deploy/merge。历史14张截图保留且不纳入提交。

相关文档：JOURNEY_REPAIR、GEMINI_LIVE_READINESS、EXERCISE_RETRIEVAL、MATH_EXPANSION、MACHINE_LEARNING_LAB、NEURAL_NETWORK_MODEL、CROSS_LAB_KNOWLEDGE_GRAPH、LEARNING_REVIEW、SECURITY_REVIEW、TEST_RESULTS。

## 交付判断
本地学习流程与新实验已完成实现和相应自动验收；本里程碑作为本地功能交付，不作为真实AI/外部检索或公开Beta完成。下一优先事项是明确Gemini模型/端点可用性后重新审批最小live矩阵，以及原教学内容人工review；不是继续扩大云基础设施。曲面重建延迟与新模型持久化/云端整合仍需后续专项。

## 本地Git交付
源代码/测试提交：`b92f0aa6607d4586a0d36d2c3e10d64fad0c8da0`（73个显式allowlist文件）。文档和聚合证据单独提交，最终SHA由终端报告给出。未推送、未合并、未部署。原14张历史截图哈希一致且仍未跟踪；未将其纳入提交。后端app/tests/shared共148文件与最终无凭据测试副本字节一致。
