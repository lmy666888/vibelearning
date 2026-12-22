# Codebase Map — VibeLearning AI

审查日期：2026-11-02（America/New_York）。本文描述本地真实代码，不把计划、Mock 或离线扩展探针当成已发布功能。先完成的累计基线提交为 `ad4ab02a93ca601878fbde8fefa2d18eb68267f1`。本次只做局部结构整理。

## 从哪里开始读

1. `frontend/src/main.tsx` → `app/App.tsx` → `app/SubjectNavigation.tsx`、`platform/LabWorkspace.tsx`。
2. M4.4 后 `platform/labMetadata.ts::labMetadata` 是唯一手写元数据源；`platform/webWorkspaces.ts` 按它绑定三个 Web Lab，旧 `labs.ts` 保留兼容导出；`platform/subjects.ts` 从该登记、knowledge、i18n 投影跨学科目录，不另手写课程表。
3. 找数学：`math/components/MathLab.tsx`；找物理：`experiments/components/PhysicsLab.tsx::ExperimentPlatform`；找 CS：`cs/components/CSWorkspace.tsx`。
4. 学习流程从 `learning/Journey.tsx` 读；浮动助教从 `assistant/Access.tsx` / `Assistant.tsx` 读；助教下一步闭环从 `learningLoop/LearningLoop.tsx` / `useLearningLoop.ts` 读。
5. 后端入口 `backend/app/main.py`；Mock 专用启动 `backend/app/mock_dev.py`。本地实践与正式 Judge、确定性助教与生成式 AI 是不同能力。

## 实际目录树（省略第三方、缓存、生成资产）

```text
frontend/
  src/
    main.tsx
    app/                 App、URL 导航、旧版 LegacyApp
    platform/            labMetadata纯登记、webWorkspaces懒绑定、contracts与适配器
      domain/            无 React 的跨学科 wire contracts / 校验 / Registry
      adapters/          Math inspection、原再评估、只读进度投影
    math/
      components/        MathLab.tsx、局部样式
      core/              functions、calculus、analysis、viewport、math.test
      visualization/     scene 数据构造、CartesianGraph SVG、参数与动画
      curriculum.ts      三个数学主题、学段和先修
      models.ts          三个本地计算适配器的静态登记
      state.ts           Math workspace 验证、Zustand、持久化
    experiments/
      components/        PhysicsLab.tsx、控件、读数、旧物理 AI UI
      registry.ts        六实验静态 engine 登记
      runtime.ts         Runtime 生命周期、时钟、revision 与原子提交
      contract.ts        ExperimentPlugin、Manifest、RegisteredEngine
      electric.ts lorentz.ts spatial.ts optics.ts kepler.ts collisions.ts
    workspace/           Physics 画布 / 相机 / 多区域编辑 / 保存 / 科学视图
    simulations/         原电场引擎与通用仿真契约（仍有消费者）
    stores/              原电场状态和全局语言偏好
    components/          原电场 UI / AI / 学习视图 / RuntimeBoundary
    cs/
      algorithms/        list、tree、heap、registry：确定性参考 trace
      core/              trace builder / contracts / 算法测试
      playback/          Zustand 播放状态和时钟
      components/        CSWorkspace、检查器、确定性指导
      renderers/         SVG 结构可视化
      judge/             Monaco、API、题目、草稿、正式执行门槛
      practice/          独立浏览器练习协议 / runner / 草稿 / UI
      ai/ learning/      执行上下文白名单、预测和不变量
    learning/            Journey、progress、原课程/评分
    intelligence/        knowledge、诊断、证据、资源、再评估和 UI
    assistant/           本地助教、快照、显式预览及 Mock Gateway 客户端
    learningLoop/        临时协调 Hook、展示、状态转换、既有练习事件
    local/               demo=local 模式、离线物理指导
    i18n/                英中资源、来源映射与全局语言接线
    services/            旧 AI 客户端、action / lesson、遥测
  public/practice-runtime/   受审 iframe / Worker、许可证
  scripts/                   从既有固定依赖复制 Pyodide 资产
  e2e/                       三浏览器 Playwright 与可选真实视频
backend/
  app/
    main.py                  FastAPI 组装、生命周期与中间件
    api/routes/              health、旧 AI、assistant / Mock
    experiments/             六实验 Python 验证、物理与 v2 AI 合约
    cs/                      判题、I/O codec、比较、题目、readiness
      execution/             Adapter Protocol、Judge0、harness
      problems/hidden.json   后端隐藏测试；不发给浏览器
    governance/              预算、授权、身份边界、同意与禁用 Provider
    schemas/ services/       旧 Tutor / action / lesson 模型及服务
  tests/                     Pytest、Mock 安全、数值和有条件 live 检查
shared/                      experiments / education / CS / AI policy / schema
scripts/                     科学校验、本地启动、离线部署准备检查
deploy/                     部署准备/策略模板；本轮未执行基础设施
docs/                       各里程碑设计、边界、历史结果和 development
reports/                    2026-10-27 项目审计（历史快照）
```

生成的 `frontend/public/practice-runtime/v0.29.3` 由固定 npm 依赖同步并被 Git 忽略。

## 模块职责、依赖与验证入口

|模块 / 真实公共入口|负责什么、主要依赖|状态所有者 / 副作用|现有测试与维护注意|
|---|---|---|---|
|App / SubjectNavigation / LabWorkspace|URL `lab`、`context=v1`、本地 demo、稳定 lazy component；依赖 labs / subjects / i18n|App 监听 popstate；Lab 切换卸载旧组件|platform-foundation、subject-contracts、localization E2E；不是独立 Router 框架|
|MathLab / computeMath / mathModels|12 函数族、变换、斜率/极限、数值积分和图形；依赖 state、core、scene|实例化 createMathWorkspace；本地保存；可停动画；topic 改 URL|math/core/math.test、math E2E；UI 仍较密集，核心数学早已独立|
|PhysicsLab::ExperimentPlatform / createRuntime / experiment|六实验、画布、参数、预览、恢复；依赖 registry、runtime、workspace|platformStore 当前 runtime，workspaceStore 相机/选区；rAF 在画布调用 advance|experiments 单测、workspace / platform / 各实验 E2E、Python science；不是与 Math 共用一个 engine|
|CSWorkspace / algorithm / generateTrace|三类参考算法、指针/递归/堆步骤与检查器|PlaybackStore、时钟、参考设置持久化；编辑器草稿另存|algorithms / playback / workspace 单测，cs E2E；学生 Python 不生成参考 trace|
|CS Practice / runPractice|单公开 sample；opaque iframe + Worker 内 Pyodide|每次新 iframe/Worker、deadline/Stop、受限消息；本地后端比较|practice 单测和 Chromium E2E；无硬 RAM 限制，不是官方判题|
|CS Judge / capabilities / JudgeService|有界 admission、任务/取消、Judge0 接口、隐藏 case / Verdict|后端单进程 Record、queue、readiness；默认禁用|test_cs_*、judge/readiness E2E；真实沙箱未验证，不能用配置绕过|
|LearningJourney / createJourney|原七阶段、预测、观察、练习票据和反馈|journey.store：progress v2；本地 storage key 仍 v1 命名|journey tests/E2E；不是账号、服务端学习档案|
|intelligence/knowledge / diagnosis / resources|5 概念、规则假设、6 个静态视频来源|静态内容；资源选择不产生正确/观看证据；显式 iframe/外链|intelligence、playback-observation、真实视频 opt-in；6 条人工教学审核仍 pending|
|evidence / reassessment / learningFeedback|证据来源、原题和 transfer、结果复核|各自 Zustand / 有界 localStorage；证据120条/30天，再评估20会话|reassessment、integration、learning-loop；这是正确性唯一原所有者，不赋予 mastery|
|Assistant / buildSnapshot / createExplanationProvider|白名单现场参数、5概念本地规则识别、受审讲解和原数学/物理读数|临时请求/取消、快照；不保存问题、不读代码草稿|core / Assistant tests、assistant E2E；不是通用生成式聊天|
|LearningLoop / useLearningLoop / coordinator|资源→回课程→原再评估的 UI 协调，消费旧模块|Hook 内临时状态和订阅；发既有 practice CustomEvent；组件管理焦点|LearningLoop、coordinator 和全链 E2E；不另建 store/评分|
|platform/domain / SubjectRegistry|版本化数据、归属、先修、interaction / authority 校验|纯数据、无网络/React；适配器只读投影旧状态|domain、learningProgress、subject-contracts；旧 Lab / Topic 联合仍有限集合|
|MockGateway / mockGatewayClient / backend assistant routes|Browser→同意 preview/grant→确定性 Mock 的完整 HTTP 链路|loopback session/CSRF、single-use grant、metadata audit、有界并发；不是生产身份|test_mock_gateway / assistant_gateway、mock-gateway E2E，覆盖 replay、伪造、取消和 kill switch|
|旧 AI / Provider|保留原 explain / plan / lesson API 合约、preview 和 stale 检查|治理层 admission；OpenAICompatibleProvider 只接受精确 MockTransport|原 AI/backend tests；环境变量不能启用真实 HTTP|
|i18n / languageStore|单一全局语言偏好，旧源码文案映射|持久化语言；React 订阅|i18n / localization；sources.json 是旧字面文案映射，非第二个课程源|

## 依赖与通信图

```mermaid
flowchart TD
  App[App / URL navigation] --> Labs[platform/labMetadata + subjects]
  App --> Bindings[platform/webWorkspaces]
  Bindings --> Labs
  Bindings -->|static local lazy imports| Math[MathLab]
  Bindings -->|static local lazy imports| Physics[PhysicsLab / ExperimentPlatform]
  Bindings -->|static local lazy imports| CS[CSWorkspace]
  Math --> MS[Math workspace store]
  MS --> Core[Math core + viewport]
  Math --> Models[computeMath / scene]
  Models --> Core
  Models --> SVG[CartesianGraph]
  Physics --> RT[Runtime / platformStore]
  RT --> PE[6 Physics engines]
  Physics --> Canvas[workspace Canvas + editor]
  Canvas -->|frame advance / render| RT
  CS --> Playback[CS playback store]
  Playback --> Trace[3 reference trace engines]
  CS --> Practice[Browser Practice / iframe + Worker]
  Practice -->|public sample only| Compare[FastAPI practice compare]
  Math & Physics & CS --> Assistant[Assistant snapshot / local explanation]
  Assistant --> Loop[LearningLoop UI + useLearningLoop]
  Loop --> Intel[original evidence / reassessment / resources]
  Intel --> Storage[original bounded browser storage]
  Loop -->|existing lesson event| Journey[LearningJourney]
  Journey --> Intel
  Assistant -->|explicit Mock consent / HTTP| Gateway[FastAPI assistant + governance]
  Gateway --> Mock[In-process deterministic Mock]
  Gateway -. disabled .-> Gemini[Gemini transport]
  CS -->|capability read; execution blocked| Judge[FastAPI Judge / readiness]
  Judge -. result_unverified .-> J0[Judge0 adapter]
  Subjects[Pure domain contracts + readonly adapters] --> Labs
  Subjects -->|readonly progress projection| Loop
```

“本地助教”本身不需要后端；Mock Gateway 是显式独立测试流程。Math/SVG 和参考算法不经 FastAPI 每帧计算。Physics 的浏览器引擎和 Python 科学/AI校验保持独立实现与交叉测试。视频仅在用户动作后使用已登记官方播放器/外链，无动态搜索。

## 维护约定

- 路由、concept/topic/experiment/problem IDs、storage key/version 和判分 authority 均有历史消费者，先查引用及旧数据测试再改。
- feature 目录内保持“纯计算 → 状态/编排 → 展示”的方向。无需把三个现有 Lab 全部搬入新 `labs/`。
- `math/core/viewport.ts` 是纯几何所有者；`scene.ts` 为既有调用者保留兼容导出，避免无意义 public API 迁移。
- `PhysicsLab.tsx` 是真实入口重命名，导出的 `ExperimentPlatform` 未重命名；历史里程碑文档中的 `Platform.tsx` 路径保留作为历史事实。
- 不把旧 `LegacyApp` / `simulations` 当作无用代码删除：`context=v1` 路径及电场 Runtime 仍依赖它们。
- 不增加万能共享 engine / service locator。先在真实消费者间确认共享语义，尤其区分参考 trace、可观察学生输出、学习证据和官方 Verdict。

M4.4更新：教学状态、资源治理、纯registry和portable snapshot详见 [M44 Portable Contracts](../M44_PORTABLE_CONTRACTS.md) 与 [M44 Registry](../M44_LAB_REGISTRY_DECOUPLING.md)。本图保留既有系统责任概览，新的单源关系以这两份文档为准。

M4.5：`demo/Landing.tsx`为裸根首页，`demo/navigation.ts`只记录用户明确选择的允许入口；原Lab/deep links/legacy仍由App处理，LegacyApp改为lazy。`demo/DerivativePath.tsx`连接原图像/参数/课程锚点，`demo/Feedback.tsx`为固定选项本地反馈。`analytics/`只接收验证后的枚举/ID/桶与时间摘要，生产no-op，DEV显式inspection；不提供新评分/证据/网络authority。实现、范围和后续公开部署门槛见 [M45 Acceptance](../M45_ACCEPTANCE.md)。
