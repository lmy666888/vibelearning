# VibeLearning AI — Current State Audit

审计日期：2026-10-27（America/New_York）  
项目：`/Users/mingyi/Projects/vibelearning-ai`  
分支：`feat/release-hardening-scientific-qa`  
HEAD：`f63a0e647a8d74239a5264b2e47b5f7d8cad2a78`  
性质：只读代码、配置、测试与运行验证审计；本文件是唯一允许新增的项目文件。

**审计基线与证据规则。** 开始时已有 `backend/app/experiments/lorentz.py` 的一个空行改动，予以保留；本报告描述当前工作树，不能简单等同于远端 main。Git 清单共 239 个已跟踪文件；排除环境文件后，237 个非敏感文件用于清单、隔离副本及内容指纹检查。没有读取实际 `.env`、生产 secret 文件或凭据值。测试在项目外、没有真实环境配置的源码副本运行，复用现有依赖，不安装或升级。文档与既往报告仅作为历史材料；下文明确区分本次测试、远端既有 CI、静态推断与未验证事项。

## 1. Executive Summary

**项目已实现一个有真实数值模型、统一实验工作台与受控 AI 接口的物理学习 MVP；它超出了静态 Demo，但还不能被视为经过真实教学效果验证、可直接规模化运营的 AI 学习 SaaS。**

- 六类注册实验均有 TypeScript / Python 科学实现、参数边界、可视化与数值测试：匀强电场、二维 Lorentz 力、多区域电磁场、双缝干涉、Kepler 轨道、双体碰撞。共有 33 个注册预设。
- 默认入口是三栏统一工作台，不是课程首页；还有 `?context=v1` 的旧版电场学习界面。模拟在浏览器本地执行，不依赖 AI 或后端持续计算。
- AI 接口确实接收当前实验的不可变快照，后端独立重算科学量；支持解释、单动作提案、最多五步的课程和观察评价。动作经过双端校验，最终由用户确认后在浏览器原子应用。它是**具有上下文与受限交互能力的 Tutor**，并非只有普通聊天 UI，也不是能自由执行工具的自主 Agent。
- 本次验证：**231 项 Vitest 通过；431 项 Pytest 通过、3 项跳过、1 项取消选择；126 项三引擎 Playwright 全通过；严格类型检查与生产构建通过。** 六域独立科学验证通过，336 条离线策略语料已执行。没有本次真实 Gemini 请求。
- **重要反例：** 在真实 ASGI 路由与真实适配器、仅上游网络被 Mock 的隔离检查中，正确快照的负电荷加速度为 −0.4000000000000001 m/s²，故意返回“向上、+999 m/s²”的模型自然语言仍以 HTTP 200 接受。这证明“物理快照经过验证”不等于“AI 讲解的每句结论经过验证”。
- 有 Docker / Nginx / Redis、就绪检查、匿名签名会话、调用与预算限额、AI 开关、隐私克制的指标基础；没有用户账号、学习数据库、云进度、完整课程体系或跨进程学习分析。实际 HTTPS 部署和真实模型教学质量尚未在本次验证。

**计数口径：** 本报告 F01–F16 共 **16 项核心能力**有当前源码和本次自动化证据，其中 F01–F06 是六类科学实验。这个数量不等于 16 项商业产品能力全部完成；F17 之后的在线 AI、运维和平台能力另行评级，不用 Mock 成功冒充真实模型成功。

## 2. Project Structure

以下是忽略 `.git`、依赖、虚拟环境、缓存、构建结果及敏感文件后的职责树；重复同类文件合并列示。

```text
vibelearning-ai/
├── frontend/
│   ├── src/main.tsx                         React 启动、错误边界与事件报告
│   ├── src/app/{App,LegacyApp}.tsx           默认工作台 / 旧版电场入口
│   ├── src/experiments/
│   │   ├── contract.ts, registry.ts          科学插件契约、显式六域注册
│   │   ├── electric,lorentz,spatial.ts        电磁模型
│   │   ├── optics,kepler,collisions.ts       其他科学模型
│   │   ├── runtime.ts,context.ts             生命周期、Zustand、快照
│   │   ├── actions.ts,learning.ts            动作及课程独立复核
│   │   └── components/                      工作台、控制、读数、AI 流程
│   ├── src/workspace/                       Canvas、相机、区域编辑、教育指南、恢复
│   ├── src/simulations/                     旧电场解析引擎、坐标及 v1 上下文
│   ├── src/stores/                          旧模拟/课程状态、语言
│   ├── src/services/                        v1 请求、共享 AI 限额反馈、遥测
│   ├── src/components/                      旧版布局、学习和 AI 组件、错误边界
│   ├── src/test/                            测试用动作/课程数据，非线上默认回答
│   ├── e2e/                                11 个浏览器规格文件及共享 Mock 帮助函数
│   └── package*.json, *config.ts             依赖锁、Vite/Vitest/Playwright/TS 配置
├── backend/
│   ├── app/main.py,environment.py            FastAPI 装配、指定路径环境加载
│   ├── app/api/routes/                      v1 AI、健康路由
│   ├── app/experiments/                     六域 Python 引擎、v2 上下文与 AI 流程
│   ├── app/services/{ai,physics}/            适配器、Prompt、v1 服务、物理复核
│   ├── app/schemas/                         严格 Pydantic 请求/响应
│   ├── app/governance/                      策略、签名会话、调用网关、配额/预算
│   ├── app/{readiness,preflight,observability,request_limits}.py
│   ├── tests/                              13 个测试模块 + conftest.py
│   └── pyproject.toml,uv.lock               Python 范围和锁定依赖
├── shared/
│   ├── experiments.json,education.json      六域清单、双语学习指南
│   ├── simulation-controls.json             v1 控制规范
│   ├── fixtures/                           六类跨语言快照契约样本
│   ├── scientific/                         六域科学公式、范围、误差与局限清单
│   └── security/                           策略与合成对抗评估语料
├── scripts/                                科学验证、AI 离线/可选在线评估、生产 smoke
├── deploy/                                 两个 Dockerfile、Compose、Nginx、secret 模板
├── .github/workflows/ci.yml                 前后端、三引擎 E2E、Redis、依赖检查
├── docs/                                   API、架构、科学说明、决策、开发/发布历史
└── reports/VIBELEARNING_CURRENT_STATE_AUDIT.md
```

非敏感已跟踪文件中，Python 59 个、`.ts` 70 个、`.tsx` 38 个；这三类共约 6,810 行，包含测试与脚本。业务代码常把复杂逻辑压缩到很长的单行，行数不能作为复杂度或质量指标。没有发现 Vercel 配置、服务端数据库模型/迁移、独立账户服务或课程内容服务。

## 3. Technology Stack

| 层 | 当前证据 | 说明 |
|---|---|---|
| 前端 | React / React DOM 19.3.0、TypeScript 7.0.2、Zustand 5.0.15 | `frontend/package.json`；TS `strict: true`，覆盖源码、配置、E2E |
| 构建/样式 | Vite 8.3.4、Tailwind CSS 4.3.3 | Vite React/Tailwind 插件，另有大量工作台原生 CSS |
| 可视化 | 原生 Canvas 2D、少量 SVG | RAF、ResizeObserver、Pointer Events；没有 Three.js/WebGL 或 Worker |
| 前端测试 | Vitest 5.0.4、Testing Library 16.3.3、jsdom 30.1.2、Playwright 1.64.0 | 24 个单元/组件测试文件；11 个 E2E 规格 |
| 后端 | Python 3.13；FastAPI、Uvicorn、Pydantic、HTTPX、python-dotenv、Redis 客户端 | 本机现有环境分别为 Python 3.13.15、FastAPI 0.143.0、Uvicorn 0.54.0、Pydantic 2.14.1、HTTPX 0.28.1、dotenv 1.2.4、Redis 客户端 8.1.0、Pytest 9.1.1；依赖有 `uv.lock` |
| AI | 自建 OpenAI-compatible HTTP 适配器 | 请求 `/chat/completions`、JSON object 响应；不是 Google SDK 或 OpenAI SDK；模型名由服务端配置 |
| 存储 | 浏览器 localStorage；开发内存配额 / 生产 Redis 配额 | Redis 保存限额与预算，不是用户学习数据库 |
| 部署 | Node 24 构建、Python 3.13 后端、非 root Nginx、Redis 7.4.11、Compose | 有模板；当前 Docker daemon 无法连接，未进行容器验证 |

本次只记录环境变量名称：`LLM_API_KEY`、`LLM_BASE_URL`、`LLM_MODEL`、`LLM_TIMEOUT_SECONDS`、`FRONTEND_ORIGINS`、`VITE_API_BASE_URL`、`AI_ENV`、`AI_ENABLED`、`AI_REDIS_URL`、`AI_SESSION_SECRET`、`OPS_METRICS_TOKEN`、`REDIS_TEST_URL`；配额支持 `AI_MINUTE`、`AI_DAILY`、`AI_NETWORK_MINUTE`、`AI_NETWORK_DAILY`、`AI_GLOBAL_DAILY`、`AI_CONCURRENCY`、`AI_INPUT_TOKENS`、`AI_ORDINARY_OUTPUT`、`AI_LESSON_OUTPUT`、`AI_RETRIES`、`AI_CONTEXT_BYTES`、`AI_BODY_BYTES`、`AI_MAX_MESSAGES`、`AI_PROMPT_CHARS`、`AI_TIMEOUT`、`AI_DAILY_USD`、`AI_INPUT_PRICE`、`AI_OUTPUT_PRICE`。生产入口还接受上述四类敏感配置的 `_FILE` 名称。**没有读取其现有值，不能据此确认当前实际模型或密钥有效。**

## 4. Current Feature Matrix

状态衡量的是该行明确限定的能力。`Fully Implemented` 不表示真实世界全部物理范围、真实模型质量或生产 SLA 已获认证。测试列均指本次运行的相关文件；AI 网络被 Mock 的事实单独标示。

| ID / 功能 | 状态 | 用户实际行为及实现 | 主要源码 | 后端/AI 依赖；测试 | 当前限制 |
|---|---|---|---|---|---|
| F01 匀强电场 | Fully Implemented | 改 q/m/E/初始位置速度，播放轨迹及力、加速度；闭式运动学 | `frontend/src/simulations/physics/uniform-electric-field/physics.ts`、`experiments/electric.ts`；后端 `experiments/registry.py` | 本地模拟无依赖；physics/experiments 测试、科学脚本、E2E | 经典二维单粒子、恒定场；无重力/自场 |
| F02 Lorentz 力 | Fully Implemented | 调 E 与 Bz，比较曲率、磁力、能量及漂移；Boris/Cayley | 双端 `experiments/lorentz.*`、`runtime.ts` | 无在线依赖；独立解析参考、二阶收敛、守恒、E2E | 受步长/时长/角度限制；无相对论、辐射 |
| F03 多区域电磁场 | Fully Implemented | 在矩形区域中穿越电/磁场；叠加启用区域 | 双端 `experiments/spatial.*`、`WorkspaceCanvas.tsx` | 无在线依赖；边界/重叠/角点/跨语言/E2E | ≤12 区域，分段恒定场；近似边界时间，不是 Maxwell 求解器 |
| F04 双缝干涉 | Fully Implemented | 调波长、缝宽/间距、屏距，查看强度及种子采样探测点/直方图 | 双端 `experiments/optics.*`、`OpticsCanvas.tsx` | 无在线依赖；光学数值、概率、fixture、E2E | Fraunhofer 标量模型，1001 点、最多 5000 事件；不是量子轨迹 |
| F05 Kepler 轨道 | Fully Implemented | 椭圆、焦点、速度、引力、等时面积与第三定律图；时间轴 | 双端 `experiments/kepler.*`、`KeplerCanvas.tsx` | 无在线依赖；独立轨道解、残差/守恒、E2E | 孤立两体相对坐标、e≤0.9；无摄动/相对论 |
| F06 双体碰撞 | Fully Implemented | 1D/2D、恢复系数、实验室/质心系、接触定位及能量/动量比较 | 双端 `experiments/collisions.*`、`CollisionCanvas.tsx` | 无在线依赖；独立冲量/接触参考、极值、E2E | 仅两个无旋转无摩擦物体、单次碰撞，无墙和多体接触 |
| F07 统一工作台/切换 | Fully Implemented | 下拉切换六域；销毁旧运行时/AI 面板，加载域专用 Canvas/Inspector | `Platform.tsx`、`runtime.ts`、`presentations.tsx` | 无后端依赖；isolation、release、platform E2E | 单页单活跃实验；无课程目录、多个工作空间 |
| F08 参数及播放控制 | Fully Implemented | 输入/滑条、暂停/重播、速度；合法参数一次提交后暂停并重置 | `Controls.tsx`、`runtime.ts`、`simulationStore.ts` | 无后端依赖；store/workspace/E2E | 即时提交导致每次有效输入重置，不是保留进行中状态的热更新 |
| F09 预设与基线比较 | Fully Implemented | 33 个预设；保存一份当前观测值基线作比较 | `Platform.tsx:29–35`、旧版 `comparison.ts` | 无后端依赖；presets/comparison/workspace/E2E | 默认版仅一份内存读数基线；不保存多条实验轨迹或历史结果 |
| F10 可视化/响应式工作区 | Fully Implemented | 场箭头、磁场符号、矢量/轨迹开关；平移缩放、画布高度、窄屏页签 | `WorkspaceCanvas.tsx`、`ScientificCanvas.tsx`、`workspace.css`、`CanvasHeightHandle.tsx` | 无后端依赖；DPR、resize、390px 布局、三引擎 E2E | 电磁矢量归一化，不能按箭头长度直接比较大小；未验证真机或屏幕阅读器全流程 |
| F11 区域编辑器 | Fully Implemented | 添加/复制/删除/启用/命名、移动缩放/吸附、撤销重做 | `RegionEditor.tsx`、`editor.ts`、`WorkspaceCanvas.tsx` | 无 AI 依赖；workspace 单测、拖拽 E2E | 仅电磁矩形编辑，撤销最多 40 步；非跨实验统一内容编辑器 |
| F12 双语教育指南 | Fully Implemented | 查看概览、目标、方程、步骤、误区及提问提示；中英文切换 | `Education.tsx`、`shared/education.json` | 本地内容；workspace-ui、release E2E | 是作者编写的内容，不是 AI 动态教材；整体 UI 尚未完全中文化 |
| F13 旧版作者课程/电场界面 | Fully Implemented | `?context=v1` 进入自由实验/AI/引导模式；四步静态课程 | `LegacyApp.tsx`、`GuidedLesson.tsx`、`uniformElectricField.ts` | 作者课程无后端；learning、guided-learning E2E | 静态 Previous/Next 不评价答案；它与 AI 生成课程是不同功能 |
| F14 本地恢复 | Fully Implemented | 刷新恢复当前实验参数、相机、可见性、语言和有效课程草稿 | `persistence.ts`、`Platform.tsx:22,36`、`PlatformAI.tsx:20–21` | localStorage；workspace 单测、刷新 E2E | 仅一个浏览器一个活动工作区；暂停/时间归零，须重新确认步骤；不恢复轨迹、完整对话或云账户 |
| F15 科学上下文契约 | Fully Implemented | AI 请求关联版本、域、参数、查询、观测、revision、snapshot；双端重算 | 双端 `experiments/context.*`、共享 fixtures | 后端复核用于 AI；跨语言及篡改拒绝测试 | FNV 是关联指纹，不是签名；用户提供的状态不构成真实操作记录 |
| F16 安全确认/过期保护 | Fully Implemented | 预览 before/after，确认后原子应用；参数变动/切换拒绝旧提案 | 双端 actions、`PlatformAI.tsx:23–39,54`、`runtime.ts:15` | 机制可离线/Mock 验证；actions、isolation、E2E | 保护执行边界，不证明 AI 理解意图；仅时间推进可仍确认重置提案，但 UI 提示旧读数 |
| F17 Context-Aware AI 讲解 | Partially Implemented；线上 Broken / Unverified | 明确提交问题和快照，显示答案/概念/规范方程、旧快照提示 | `PlatformAI.tsx`、`client.ts`、后端 `experiments/ai.py`、provider/gateway | 需后端及真实 Provider；六域 ASGI+Mock、组件/E2E 已通过 | 当前凭据/模型/配额未读取，未 live；自然语言错误可通过 |
| F18 自然语言控制 | Partially Implemented；线上 Broken / Unverified | AI 生成一个白名单动作，解释、确定性预览后由人执行 | `experiments/ai.py:19–31,79–105,169–173`、前端 `actions.ts` | 需模型理解意图；计划/校验全链路 Mock 通过 | 不是实时自主闭环控制；不能任意代码执行、导入新实验或绕过确认 |
| F19 AI 多步学习 | Partially Implemented；线上 Broken / Unverified | 目标→1–5 步课程→逐步确认→观察→回答→反馈→下一步/完成 | `PlatformAI.tsx:16–54`、`learning.ts`、后端 `Step/LessonDraft/enrich` | 生成及评价需 Provider；六域四操作、学习状态机及 E2E | bounded 线性计划，非自适应长期路径；学习完成状态是本地建议性记录 |
| F20 观察评价/学习结果 | Partially Implemented | 分类 correct/partial/incorrect/clarify，给提示；只有正确且 continue 才前进 | 后端 `experiments/ai.py:152–181`、前端 `PlatformAI.tsx:36–53` | 需模型；反馈 schema/过期/重试 Mock 测试 | 没有独立认知诊断、分数校准、知识掌握量表或学习效果实验 |
| F21 AI 资源与安全治理 | Partially Implemented | 匿名签名会话、scope、共享限额/预算/并发、去重、取消、kill switch | `governance/*`、`readiness.py`、`aiGovernance.ts` | 生产依赖 Redis/安全配置；内存/ASGI 本次通过，真实 Redis 本次跳过 | 匿名会话非账号；代理身份合并；费用是估算；scope 主要依赖模型 |
| F22 部署/可观测性 | Partially Implemented | Docker/Nginx/Redis、live/ready、私有聚合指标、客户端有限错误事件 | `deploy/*`、`observability.py`、`RuntimeBoundary.tsx` | 运维设施；配置/ASGI tests 通过 | 实际容器/TLS/恢复演练未执行，无集中采集/报警配置 |
| F23 完整中文化/无障碍 | Partially Implemented | AI 语言和教育目标中文；label、键盘相机和高度调节 | `Controls.tsx`、`Education.tsx`、CSS、CanvasHeightHandle | 部分组件及 E2E | 大量按钮、预设、科学术语仍英文；无完整 WCAG/辅助技术验收 |
| F24 自动生成任意新实验/通用工具 Agent | Not Implemented | 没有用户可用入口；现有 AI 只组装已注册参数/预设 | 显式 registry、动作白名单、Prompt 禁止执行 | 无对应完整测试 | 文档里的 staticModel 示例是 Prototype / Demo，未注册为产品功能 |
| F25 账号/云学习进度/多端续学 | Not Implemented | 没有登录、用户数据、课程历史、云同步 API | localStorage 与后端路由清单 | 无 | 匿名 quota cookie 不能替代用户账户与数据权限 |
| F26 个性化/学习分析/教师与 SaaS | Not Implemented | 无持久 learner model、知识图谱、班级、作业、付费或租户管理 | 缺少数据模型/路由/界面；现有反馈仅当前步骤 | 无 | 不能把运行指标、localStorage progress 或一次 correct 当成这些功能 |

没有发现线上默认返回测试 fixture 的路径；Mock 集中于测试/评估。缺少模型配置时接口返回错误，不能把这种情况描述为“自动切换到可用 AI Demo”。未发现核心实验只画静态占位而不执行科学计算。

## 5. Frontend Architecture

### 5.1 入口、组件与状态

`main.tsx` 安装有限错误上报并用 StrictMode/RuntimeBoundary 包住 App。App 根据 URL 参数选择旧界面，否则 lazy-load Platform；没有 React Router、多页面课程路由或服务端渲染。实验选择和学习模式主要是本地状态。

科学模型使用不含 React 的 `ExperimentPlugin<P,S,O,Q>`，注册边界实际统一成 `Data = Record<string,unknown>`。manifest 描述参数路径/单位、预设、观测、方程、操作与 renderer，减少 UI 对具体模型的硬编码；严格性主要靠运行时验证，而非端到端自动生成的静态类型。

`platformStore` 持有当前 runtime 和 epoch；每个 runtime 有独立 Zustand vanilla store，保存 parameters/query/state/observables/revision/status/trace/speed。切换时 `destroy()` 旧实例、暂停并递增 epoch，旧 AI 组件卸载取消请求。旧电场通过适配器映射原 `simulationStore`，并未彻底移除 v1 双轨实现。

### 5.2 数据流与渲染

```text
参数输入 / 预设 / 区域编辑 / 人工确认动作
 → 领域 validateParameters
 → runtime.commit（检查域、版本、revision）
 → 一次 Zustand 更新：参数 + 重置科学状态 + 暂停
 → Canvas 下一帧读取 store；观察面板按约 5Hz 订阅读数
 → 明确 AI 提交时 makeContext 独立重算并冻结快照
```

Canvas 自己用 RAF 驱动 advance 并直接绘制，避免将每个绘图命令交给 React。相机与高度/选择/可见性位于 `workspaceStore`，不污染 SI 科学参数。DPR 上限 4，ResizeObserver 更新 backing buffer，轨迹最多 2000 点，frame dt 截断 0.05 秒；长时间后台暂停不保证真实墙钟时间追赶。

工作台有可调侧栏、Focus、窄屏 parameters/canvas/ai 页签、固定上下界的画布高度手柄。播放与 AI fetch 独立；本次 E2E 验证等待/错误时模拟仍能推进。

### 5.3 网络与错误

`requestAI → aiFetch → fetch(credentials:include)`；默认相对 `/api`，支持构建时 `VITE_API_BASE_URL`。客户端超时上限 130 秒并支持 AbortController。共享治理错误显示本地化限额/重试提示；其他错误用受控文案，不暴露上游响应。React error boundary 可重新加载；科学 advance 异常暂停并显示告警。

局限：默认工作台在线生成时没有通用聊天历史；状态机大量散落于单个 PlatformAI 的 useState/ref/effect，而旧版另有显式 learningStore。语言选择并不统一翻译所有 UI。遥测硬编码相对 `/api/telemetry/client-error`，即使 AI 使用独立 API base，错误事件也仍发往当前前端 origin。科学 `view.draw` 的异常并不在 `advance` 的 try/catch 内，React 边界也不能直接捕获 RAF 回调异常；全局事件可计数，但不保证恢复绘图循环。

### 5.4 性能和可维护性

本次 12 区域、1280×720、120 帧 RAF 间隔样本：Chromium mean/p95/max = 16.60/16.70/16.80 ms；Firefox = 8.27/8.38/8.94 ms；WebKit = 16.83/29/35 ms。DPR 分别为 1/1/2。这是测试浏览器的调度间隔，**不是纯引擎计算耗时，不代表真实设备 FPS 承诺**，也不是压力/长时内存测试。

潜在成本有：每帧完整重绘、数组复制及有界轨迹；光学每次重新从种子生成前 n 个探测事件，evaluate 与绘图又分别调用；构造 AI context 时从初始状态重积分。全部运行于浏览器主线程，尚无 Worker。当前小规模模型有界、测试表现良好，不能外推到大网格、多粒子、移动低端设备。

## 6. Backend Architecture

FastAPI 装配显式路由。最外层 Telemetry，再 CORS、AI governance、body limit，再路由。没有数据库访问层、账户鉴权层或持久学习业务服务。

| 路由 | 方法 | 实际职责 |
|---|---|---|
| `/api/health` | GET | 基础服务健康，不证明 AI 可用 |
| `/api/live` | GET | 进程存活，不绑定 AI 依赖 |
| `/api/ready` | GET | 生产配置及 Redis 连通检查；不发生成请求 |
| `/api/ai/session` | GET | 签发服务端匿名签名 cookie、声明应用限额 |
| `/api/ai/explain` | POST | v1 电场 ExplainRequest → Explanation |
| `/api/ai/plan-action` | POST | v1 动作提案/澄清 |
| `/api/ai/generate-lesson` | POST | v1 有界课程 |
| `/api/ai/evaluate-observation` | POST | v1 当前观察反馈 |
| `/api/v2/ai/{operation}` | POST | 六域共用；operation 严格限定上述四项 |
| `/api/telemetry/client-error` | POST | 仅允许 runtime/scientific + 已注册实验 ID，202 |
| `/api/ops/metrics` | GET | 独立运维 token 保护的聚合指标；Nginx 公网路径拒绝 |
| `/docs`、`/openapi.json` | GET | FastAPI 默认文档与 schema；没有显式生产关闭 |

`StrictModel` 启用 strict/extra forbid/frozen/finite；问题上限 2000 字符。v2 上下文包含 schema_version、experiment_id/version、parameters、query、simulation_state、observables、revision、snapshot_id。Evaluation 另带完整 lesson 和 step_id；服务端重新验证步骤继承、动作结果、预测和语言。AI 路由不是服务器管理的学习会话，每次都由客户端提交相关上下文。

环境加载固定定位到 backend 本地文件，`override=False`、`interpolate=False`，现有进程配置优先且不展开其他秘密。适配器配置只从服务端读取；前端没有配置密钥的必要。凭据有效性、本地实际配置内容和真实模型可用性本次均 **Unverified**。

请求体 AI 64KiB、遥测 256B；上下文另受 32KiB 约束。CORS 使用明确 origin、允许凭据，拒绝 wildcard。开发 AI 只允许本地 peer；生产使用签名匿名 cookie 和共享 Redis 限额。允许无 Origin 的直接 API 客户端，CORS/Origin 并不是用户身份认证。

## 7. AI Tutor Capability Assessment

### 7.1 它能做什么

1. **读取当前实验：能，但在提交时捕获，不是实时连续观察。** 前端 makeContext 重算并冻结 SI 参数及科学状态；后端 verify 再由注册引擎重建。默认不包含图片、全部历史轨迹或学生全部操作。
2. **解释物理：有完整调用/展示链路。** system Prompt 携带领域限制与任务 schema；user 消息是 JSON 数据，包括 verified_context 和 manifest。v2 related_equations 最终替换为注册方程。
3. **改变参数：可以提出白名单动作；实际修改由人确认。** set/scale/preset/reset 以及六种区域编辑动作，按领域 operations/targets 校验；后端返回确定性 before/after、读数和 requires_confirmation；前端复核后 runtime.commit。后端不持有可供模型直接修改的浏览器运行时。
4. **引导学习：有 bounded 顺序课程。** 每步 1–3 个动作、整课 1–5 步；后续参数继承上一结果，用户必须预览/确认/观察/提交。只有模型给出 correct+continue 才显示下一步条件。
5. **上下文一致性：有。** 域/version/revision/参数变化可阻止旧写入，切走再切回也不能复用旧实例；时间推进与参数变动区别处理，界面说明提案会重置实验。

### 7.2 它不是什么

- 不是通用多工具 Agent：没有 Provider function/tool calling schema、工具注册执行器、任意代码沙箱或浏览器控制。结构化 action 是受限业务提案，不应营销为任意工具能力。
- 不是有长期记忆的聊天机器人：默认请求没有服务端对话历史，没有用户画像、RAG、向量检索或跨课知识模型。恢复的 lesson/answer 是浏览器数据，不是模型长期记忆。
- 不是实时 AI 仿真控制：不在 RAF 内发模型请求，不自主连续调参；取消/切换不会生成自动后续教学决策。
- 不是已验证的 Socratic Tutor：有观察问题与提示字段，但没有长期探究对话政策、误概念诊断准确率或教学效果评估。

### 7.3 Provider、治理与真实可用性

`OpenAICompatibleProvider` 用 HTTPX POST 完成请求，JSON object 格式、小输出限制、完成原因 stop 检查、响应体上限、无重定向、`trust_env=False`。401/403 映射安全的 502 凭据类错误，404 模型不可用、429 配额、超时 504、网络故障 503；不将上游 raw body 返给用户。

唯一 `_complete` 经过 gateway；原始 `_request` 检查 ContextVar 授权。gateway 用可信 task JSON Schema 与 scope policy，先预留配额/预算再发送，默认零重试，允许的有限重试也重新预留；取消最终释放并发 lease，预算失败时保守记账。普通输出预算 1200、课程 3500；UTF-8 字节被用作保守输入 token 上界，不是实际 tokenizer 测量。生产必须显式价格，费用统计仍不等同供应商账单。

本次离线 scope 语料 **336** 条，**312** 条仍需要模型语义分类；252 次不允许的结构动作尝试均未获得合法变换。预过滤候选 precision 56.25%、recall 100%、候选误放行 95.45%，这些是“转交语义分类”的候选率，**不是最终回答误放行率，也不是 Gemini 准确率**。语料来自有限模板，不能作为真实学生或全面 prompt injection 安全证明。

本次没有读取实际 `LLM_MODEL`，没有查询模型列表/Free tier，也没有真实生成。Mock 测试中出现 Gemini 型号，只证明适配请求格式能被测试验证，不能证明当前项目对该型号有权限。因此真实模型连通、结构输出成功率、中文质量、课程质量与当前限额均 **Broken / Unverified（尚未验证，不是确认损坏）**。

### 7.4 已复现的教学可靠性缺口

隔离 targeted 检查采用真实 FastAPI `/api/v2/ai/explain`、真实 gateway/provider，仅用 MockTransport 替代外网。参数 q=−2 nC、m=1 mg、Ey=+200 N/C，独立求得 ay=−0.4000000000000001 m/s²。上游 JSON 却给“负电荷向上、+999 m/s²”，结果 HTTP **200**，错误文本保持不变。

原因：解释最终检查形状、长度、语言和敏感内容；对 answer 的物理数值、方向、因果关系没有执行独立语义一致性判定。系统回写规范方程也无法修复错误文字。观察反馈的 correct 分类同样由模型决定，schema 验证只能约束分类值与继续条件，不能证明学生真正答对。**目前可靠的是受限模型的计算与变换边界；生成内容仍须被视为可能出错的建议。**

## 8. Simulation Engine Assessment

| 引擎 | 实际数学/数值方法 | 已验证性质 | 明确有效域与局限 |
|---|---|---|---|
| 电场 | F=qE，a=F/m；r=r₀+v₀t+½at²，v=v₀+at | 正负/零电荷、量纲、轨迹、场倍增；本次独立位置误差 0（所抽样范围） | 单粒子恒定 E、有限时长，非场求解 |
| Lorentz | 电场对称半步 + t=qBh/(2m)、s=2t/(1+t²) 的 Cayley 旋转；梯形位置 | 解析参考、二阶收敛、负号/曲率、纯 B 不做功；本次速度最大误差约 4.89e−15 m/s | |qB/m|h≤0.02、≤100000 步、≤20s；相位有二阶误差，非任意场自适应积分 |
| 多区域 EM | 按 ID 固定顺序叠加启用矩形；半开边界；中点采样 Boris，小步并在预测直线穿越边界平面处分割 | 零场、叠加、边角、纯磁守恒、charged corner refinement；本次边界归属抽样零误差 | 时步兼顾最小边间距/速度和 gyro angle；不是精确弯曲轨迹事件求交，边界时间有有限误差 |
| 双缝 | cos²(πd sinθ/λ)×sinc²(πa sinθ/λ)，sinθ=y/hypot(L,y)；离散 CDF+LCG | 对称/零点/条纹尺度、归一化、种子一致；本次概率和误差约 1.12e−16 | 远场比≤0.1（>0.05 警示），a<d；固定屏幕窗内条件概率，无近场/偏振/真实单光子路径 |
| Kepler | μ=G(M+m)，解 E−e sinE=M；带区间保护 Newton/二分最多 64 次，解析 r/v | 圆/高 e、周期、等面积、能量/角动量、独立 E 参考；残差最大约 7.82e−14 rad | 平面椭圆 e≤0.9，点质量两体相对运动；画面中心物体不是惯性系静止恒星的声明 |
| 碰撞 | 连续 time-of-impact；稳定判别式；1D 动量/恢复系数闭式，2D 接触法向冲量 | 穿透避免、掠碰/分离、动量与能量损失、质心系；本次动量误差约 2.85e−14 kg·m/s | 无摩擦/自旋/多体；初始重叠拒绝；2D e=0 不表示永久黏合 |

双端同一清单和共享快照减少漂移，独立闭式参考/守恒/收敛测试比“两个生产实现互相相等”更强，但尚不是全有效域形式化证明。科学脚本使用固定种子及有限样本，不可外推超域。

**耦合评价。** 科学函数和插件契约不依赖 React/网络，是可复用基础；UI 的 renderer/runtime 显式绑定，各模型自定义 query，不要求所有模型是粒子。AI 根据 manifest 和重算数据走通用流程，未为六域各复制一套 v2 AI 分支。新增模型仍必须维护 TypeScript 和 Python 两个实现、manifest、版本/fixtures、renderer/runtime 与教育材料，不是投放一个 JSON 即可安装的插件生态。

**负载边界。** 浏览器增量仿真可控，但 context() 为重建快照从零积分；后端 async route 中 `verify()` 同步重算发生在调用配额 reserve 之前。本次一次合法 100000 步 Lorentz 后端计算约 **43.7ms**（单机单样本，无网络），说明有界不等于免费；空间分区每步还有区域遍历。没有本次高并发/最坏输入压力测试，不能声称已出现服务不可用；可以确认 CPU 工作未从事件循环隔离，且供应商配额不能保护这段前置计算。

## 9. Current User Journey

1. **首次进入 `/`。** 加载已验证的浏览器存储；无有效数据则默认匀强电场、暂停。可见品牌、实验选择、目标、参数栏、Canvas、读数、AI 栏；没有注册、课程推荐或前置程度测试。
2. **选择内容。** 通过六域下拉框选实验，而不是浏览课程目录；学习指南和预设描述解释目标。切换销毁旧 runtime、清空旧 proposal/lesson、重新设相机。之前实验的轨迹和内存基线不会形成历史档案。
3. **进入实验。** 无单独进入按钮或独立课程页；所选实验立即载入专用 renderer、参数和 Inspector。点击 Play 可观察；窄屏通过页签看参数/画面/AI。
4. **改变参数。** 数字输入、滑条、预设；空间域还可 Inspector/Canvas 操作区域。有限数值、耦合限制与域边界校验后暂停/重置，非法输入给错误，保留最后合法状态。
5. **获取指导。** 看本地双语说明，或明确提交问题。AI 解释只关联一次快照；较晚的运动/参数改变会显示旧快照提示。AI 不可用时读数和模拟仍可操作。
6. **自然语言实验修改。** 输入目标→模型提案→查看参数/科学读数→确认或取消。确认前不会实际修改；手动修改或跨实验使旧提案失效。
7. **完成学习任务。** Guided Learning 输入目标→生成步骤→预览并确认 setup→Play→Finish observing 暂停→填写答案→模型评价。非正确回答需重试；正确后进入下一步；最后显示完成提醒，明确一次回答不代表掌握。作者编写的旧版四步课程仅翻页思考，不具有这个评价闭环。
8. **保存与反馈。** 参数和界面状态有延时本地保存；课程计划/当前步骤/已完成索引/当前答案可恢复。反馈是当前步骤 AI 建议，没有永久成绩单、知识掌握报告或可供教师查看的记录。
9. **离开后再次进入。** 同一浏览器保留 localStorage 才可恢复；先暂停、时间归零，再预览确认。跨设备、清理存储、隐身窗口的连续学习均没有云保证。课程完成状态不会作为服务端认证结果。

**体验断点：** 缺少从学习目标到实验/课程选择的系统导航；英文专业 UI 与中文目标混用；改参数即重置容易打断连续观察；没有多实验会话档案和跨日结果回顾；生成错误仅提供重试而无可靠教材替代；切换实验会丢当前 AI 工作；本地恢复并不恢复物理时间线。真实学生的理解程度、留存、无障碍和真机体验没有本次证据。

## 10. Testing and Quality

### 10.1 本次实际结果

| 验证 | 当前结果 | 说明 |
|---|---|---|
| Vitest | **231 passed / 0 failed / 0 skipped** | 24 个测试文件；包含科学模型、状态、API 客户端、组件、恢复、限额反馈 |
| Pytest | **431 passed / 0 failed / 3 skipped / 1 deselected** | 435 项收集范围；3 个真实 Redis 场景未配置专用服务；1 项 Git 路径测试改用原仓库只读命令验证；约 2.31s |
| Playwright | **126 passed / 0 failed / 0 skipped / 0 flaky** | Chromium/Firefox/WebKit 各 42；workers=2、retries=0；约 80.47s |
| TypeScript | **Passed，exit 0** | 原有 strict 配置；noEmit、禁增量输出 |
| Vite production build | **Passed，exit 0** | 84 modules；只输出隔离临时目录；类型检查独立先行通过 |
| 科学验证脚本 | **Passed，六域全通过** | 固定种子、独立数学参考、误差界；具体误差见第 8 节 |
| AI 离线策略评估 | **Passed，336 cases / 252 action attempts** | 0 次非法动作得到合法变换；不等同真实模型准确率 |
| 负电荷/错误文本 targeted 检查 | **已复现缺口** | 科学加速度正确，但故意错误文字 HTTP 200，不能把此检查记作“AI 正确性通过” |
| GitHub 既有 CI | **两个 checks SUCCESS** | 本次查询 PR #10，head 与审计 HEAD 一致；CI 完成于 2026-10-16，不是本次启动 |

Vitest+Pytest+E2E 合计本次 **788 项通过**；另 3 项跳过、1 项取消选择。此合计不把脚本每个数值样本、手动 Git 检查或针对性反例再次计入。

### 10.2 测试强项与证据边界

- 科学测试既有跨语言 fixtures，也有独立解、守恒与收敛、非法输入/极值，不只快照比较。
- 后端 ASGI 测试经过真实路由/适配器并 Mock 上游，覆盖六域四操作、schema、语言、限额、取消、过期/跨域、课程顺序和异常映射。网络 Mock 不是业务默认 mock。
- 前端组件、状态测试和三引擎 E2E 覆盖真实用户路径、恢复、响应式、编辑/确认；AI 响应被截获。Playwright WebKit 通过不等于真实 Safari 设备验收。
- 仓库没有覆盖率阈值或本次 coverage 报告。**不能由 788 项通过推导语句/分支覆盖率百分比。** 没有持续真实模型 benchmark、学生用户研究、负载/安全渗透或长期内存测试。

### 10.3 代码质量

边界清晰的科学插件、显式注册、双端重算、严格数据验证、保留锁文件和广泛回归是强项。主要维护成本为：v1/v2 双轨、Python/TS 同步负担、`Record<string,unknown>` + 手工 schema 验证、复杂的长行/密集语句、PlatformAI 混合状态机/网络/存储/渲染，以及部分文档落后于实现。没有运行会安装依赖的审计工具；本次不声明供应链“零漏洞”。

## 11. Deployment Readiness

### 11.1 当前具备的设施

- 本地前后端启动命令存在；Vite 开发代理指向本地 8000，默认本地 5173，E2E 5174。硬编码 localhost 集中于开发/测试/容器健康检查，生产 Nginx `/api` 反代到 backend，并非所有请求只能本机使用。
- 生产前端构建实测通过：index JS 约 345.03 kB（gzip 105.17 kB），lazy Platform JS 约 74.51 kB（gzip 25.14 kB）；不据此声称首屏性能达标。
- Dockerfile 使用锁依赖、后端非 root、Compose 后端只读文件系统/tmpfs、Redis 内部网络和数据卷。镜像 tag 未锁不可变 digest，Nginx stable tag 随时间变化。
- `.gitignore` / `.dockerignore` 排除环境、secret、虚拟环境与产物。本次 `git check-ignore` 确认四类路径，`git ls-files --error-unmatch backend/.env` 确认未跟踪；没有扫描或读取 Git 全历史凭据值，不能出具历史无泄露证明。
- Nginx 明确 CSP、nosniff、no-referrer、关闭 access log、限制 body、阻止公网 ops；metrics 要独立高强度 token。前端 AI 输出按文本渲染，无直接 HTML 注入路径。
- 生产入口加载 secret mount 后执行 readiness；生产 AI-on 要求明确 HTTPS origins、Redis、服务端 secret、价格及 Provider 配置。缺少/故障时 fail closed。readiness 不验证真实生成权限。

### 11.2 尚未证实/尚缺少

当前 Docker 客户端存在但 daemon socket 不存在，`docker info` 失败；未启动 Docker、未 build/pull 镜像、未跑 Compose。没有读取 `deploy/production.env` 或 secret 文件，不能声称生产配置完整。

Compose 仅绑定本机 8080；Nginx 注释要求外部 HTTPS ingress，仓库没有完整公网证书/DNS/HTTPS 入口交付配置。没有 Vercel 配置；只部署静态前端不能使 FastAPI/Redis/AI 自动可用。独立跨站后端还受 SameSite=Strict cookie、origin 配置和遥测相对路径限制，应重新验证。

匿名限额使用直连 peer 的 HMAC。Nginx 清除 X-Forwarded-For，Uvicorn 禁 proxy headers，所以 Compose 中所有通过同一个 Nginx 的学生会落到同一 network bucket。它有防伪造的理由，但默认 network 20/min、120/day 与全局 200/day 会让公开流量相互影响。这是当前配置结构的确定性推断，未做本次容器流量复核。

指标主要进程内聚合，重启丢失；Redis 共享预算是例外。没有配置外部 collector、告警、事件排障链、备份恢复或部署回滚演练。错误文字被刻意抑制有利隐私，但诊断粒度有限。`AI_ENABLED` 由各进程环境读取，属于发布/重启配置，不是立即作用于全副本的远程开关。

### 11.3 四种使用场景判断

| 场景 | 判断 | 依据和前提 |
|---|---|---|
| A. Local Demo | **适合** | 六实验及本地交互实测完整，AI 失败不阻塞；展示真实 AI 前需单独验证 Provider |
| B. Portfolio Showcase | **适合，有条件** | 有科学深度、统一 UI、测试及工程防护；应明确模型适用域、生成内容风险和 AI 可用状态；公开域名还需部署验收 |
| C. Public Beta | **具备受控试用基础，当前不宜直接开放无约束流量** | 先验证实际 HTTPS/容器/Redis，处理代理限额身份，完成小规模真实模型/双语课程评价及隐私/数据使用说明 |
| D. Production Deployment | **尚不具备完整 SaaS 生产就绪条件** | 缺真实上线运行证据、长期学习数据/权限、内容质量保证、负载与恢复验证、统一监控；是否必须账号由产品范围决定，但当前不能宣传为完整 SaaS |

## 12. Technical Debt and Risks

**Critical：本次没有确认可归为 Critical 的已复现问题。** 不制造未经验证的漏洞或把缺少某个未来功能直接视为安全事件。

| 等级 / 编号 | 问题与证据 | 影响 | 建议（仅规划）/是否优先 |
|---|---|---|---|
| High R1 | 解释/观察分类没有独立语义正确性保证；`experiments/ai.py:168–181`；错误方向和 999 数值反例 HTTP 200 | 学生可能学错，correct 可能不代表答对；“verified physics”容易被理解成 AI 内容也已认证 | 明确计算权威与生成建议的 UI 边界；建立独立数值/方向一致性验收与真实双语教学评估。**下一阶段优先** |
| High R2 | 代理下 network identity 合并；`middleware.py:18`、`nginx.conf:15–16`、entrypoint:11、`quota.py:8,86–88` | 学生共用网络限额，容易互相误伤；匿名会话也不是公平、持久用户身份 | 确定可信入口/身份边界，结合会话与网络防滥用设计并验证多用户部署；不应直接信任任意 XFF。**公开 Beta 前优先** |
| High R3 | 科学重算同步阻塞 async route，发生在 quota reserve 前；`ai.py:150`、`context.py:56–68`、Lorentz/Spatial 循环 | 在模型调用完全被配额挡住时，仍能耗费前置 CPU；主线程构造 context 也可能短时卡顿 | 测量最坏参数与并发，给整个请求前置资源准入/计算预算，评估隔离计算。**扩容前优先** |
| High R4 | 实际模型、免费/付费额度、部署/TLS/Redis 运行未本次验证；ready 只查配置和 PING | UI/Mock 通畅不能保证用户收到在线解释，无法确认公开可用性 | 在授权范围外另立真实服务验收；保留断路/错误降级，验证实际教学任务。**对外演示 AI 前优先** |
| Medium R5 | 单活动 workspace、本地 advisory progress，无账号/数据库/API；`persistence.ts:5–17` | 无跨设备、历史学习路径、可验证结果，限制长期教育产品 | 先确定是否需要长期学习闭环，再设计数据所有权与权限；**长期平台路线优先** |
| Medium R6 | TS/Python 双实现、手工上下文/动作 schema、v1/v2 并行；registry/actions/learning | 新实验会增大漂移、迁移和测试成本 | 保持兼容 fixture/独立 oracle，制定版本与旧版生命周期，评估共享契约生成；**新领域扩展前优先** |
| Medium R7 | PlatformAI 长行密集、多 useState/ref/effect，旧版有另一套 learningStore；`PlatformAI.tsx:16–54` | 流程变化容易引入非法组合、恢复/取消竞态；审查负担高 | 规划单一可测试状态机/可读性规范，不在本次重构；**教学流程复杂化前优先** |
| Medium R8 | RAF 不在 React 渲染错误边界内；draw 不在 advance 的 catch 中；两个共享 Canvas | 绘图异常可停止后续排帧，错误上报并不保证可恢复 | 规划覆盖 draw 的恢复边界和故障注入验收；**稳定性阶段处理** |
| Medium R9 | 无集中指标/告警与恢复演练；浮动镜像、Docker 本次未验证 | 多副本/重启后排障、供应链可复现和恢复信心不足 | 固化发布制品与演练证据，部署指标收集/报警；**开放 Beta 前处理关键项** |
| Medium R10 | 实时全绘、重复采样/重算，UI/科学均主线程；光学 `opticalDetections`、`runtime.ts` | 更大数据或低端设备可能卡顿/耗电；暂停时仍连续绘图 | 以真机指标决定缓存/按需绘制/Worker；**扩展负载时处理** |
| Medium R11 | UI 中文/可访问性不完整，生成等待缺少默认界面通用取消入口；`PlatformAI.tsx:42–44` 与 CSS | 中文新手、键盘/辅助技术用户及慢网场景体验不一致 | 明确目标人群，做完整任务型可访问性/语言验收；**面向真实用户前处理** |
| Low R12 | 文档已有相互矛盾内容：README:5 说没有 Docker；plugin guide 旧段说没有持久化，而当前已有；roadmap 仍强调早期状态 | 产品/架构讨论会错误估算完成度，操作人员依旧命令产生多余产物 | 下一次文档维护统一当前权威状态并分离历史，**可尽快处理** |

上述风险有意区分：R1 为本次运行反例；R2/R3/R8 为可定位的代码结构风险；R4 是未完成的验证边界；R5 是产品演进缺口。没有将它们统称成已发生线上事故。

## 13. Current Product Maturity

**科学演示与受控交互层：成熟的 MVP。** 六模型、独立数值校验、统一工作台、真实参数编辑及跨引擎浏览器证据齐备，不能概括为几个界面 Mock。

**AI 产品层：具备闭环原型的集成 MVP。** 有 context→解释/计划→确认→实验→观察反馈的业务通路；本次只证明 Mock 下的契约与控制安全，没有证据证明当下 Gemini 实际服务、意图识别或教学质量达到用户可依赖水平。

**学习平台层：早期。** 内容选择仍是实验选择器，学习连续性限于本地一份状态，不能证明个性化、学习效果或跨课程成长。

**运维层：已有 hardening 基础的预发布阶段。** CI 与部署模板是资产，实际部署和运维证据仍不足。不给“完成 80%”之类没有产品范围分母的百分比。

## 14. Next-Phase Technical Readiness

仅评估可行性与现有基础，不在本次设计/执行。

| 潜在方向 | 现有基础/支持程度 | 关键缺口与影响 |
|---|---|---|
| 多学科互动学习 | **中等偏强**：插件没有强制粒子/time，光学 event query 已证明异构 | 实际只有物理；其他学科仍需双端模型、语义/可视化/教学评估，不是换标题 |
| AI 自动生成实验 | **受限配置强，任意模型弱**：能组装已注册预设和参数/区域 | 没有生成式计算模型或代码沙箱、审核、版本发布；不能将现有 proposal 称为任意实验生成 |
| AI 实时控制 | **低到中**：动作、原子提交和失效机制可复用 | 当前明确人工确认；连续闭环、观察频率、资源控制和安全策略未实现 |
| 个性化路径 | **低**：有当前目标和观察反馈 | 缺学生长期模型、内容依赖、诊断数据、跨课进度和效果证据 |
| Socratic Tutoring | **中低**：有问题/提示/澄清及科学快照 | 缺多轮策略、连续记忆和对误概念的可靠诊断；单 Prompt 不足 |
| 多步骤 Guided Learning | **中等偏强**：1–5 步可确认线性计划已打通 | 分支、自适应、跨实验课程、教师审定、失败恢复和长期路径缺失 |
| 账号和学习进度 | **低**：本地恢复协议提供状态规范参考 | 缺身份、权限、持久存储、迁移/删除/多端冲突语义 |
| 学习分析/反馈 | **低到中**：当前步骤结构反馈，技术遥测独立 | 无学习事件账本、量表、分析/报告，且当前反馈类别不构成客观成绩 |
| Simulation/Experiment Plugin System | **中等偏强（内部开发插件）** | 版本化 manifest/纯引擎/显式注册/fixtures 很好；缺动态分发、第三方隔离、自动生命周期和发布治理 |
| 面向真实用户 SaaS | **早期可演进，不能直接宣称可用** | 可以保留科学内核、动作边界和工作台；需要持久数据、用户/资源治理、内容质量及生产运维体系 |

现有模块化基础能够支持扩展，**不要求推翻科学内核**。困难主要来自教育可靠性、长期学习数据与产品范围，另有双实现/状态机复杂度；扩展成平台不只是继续增加实验数量。

## 15. Open Questions for Product Planning

1. 首批用户是高中生、大学基础物理学生、教师课堂，还是作品集访问者？当前参数/术语专业度与中文化程度是否匹配？
2. 核心价值是“看懂一个物理现象”，还是“持续完成课程并提升可测能力”？前者当前基础强，后者缺长期数据和评价证据。
3. 产品是否承诺 AI 内容正确？若只能是建议，界面中的 VERIFIED PHYSICS / REVIEWED AI 该如何准确解释，谁负责教学质量审核？
4. 下一阶段优先做更深的少数课程，还是扩更多学科？现有六域覆盖丰富，但没有真实学生学习效果指标。
5. Guided Learning 应以作者审定课程为主、AI 选择/提示为辅，还是允许每次自由生成？不同定位决定质量验收成本。
6. 是否必须账户、跨设备和云历史？若只服务课堂短会话，本地恢复可能足够；若是长期学习产品则不够。
7. 面向未成年人时，需要怎样的数据最小化、告知、保存/删除及教师权限？本次未验证合规流程，也未做法律结论。
8. 实际模型/语言/任务的成功率、失败预算和用户可接受等待时间是什么？免费额度能否支持目标试用规模？本次没有读取项目配额。
9. 是否继续保留 v1 独立界面与 API？它有完整回归但也持续增加维护面。
10. 新实验插件只供内部工程团队，还是允许第三方/用户创作？后者需要当前没有的隔离与发布治理。
11. 第一轮公开试用允许多少并发/日活、如何准入、如何反馈及暂停 AI？这直接影响匿名配额是否合适。
12. 用什么衡量成功：任务完成、概念理解、错误概念改善还是留存？现有技术计数器不能回答这些产品问题。

## 16. Final Assessment

当前最准确的描述是：**一个具有六类确定性科学实验、统一浏览器工作台、上下文 AI 业务契约与人工确认学习流程的物理教育 MVP，已有较好的回归测试和初步生产防护。**

代码证明了“互动实验 + 受控 AI”的基础能够成立；本次运行证明了本地科学/交互/Mock 网络回归可靠。它尚未证明真实 AI 教学准确性、长期学习价值或公开运行可靠性。下一阶段讨论应先确定用户与学习结果，再在这套基础上决定内容深度、学习连续性与发布保障，而不是把新增实验数量当作平台成熟度。

### A. Implemented vs Missing Feature Summary

| 已实现（明确范围） | 部分实现/仍需验证 | 未实现 |
|---|---|---|
| 六类有界科学引擎与 Canvas | 真实模型连通/模型权限/教学质量 | 通用课程目录与跨课学习体系 |
| 统一六域选择、参数/预设/播放 | AI 生成课程与观察评价的可靠性 | 用户账号、学习数据库、云同步 |
| 区域编辑、相机、读数/单基线 | 完整中文 UI、无障碍/真机验收 | 个性化长期路径、掌握度模型 |
| 版本化快照、独立重算 | 公开流量身份/配额、负载预算 | 任意科学代码/实验自动生成 |
| 动作白名单、预览/人工确认/过期拒绝 | 容器/公网 HTTPS/Redis 实际上线验收 | 自主工具 Agent 与实时闭环控制 |
| 本地单工作区恢复、作者指南 | 持久可观测性、告警与恢复演练 | 教师/班级/作业/租户/计费 |
| 三引擎 Mock E2E、科学与 API 回归 | 真模型语义安全与双语质量评估 | 客观学习分析和效果研究 |

### B. Top 10 Engineering Priorities

以下按影响与依赖顺序排列，**本次没有执行任何修复或新开发**。

1. 明确“权威科学值”和“AI 生成建议”的契约，优先处理已复现的方向/数值错误可被接收问题，建立教学准确性验收。
2. 单独完成受控真实 Provider、双语 explain/action/lesson/feedback 的验收，记录权限、可用率、延时及实际预算边界。
3. 确定公开试用身份/可信代理边界，验证不同学生不会因共用 Nginx 被不合理合并限额。
4. 为整个请求的科学复核建立前置资源预算与最坏输入/并发测量，避免只治理付费模型调用。
5. 在真实部署环境验收容器、TLS、Redis、故障/取消/重启恢复与 rollback；固定可追溯发布制品。
6. 依据学习产品定位决定账户、持久进度和数据权限；先定义哪些结果可信、哪些仅本地建议性记录。
7. 统一 Guided Learning 状态机与恢复/失效语义，降低 v1/v2 双轨、长行和手工契约的维护风险。
8. 在更多领域前固化插件版本、独立 oracle、跨语言兼容与迁移策略；保留纯科学内核。
9. 补齐完整中文任务流、键盘/辅助技术、真实移动设备验证，并给异步绘图异常明确恢复路径。
10. 建立适量、隐私克制的集中运维与学习效果指标；统一过时文档，区分历史验证和当前发布证据。

### C. Architecture Diagram

```mermaid
flowchart TB
  Student[学生浏览器] --> Entry[React App\n默认 Workspace / 可选 v1 Legacy]
  Entry --> UI[参数 / 预设 / 实验选择\nCanvas / 读数 / 教育指南]
  Entry --> Tutor[PlatformAI\n解释 / 提案 / 课程 / 观察反馈]
  UI <--> State[Zustand\nplatform runtime + workspace\nv1 simulation / learning store]
  State <--> Engines[浏览器纯 TypeScript 科学引擎\n六域 / 有界解析或数值算法]
  State <--> Persist[localStorage\n一份有效 setup + advisory lesson\n无云账户 / 无轨迹恢复]
  Shared[shared manifests\neducation / fixtures / science limits] --> Engines
  Shared --> UI
  State --> Snapshot[不可变 Context v1/v2\n版本 + 参数 + 查询 + revision + 指纹]
  Snapshot --> Tutor
  Tutor --> Client[requestAI / aiFetch\n显式提交 / 超时 / 取消 / 限额提示]
  Client --> Proxy[Vite 本地代理\n或生产 Nginx 同源反代]
  Proxy --> API[FastAPI\nCORS / body / anonymous session / scope preflight]
  API --> Routes[v1 AI services / v2 通用四操作]
  Routes --> Verify[Python 注册科学插件\n重算 Context / 校验动作 / 课程预测]
  Shared --> Verify
  Routes --> Gateway[唯一 LLM gateway\nscope + schema / 预算预留 / 并发 / 超时]
  Gateway <--> Quota[开发 Memory\n生产 Redis 原子限额 / lease / 估算成本]
  Gateway --> Provider[OpenAI-compatible HTTPX Adapter]
  Provider --> External[外部模型服务\n实际供应商/型号来自服务端配置\n本次真实调用未验证]
  External --> Provider
  Routes --> Response[结构化响应\n科学读数由服务器计算]
  Response --> Tutor
  Tutor --> Confirm[用户确认\n前端独立复核 / 过期检查]
  Confirm --> State
  API --> Metrics[有限聚合遥测\n私有 ops / live / ready]
```

图中不存在服务端学生数据库、持久模型记忆或模型直接修改运行时的通道。

### D. Evidence Index

路径均相对项目根目录 `/Users/mingyi/Projects/vibelearning-ai`；行号来自本次当前工作树。压缩长行中可能包含多个逻辑分支。

| 证据 | 文件、关键函数与行号 |
|---|---|
| 入口与 v1/v2 分流 | `frontend/src/main.tsx:1`；`frontend/src/app/App.tsx:1–5`，App |
| 领域无关契约与显式注册 | `frontend/src/experiments/contract.ts:1–15`，ExperimentPlugin/RegisteredEngine；`registry.ts:9–15` |
| 工作台和用户流程 | `frontend/src/experiments/components/Platform.tsx:18–36`，Playback/Lab/ExperimentPlatform |
| 旧版三种模式 | `frontend/src/app/LegacyApp.tsx:12`，LegacyApp |
| runtime/原子提交/失效 | `frontend/src/experiments/runtime.ts:11–60`，Runtime/isCurrent/*Runtime/scientificRuntime/platformStore |
| 快照构造及双端重算 | `frontend/src/experiments/context.ts:4–14`，makeContext/validateContext；`backend/app/experiments/context.py:7–18,35–69`，fingerprint/context/verify |
| AI 前端状态流与恢复 | `frontend/src/experiments/components/PlatformAI.tsx:16–54`，submit/confirm/evaluate；恢复 20–21，旧快照 45/54 |
| 动作双端验证 | `frontend/src/experiments/actions.ts:7–32`，validateAction/applyActions/validateProposal；`backend/app/experiments/ai.py:79–105`，apply/enrich |
| 顺序课程复核 | `frontend/src/experiments/learning.ts:8–16`，validateLesson；`backend/app/experiments/ai.py:32–62,107–122` |
| 本地存储真实范围 | `frontend/src/workspace/persistence.ts:5–17`，SavedWorkspace/validateSaved/readSaved/writeSaved |
| 区域编辑/撤销 | `frontend/src/workspace/editor.ts:6–15`，makeEditor/newRegion/snapRegion；`RegionEditor.tsx:6–18` |
| 电磁可视化和图例 | `frontend/src/workspace/WorkspaceCanvas.tsx:17–50`，RAF/字段/归一化箭头/拖拽 |
| 非电磁绘图及异常边界 | `frontend/src/workspace/ScientificCanvas.tsx:8–15`，ScientificView/ScientificCanvas；`presentations.tsx:12–21` |
| 专用视图 | `frontend/src/workspace/OpticsCanvas.tsx:5–15`；`KeplerCanvas.tsx:8–18`；`CollisionCanvas.tsx:7–25` |
| 教育内容和静态课程 | `frontend/src/workspace/Education.tsx:4–5`；`shared/education.json`；`frontend/src/learning/lessons/uniformElectricField.ts:18–33`；`GuidedLesson.tsx:5–25` |
| 响应式与无障碍基础 | `frontend/src/workspace/workspace.css:3–8,15`；`CanvasHeightHandle.tsx`；`frontend/e2e/workspace.spec.ts:30–38` |
| API 请求和治理反馈 | `frontend/src/experiments/client.ts:4–8`，requestAI；`frontend/src/services/aiGovernance.ts:3–21`，aiFetch |
| 错误恢复与遥测 | `frontend/src/components/RuntimeBoundary.tsx:3–6`；`frontend/src/services/telemetry.ts:4–9` |
| FastAPI 装配和安全验证错误 | `backend/app/main.py:16–39` |
| 环境加载与 Provider 设置 | `backend/app/environment.py:4–8`；`backend/app/services/ai/config.py:9–33`，ProviderSettings.from_environment |
| v1 路由与访问/错误处理 | `backend/app/api/routes/ai.py:16–61`；`services/ai/tutor_service.py:9–46` |
| v2 路由、Prompt、讲解/评价界限 | `backend/app/experiments/ai.py:63–77,124–183`，AIRequest/Evaluation/PROMPTS/model_call/ai；解释最终校验 168，反馈 180–181 |
| HTTP 模型适配/错误/secret 回显拒绝 | `backend/app/services/ai/provider.py:20–93`，OpenAICompatibleProvider._complete/_request |
| 中央调用准入和预算 | `backend/app/governance/gateway.py:26–97`，input_check/task_schema/completion |
| scope 语义边界 | `backend/app/governance/policy.py:3,18–25`，SCOPE_POLICY/preflight |
| session/network/取消传播 | `backend/app/governance/middleware.py:9–70`；network 18，disconnect 50–65 |
| 内存/Redis/Lua/默认限额 | `backend/app/governance/quota.py:7–25,31–88,91–102`，Limits/MemoryStore/RedisStore/specs_for/session_identity |
| readiness 与指标 | `backend/app/readiness.py:8–36`；`observability.py:15–70`；`request_limits.py` |
| Python 插件契约与 electric | `backend/app/experiments/registry.py:10–16,33–65`；`services/physics/context_validator.py:8–37` |
| 电场 TS 数学 | `frontend/src/simulations/physics/uniform-electric-field/physics.ts:8–25` |
| Boris/Cayley 算法及边界 | `frontend/src/experiments/lorentz.ts:7–26`；`backend/app/experiments/lorentz.py:9–46` |
| 多区域算法 | `frontend/src/experiments/spatial.ts:15–33`；`backend/app/experiments/spatial.py:42–114` |
| 光学算法 | `frontend/src/experiments/optics.ts:4–11`；`backend/app/experiments/optics.py:10–44` |
| Kepler 算法 | `frontend/src/experiments/kepler.ts:4–11`；`backend/app/experiments/kepler.py:9–42` |
| 碰撞算法 | `frontend/src/experiments/collisions.ts:12–34`；`backend/app/experiments/collisions.py:26–72` |
| 跨领域 AI 四操作实际 ASGI Mock | `backend/tests/test_scientific_governance.py`，test_all_domains_share_all_four_ai_operations |
| 独立解/守恒/收敛 | `backend/tests/test_experiments.py`，test_independent_exact_reference/test_second_order_convergence_against_independent_continuous_solution；对应 optics/kepler/collisions/spatial 测试 |
| 科学与离线复核脚本 | `scripts/validate_science.py:8–49`，validate；`scripts/evaluate_ai.py:9–23,54–68`，offline |
| Redis 跳过原因 | `backend/tests/test_governance.py:101–105`，test_real_redis_atomic_contract |
| Git 忽略测试 | `backend/tests/test_environment.py:61–65`，test_backend_env_is_ignored_and_not_tracked；`.gitignore:1–27` |
| E2E 本次性能测量定义 | `frontend/e2e/workspace.spec.ts:40–43`，measure realistic 12-zone animation… |
| 部署边界、身份合并 | `deploy/compose.yaml:1–51`；`nginx.conf:1–21`；`backend-entrypoint.py:5–11`；两个 Dockerfile |
| 自动化与构建边界 | `.github/workflows/ci.yml`；`frontend/{package.json,tsconfig.json,vitest.config.ts,playwright.config.ts,vite.config.ts}`；`backend/pyproject.toml` |
| 文档漂移 | `README.md:3–5,56–58`；`docs/roadmap.md`；`docs/experiment-plugin-guide.md` 的旧 Recovery 段；与上述实际实现比较 |

### E. Verification Log

**隔离位置：** `/var/folders/nc/l5rs9vlx2tb3wdlsnqkyptz80000gn/T/vibelearning-audit-c6k67cxu`，下称 `$AUDIT_TMP`（文档缩写，不是修改用户 shell 环境）。其中 `project/` 是当前非敏感已跟踪源码的工作树副本，不包含 `.git`、真实 `.env`、secret 或原有缓存；frontend/node_modules 仅链接已有依赖。没有复制历史产物来冒充本次结果。

隔离副本仅调整工具配置：Vite/Vitest cacheDir 指向临时目录；Vite/Vitest 使用 configLoader runner，避免默认 config bundling 写入原 node_modules；Vitest 禁结果缓存并单独指定 module cache；开发服务器附加相同 runner 选项。科学/业务/测试源码保持当前版本。测试子进程只继承 PATH/HOME/TMPDIR/locale/shell 等非业务环境，未传入真实 Provider 或 Redis 配置。测试自己的 monkeypatch 以及合成凭据仅作用于隔离进程/临时测试文件，未改项目环境配置。

| 检查及实际命令 | 状态 | 结果/限制 |
|---|---|---|
| `pwd`；`git status --porcelain=v1`；`git branch --show-current`；`git rev-parse HEAD`；`git ls-files`；安全 `rg --files` | Success | 固定根路径、分支/HEAD、239 清单和既有 Lorentz 空行差异；忽略第三方/敏感内容 |
| 查阅存在的祖先 AGENTS；核心源码/config/tests/manifest/docs；`nl -ba` / 定义与 TODO 搜索 | Success | 未找到适用 AGENTS；未发现未实现 TODO 作为核心功能的替代；避免将输入 placeholder 当 Mock |
| `git check-ignore backend/.env frontend/.env.local deploy/secrets/anything deploy/production.env` | Success | 四类路径全被忽略；不读取文件内容 |
| `git ls-files --error-unmatch backend/.env` | Success（预期非零） | Git 返回未跟踪，exit 1 符合安全断言；不是业务测试失败 |
| `node --version`；现有 `.venv/bin/python -B --version`；`importlib.metadata.version(...)` | Success | Node v24.20.0；Python 3.13.15；依赖版本见第 3 节；无安装 |
| 隔离 frontend：`node node_modules/vitest/vitest.mjs run --configLoader runner --no-cache --fsModuleCachePath <外部缓存> --reporter=json --outputFile=<外部 vitest.json>` | Passed | 231/231；JSON 在 `$AUDIT_TMP/vitest.json` |
| 隔离 backend：现有 `.venv/bin/python -B -m pytest -p no:cacheprovider --basetemp=<外部 pytest-tmp> --junitxml=<外部 pytest.xml> -q -k 'not test_backend_env_is_ignored_and_not_tracked'` | Passed / Skipped | 431 passed，3 skipped，1 deselected；不让副本缺 `.git` 产生假失败；原仓库 Git 断言另验证 |
| 隔离 frontend：`node node_modules/typescript/bin/tsc --noEmit --incremental false` | Passed | exit 0，无输出文件 |
| 隔离 frontend：`node node_modules/vite/bin/vite.js build --configLoader runner --outDir <外部 build>` | Passed | exit 0；仅有 outDir 在 root 外不会清空的提示；84 modules |
| 隔离 frontend：`node node_modules/@playwright/test/cli.js test --reporter=json --output=<外部 e2e-output>` | Passed | 126/126，三引擎各 42、0 flaky/skip/retry；端口 5174 起始空闲，由测试托管独立 Vite；未操作用户页面 |
| 隔离副本：现有 Python `-B scripts/validate_science.py --output <外部 science.json>` | Passed | 六域独立科学校验通过 |
| 隔离副本：现有 Python `-B scripts/evaluate_ai.py --output <外部 offline-ai.json>` | Passed | 336 条离线语料；没有 `--live`；没有生成语料重写项目文件 |
| 外部 `targeted.py`：真实 ASGI+MockTransport，负电荷错误讲解反例及合法 100000 步单样本计时 | Finding reproduced | 正确 ay≈−0.4；错误 prose HTTP 200；Lorentz 约 43.7ms；没有外网生成、没有项目代码变动 |
| `gh pr view 10 --repo lmy666888/vibelearning --json number,state,url,baseRefName,headRefName,headRefOid,statusCheckRollup` | Success，只读远端查询 | [PR #10](https://github.com/lmy666888/vibelearning/pull/10) OPEN→main；head=f63a0e6…；Backend 与 Frontend and Chromium 均 SUCCESS，完成日期 10-16；没有 fetch/push/merge |
| `docker info --format '{{.ServerVersion}}'` | Failed：环境不可用 | Docker daemon socket 不存在；未尝试启动、下载镜像或修复 |
| 真实 Redis 三场景、生产 Redis smoke、Compose build/运行、公网 HTTPS/恢复演练 | Not Executed / Skipped | 无已批准的隔离 Redis 服务；集成测试会 flush 专用数据库，本次未触碰任何已有 Redis；Docker daemon 不可用 |
| 真实 Gemini/model list/Free tier/新 live AI benchmark | Not Executed | 用户禁止读取敏感值，本次不加载 `.env`、不发付费或真实生成；历史报告不能代替 |
| 覆盖率、依赖漏洞重新审计、渗透/负载、真实移动设备/屏幕阅读器 | Not Executed | 不安装工具/浏览器，不扩大成有副作用的验证；没有据此作通过声明 |
| 结束时非敏感已跟踪文件 SHA-256 对比及 `git status --porcelain=v1` | Success | 237 个基线文件内容保持一致；状态仅原有 Lorentz 空行修改和新增本报告；没有业务代码、锁文件、配置或环境修改 |

本次没有提交、推送、合并、删文件、安装依赖或执行自动修复。所有测试/构建缓存、JUnit/JSON、浏览器产物及针对性检查脚本均在项目外，唯一项目内新增为本报告。
