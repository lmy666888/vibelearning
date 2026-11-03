# Lab Module Guide

2026-11-02。供第一次进入项目的开发者定位工作，不是新增学科或线上运行授权。配合 [Codebase Map](CODEBASE_MAP.md) 和 [审查结论](MAINTAINABILITY_AUDIT.md) 阅读。

## 三个 Lab 的入口与数据流

|Lab|运行登记 / UI 入口|纯逻辑入口|状态、呈现、测试|
|---|---|---|---|
|Math|platform/webWorkspaces.ts → math/components/MathLab.tsx|math/core/functions.ts、calculus.ts、analysis.ts、viewport.ts；models.ts::computeMath|state.ts::createMathWorkspace → models/scene → CartesianGraph；core/math.test.ts、e2e/math.spec.ts|
|Physics|platform/webWorkspaces.ts → experiments/components/PhysicsLab.tsx::ExperimentPlatform|experiments/registry.ts、contract.ts、六个 experiment 文件；旧 electric 还复用 simulations/physics|runtime.ts::createRuntime → workspace/presentations / 各 Canvas；experiments/*.test.ts、e2e/platform/workspace/各实验，scripts/validate_science.py|
|CS|platform/webWorkspaces.ts → cs/components/CSWorkspace.tsx|cs/algorithms/registry.ts → list/tree/heap；cs/core/trace.ts|cs/playback/store.ts → renderers/Visualization；core/algorithms.test.ts、playback/store.test.ts、components/workspace.test.tsx、e2e/cs.spec.ts|

### 数学如何计算

`FunctionModel` 是 allowlist 参数，不执行用户表达式。`valueAt/derivativeAt/limitAt/rootsIn` 处理定义域、间断、缺点和有限数值；`slopes` 独立比较差商与解析导数。`integrate` 提供 left/right/midpoint/trapezoid、方向符号、几何面积、解析参考与误差，`convergence` 使用既定采样序列。`MathState` 验证输入并保存；`computeMath` 静态选模型，返回分析及纯 Scene，React/SVG 只显示并发出用户意图。

视口 `Viewport / bounds / boundViewport / pan / zoom` 在 `math/core/viewport.ts`。计算不再为了读取范围导入 Scene。Scene 仍负责采样与几何表示，不把所有渲染细节塞进 core。`state.ts` 与 scene 中部分类型关联只通过 type import，不等于运行时依赖。

### 物理如何计算

`ExperimentPlugin` 契约为 validateParameters / createInitialState / evaluate；Manifest 和 presets 来自 `shared/experiments.json`。浏览器和后端分别注册六个已知实验，不从 URL/AI 输出加载插件。

- electric：匀强电场解析运动；旧状态适配进新 Runtime。
- lorentz：Boris/Cayley 更新，纯磁场速度检查，固定步长累积。
- spatial：多区场归属、边界事件和有界积分。
- optics：双缝概率/干涉和固定参数下的采样显示。
- kepler：带保护的 Kepler 方程求根与椭圆解析状态。
- collisions：孤立二体连续碰撞时刻及恢复系数模型。

`Runtime` 拥有 active、revision、state、observables、trace、play/pause/reset/advance；Canvas 调 advance 和绘制。参数确认使用现有 editor/runtime 提交，旧快照或跨实验提交被拒绝。保持 timeStep、预算、trace 上限及参数 SI 单位。不要为名称统一重写积分器。

### CS 三种活动务必分清

1. **Reference**：TypeScript 的 generateTrace，已验证 immutable steps，可逐步/播放。列表反转、树前/中/后序、heapify 不执行学生 Python。
2. **Practice**：独立 browser_practice_v1，受审 iframe＋单 Worker 中运行现有 Pyodide。只给公开样例并把 stdout 当不可信数据送已有 backend compare。当前本地 HTTP / Chromium 范围，没有生产沙箱或硬 RAM 上限。
3. **Official Judge**：既有 FastAPI API / Judge0 adapter / hidden cases 保留，但未验证 runtime 时执行禁用。I/O codec 的离线设计不解除 `result_unverified` 门槛。不得把练习通过改成 Accepted。

## 学习和助教接线

- `learning/Journey.tsx` + `learning/lessons/*` 定义原阶段、问题和确定性判断；`progress.ts` 管理带 epoch 的练习票据和保存。
- `intelligence/knowledge.ts` 保持唯一受支持概念关系；数学 topic 元数据从 curriculum 导出，不手写第二个数学目录。
- `AssistantAccess` 接收 labId、topicId、readParameters、contextVersion。`buildSnapshot` 按 Lab 白名单提取有限参数，排除草稿、完整历史、任意 storage 和代码。
- `assistant/core.ts` 只覆盖五个概念。本地文本＋原引擎读数可用，未知问题返回 unsupported / clarification。未来 capability 类型不代表真实网络已启用。
- `learningLoop/coordinator.ts` 为纯转换/概念解析/资源排序；`useLearningLoop` 订阅原 evidence、reassessment，管理临时状态和课程导航；`LearningLoop.tsx` 呈现并管理焦点。不给 Hook 新增评分/持久化权限。
- `intelligence/reassessment.ts`、`reassessmentItems.ts` 和 `learningFeedback.ts` 是原再评估所有者；`platform/adapters/learningProgress.ts` 只读投影。完成流程与掌握认证不同。
- 外部 AI 预览和 Mock 同意链路独立；本次不修改 Provider、预算、Cookie / CSRF、Origin、输出校验或任何启用门槛。

## 常见改动放在哪里

### 增加一个现有学科概念（未来工作流程）

先确认现有实验/题目可产生可核验的学习证据，再同步检查：curriculum 或原课程 → knowledge 主题和概念关系 → 适用的 diagnosis 规则 → lesson/checkpoint → 如有需要的 reassessmentItems/允许范围 → 受审双语讲解和 aliases → i18n → 资源的 metadata / human review 区分 → domain 投影和合约测试。不能只增加一个字符串就宣称学习闭环完成，也不能为了诊断虚造错误证据。保持稳定 ID 或明确设计迁移。

### 增加一个 Physics simulation（未来工作流程）

先明确单位、模型适用域、不变量和独立数值参考；按原 ExperimentPlugin 实现 browser 和必要的 backend validator / physics，更新 shared manifest 与双方静态 registry，选择现有 renderer 或提供局部视图，检查 Runtime 时钟/预算、参数限制、上下文及 preview/stale 规则。补数值/回归/科学检查。不能只登记 capability 就自动获得 AI 修改或执行权限。

### 增加一个 Lab（未来工作流程）

当前 Web `LabId` / `builtInId` 与 Tutor/backend allowlist 仍闭合为三个 Lab。新 Lab 需显式审查 Web contract、knowledge、subjects projection、renderer lazy binding、i18n、导航、state ownership、assistant / evidence 合约和测试。`platform/domain` 的可扩展 JSON 类型不是动态安装器；future fixtures 不应导入生产入口。不必创建空目录或通用引擎，也不在本任务启动任何新学科或 iOS。

## 实际测试方式

使用现有安装，frontend cwd 为项目的 `frontend`：

```sh
npm run typecheck
npm test
npm test -- src/math/core/math.test.ts src/platform/platform.test.ts
npm test -- src/learningLoop src/assistant/Assistant.test.tsx src/intelligence/reassessment.integration.test.tsx
npm test -- src/platform src/experiments
npm run build
```

完整后端、三浏览器、隔离 .env、Mock 安全和可选视频的**本次实际命令及结果**见 [Refactoring Report](REFACTORING_REPORT.md)。不要直接拿生产环境运行这些测试；不要读取真实 key 或让 CI 调真实模型。Pyodide prebuild/predev 只从已安装的固定 npm 版本同步本地资产；本任务没有安装依赖。

## 边界与风格

共享类型优先复用 `platform/contracts`、纯 `platform/domain/contracts`、原 engine contracts；不要把三种 Lab state 强制塞进一个万能 store。纯计算无 React/DOM/network，Hook 只管 UI 编排，API client 与 presentation 分开。新增局部文件采用可读多行格式；本次不批量格式化旧文件、不大范围改 import/public API。现有 scene 兼容导出为已有调用者保留。

M4.4入口更新：纯元数据查询用 `platform/labMetadata.ts`，Web渲染绑定用 `webWorkspaces.ts`；原 `labs.ts` 是兼容facade。新增概念的审核队列与说明见 [内容审查](../M44_CONTENT_REVIEW.md)。

M4.5维护边界：首页与可选本地反馈在`demo/`；语义统计经`analytics/index.ts`，禁止把问题/代码/答案、URL或任意DOM值传入。事件ID映射复用knowledge，客户端不会改变学习结果。LearningLoop只订阅当前原lesson/rule的对象引用；不得缓存或绕过source/expiry校验。新增首页测试与旧裸根Physics测试需使用各自明确入口，原`context=v1`仍兼容。
