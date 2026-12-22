# 2026-11-03 — M4.6 Computer Digital Twin

## 日期与目标

2026-11-03（America/New_York）。以最新 Digital Twin 附件替换先前同名 Production Beta 的后续方向；保留既有提交与工作区。目标是本地可运行的参考计算机执行环境、上下文助教、严格语言资源及少量科学活动，而不是部署或启用真实服务。

## 实现

- 真实 Three.js WebGL 场景，18 个组件、20 条有向连接、事件驱动流、相机/选择/爆炸/透明/隔离/全屏、mobile tabs 和失效 fallback。
- QuickSort 主场景；HeapSort/BinarySearch/BST/HashTable 的有界确定性 trace、状态/伪代码/结构/预测/复杂度。
- shared LearningContext、严格前后端 decoder、local-deterministic 与真实 HTTP Mock 的 preview/grant/explain、安全预算复用、取消/过期答案/HTTP deadline。
- 复用原 Loop 状态机的活动入口、只读学习过程聚合；原评分和 source-linked reassessment 不变。
- 默认严格语言资源，显式跨语言 opt-in、缓存与 disabled 外部搜索 adapter，不造链接/人工审核。
- 单位圆与理想 SHM 小活动；原数学/六物理引擎不改。

## 文件与架构决策

新增 computerTwin/、learningContext/、visualModules/，backend learning_context route/contract/test，共享 learning-context-policy.json；修改 CS/Math/Physics 的局部入口、原资源过滤/协调器、Assistant 的只读接入和相关测试。具体 66 文件 allowlist 由 Git diff/交付核验，不包含既有 Beta UI、reviewer package、旧脚本与截图。

用户明确批准固定 three/@types 及 6 间接包，安装禁 lifecycle scripts；其他现有 package 没有升级。几何在本地生成，trace/index 是单一事实来源，3D 渲染只插值，不取代算法/评分。新 AI 复用原 session/CSRF/consent/admission，不创建生产身份或计费 authority。

## 测试与实际结果

- TS/build passed，工作树 1106 Vitest passed /66 files；明确 index 导出的独立提交候选另 1072 passed /64 files（排除原未提交 34 项）。
- Pytest 安全副本 960 passed /27 skipped /1 deselected，原 Git metadata 另 1 passed；213 安全子集不重复加总。
- 全三浏览器 476 passed /31 skipped /0 failed，507 total；最后 HTTP deadline 补强后受影响三浏览器 54 passed，另 2 个 deadline/cancel 单测已包含于 1106。
- 原 science 6 experiments /704 samples passed。
- 生产 preview 控件和性能观测、早期失败、跳过条件和命令详见 M46_TEST_RESULTS / M46_PERFORMANCE；实测不是 FPS 或无泄漏证明。

## 发现与修正

严格语言修复揭示旧测试默认英文 fallback 的假设；改为明确 opt-in 后继续全部原播放器/再评估断言。review 自动加载改变原 loaded flag 的只读保护失败后改为用户展开时才加载。开发中 HMR 期间 debug 用例出现队列隔离问题，原断言未弱化；冷 server 和全量复测通过。初次独立控件脚本以合成 Escape 退出 headless fullscreen 未生效，改为真实产品 Fullscreen toggle 并验证进入/退出，没有绕过点击或修改应用权限。

## 限制与下一步

真实 Gemini/外部搜索/正式 Judge/生产 analytics 保持 disabled，0 人工教学审核批准。当前新活动记录是有界 document 内观察，非长期跨设备进度。硬件为单核教学简化，不是真实遥测。长期 heap 增长未归因；需要人工内容审阅、低端 GPU/真机/辅助技术与新同语言资源后再讨论外部激活。

## Git

起点 c8300a8cfd228101a305c3086fc8af47750e7e0d，保留 0f9a61b 与 M44/M45 历史。本轮仅授权的本地 allowlist 提交，SHA 在最终交付及 git log 核验；无 push、merge、reset、历史重写、部署或云操作。Physics 同文件旧 pointer-capture 修复保留未提交；历史 14 截图 hash 不变。
