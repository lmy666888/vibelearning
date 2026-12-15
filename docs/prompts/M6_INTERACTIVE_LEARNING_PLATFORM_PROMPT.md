# Claude Code 任务：M6 — 把 VibeLearning 做成一个功能完整、生态闭环的交互式学习平台

> 使用方式：在仓库根目录 `vibelearning-ai/` 启动 Claude Code，然后说：
> “读 `docs/prompts/M6_INTERACTIVE_LEARNING_PLATFORM_PROMPT.md`，按其中的阶段执行。每完成一个阶段停下来给我汇报。”

---

## 0. 你的角色与目标

你是这个项目的资深全栈工程师兼产品设计师。项目要放进我的 portfolio，作为一个**能真正给学生用的全栈 + ML 交互式学习平台**。

最终目标：用户打开网站后，能够
1. 30 秒内看懂这个平台能做什么，60 秒内开始第一个交互练习；
2. 按 **学科大类（理科/工科/文科…）→ 学段（年级）→ 科目 → 主题** 找到想学的内容；
3. 在 **Interactive（交互式学习）** 里通过可操作的可视化理解概念；
4. 在 **Experiment（实验系统）** 里用真实的模拟引擎做实验，比如化学滴定、数字电路/芯片设计；
5. 在 **Dashboard** 上看到今天该学什么、复习队列、累计学习时长、连续学习天数和各科进度；
6. 平台记住用户的学习过程（事件 → 数据湖 → ML 学习者模型 → 复习调度），形成闭环。

**质量优先于数量。** 3 个做到极致的实验，比 15 个半成品更有价值。

---

## 1. 先了解现状（必须先做，不要改代码）

仓库现状（我已核对）：
- 前端：React 19 + Vite 8 + TS + Zustand + three.js + Monaco + Pyodide + Tailwind 4 + i18next（zh-CN/en）。**没有路由库**，`frontend/src/app/App.tsx` 用 `history.pushState` 和 `?view=` / `?course=` 等查询参数手动路由。
- 课程：`shared/pro-curriculum.json`（约 50 条 academic course 记录，47 个 activity placement，覆盖 Math/Physics/CS/ML），`frontend/src/curriculum/catalog.ts` 定义了 `pro` tier；`foundations` tier 只是预留，没有内容。
- 现有实验：`frontend/src/experiments/`（kepler、collisions、optics、lorentz、electric 等物理实验，带 `runtime.ts`、`registry.ts`、`validation.ts`），另有 `computerTwin/`、`machineLearning/`、`math/`、`cs/`。
- 学习流程：7 阶段 curated lesson（`learning/`），账号与同步（`account/`、`sync/`、`backend/app/learning_sync/`），PostgreSQL migration 001–003。
- 分析：`analytics/`（session、measurement、posthog 适配，默认受同意开关控制）。
- 文档：`docs/M52_*.md`、`docs/data-intelligence-integration/`（数据库 final project 的 Bronze/Silver/Gold、ML 模型如何接入的评审）。
- **工作区有大约 82 个未提交文件（M5.2 成果）。**

请先：
1. `git status`，然后新建分支 `feat/m6-interactive-platform`，把当前所有未提交的 M5.2 改动作为一个独立 commit 提交（message：`feat: M5.2 account sync and invite-only BFF (local acceptance)`）。**不要丢弃或回滚任何文件。**
2. 跑一遍现有测试基线：`npm run typecheck`、`npm test`（frontend）、`uv run pytest`（backend，跳过需要真实数据库或外部服务的用例），把结果记下来。之后任何阶段都不能让基线变差。
3. 通读 `App.tsx`、`SubjectNavigation.tsx`、`platform/`、`curriculum/`、`experiments/`、`learning/courses/`、`account/Dashboard*`、`analytics/`，以及 `docs/data-intelligence-integration/00_EXECUTIVE_SUMMARY.md`、`06_DATA_LAKE_ETL_ARCHITECTURE.md`、`07_ML_INTEGRATION_ARCHITECTURE.md`、`08_ADAPTIVE_LEARNING_DESIGN.md`。

---

## 2. 调研同类产品（产出一份简短的设计调研文档）

在 `docs/m6/01_RESEARCH.md` 写一份 **不超过 2 页** 的调研，只记录**可以借鉴的交互模式**。如果有网络就去看官网和 GitHub；没有网络就基于已有知识写，并注明“未在线核实”。

至少覆盖：
- **PhET Interactive Simulations**（科罗拉多大学博尔德分校）：隐性引导（implicit scaffolding）、少量高效的控件、可直接拖拽的对象、实时显示的测量工具、Predict–Observe–Explain 流程；PhET-iO 把学生交互事件做成数据流。
- **Brilliant**：先动手后讲解；每节课是一串小的交互题；即时反馈（告诉你哪里错、下一步试什么）；每日 streak；2 分钟的快速练习。
- **Khan Academy / Duolingo**：掌握度分级、技能树、间隔复习、每日目标。
- **CircuitVerse / Logisim-evolution / Digital（hneemann）**：拖拽元件、连线、事件驱动的门级仿真、真值表自动验证、子电路封装、时序波形。
- **Falstad Circuit Simulator**：电流动画（用流动的点表示电流）、示波器。
- **ChemCollective / PhET 滴定 / Beer's Law Lab**：虚拟玻璃器皿、倾倒和混合、实时 pH 曲线、指示剂变色。
- **Labster**：实验叙事、实验记录本、安全错误提示。

**License 规则**：PhET 多为 GPL/CC-BY，Logisim-evolution 和 Falstad 为 GPL，CircuitVerse 为 MIT，ChemCollective 等可能限制商用。**只借鉴交互模式和教学设计，不复制它们的代码或素材。** 模拟引擎全部自己写。如果确实要引入某个开源库，先确认 license 兼容，在 `frontend/public/licenses/` 里注明出处。

每个参考产品写成：“值得借鉴的模式 → 在 VibeLearning 中的落地方式”。

---

## 3. 换位思考：用户旅程（这是设计的依据）

在 `docs/m6/02_USER_JOURNEYS.md` 写下面 5 个 persona 的完整旅程。每个旅程要写清：进入 → 每一步看到什么 → 可能卡在哪里 → 我们怎么消除摩擦。之后每个旅程都要写成一条 Playwright E2E。

1. **新访客（大学生，未登录）**：从首页 → 理解价值 → 选择“工科 / 大学 / 计算机”→ 打开 “Call-by-value vs call-by-name” 交互课 → 完成 → 看到“登录以保存进度”。
2. **期末复习的学生（已登录）**：设置考试日期和科目 → Dashboard 显示倒计时和今日复习队列 → 做 3 个推荐练习 → 看到掌握度变化和今日学习时长。
3. **高中生做化学实验**：选择“理科 / 高中 / 化学”→ Experiment → 酸碱滴定 → 先预测终点 → 操作滴定管 → 观察 pH 曲线 → 在实验记录本里得出结论。
4. **自学芯片设计的人**：Experiment → 数字逻辑 → 从与非门搭出半加器、全加器，再到 4 位加法器 → 看时序波形 → 通过真值表测试。
5. **回访用户**：一周没登录后回来 → 首页显示“继续上次”和“需要复习的 3 个概念（快要忘了）”→ streak 被打断时的友好提示，不惩罚。

---

## 4. 产品与信息架构

### 4.1 路由与页面（每个功能都有独立 URL，也在 Dashboard 上有对应卡片）

引入轻量路由（推荐 `react-router` v7 data router，或者自写一个类型安全的小路由，二选一并说明理由）。**旧的查询参数链接必须继续可用**，通过 redirect 映射到新路由，为此要写测试。

| 路由 | 页面 | 说明 |
|---|---|---|
| `/` | Home / Today | 已登录时是 Dashboard；未登录时是 Landing，下方嵌入可直接体验的迷你交互 |
| `/catalog` | 课程目录 | 支持按 大类/学段/科目/内容类型 筛选，以及搜索 |
| `/catalog/:subject/:topic` | 主题页 | 概念图、前置知识、该主题下的 Interactive 和 Experiment |
| `/interactive` | Interactive 中心 | 全部交互式课程 |
| `/interactive/:id` | 交互课播放器 | 统一的 Lesson Player |
| `/experiment` | 实验中心 | 全部实验，按学科分组 |
| `/experiment/:id` | 实验工作台 | 统一的 Lab Bench |
| `/review` | 复习队列 | 来自调度器 |
| `/me` | 我的学习 | 学习时长、热力图、各科进度、掌握度、学习历史、导出和删除 |
| `/settings` | 设置 | 学段、目标、考试日期、语言、动效偏好、隐私 |

Dashboard（`/`，已登录）由卡片组成，每张卡片都能点进对应的独立页面：
继续学习 · 今日复习（N 个） · 今日/本周学习时长 · Streak · 考试倒计时 · 推荐的 Interactive · 推荐的 Experiment · 各科掌握度雷达图或条形图。

### 4.2 课程分类体系（数据驱动）

新增 `shared/catalog-taxonomy.json`，配 JSON Schema 和校验测试：

- **大类 domain**：`science` 理科（数学、物理、化学、生物）· `engineering` 工科（计算机、电子/芯片、机器学习）· `humanities` 文科（历史、语言文学、经济、哲学）
- **学段 stage**：`primary` 小学 · `middle` 初中 · `high` 高中 · `undergrad` 大学 · `advanced` 研究生/专业 · `self` 终身自学
- **科目 subject** → **主题 topic** → **概念 concept**（概念之间有 `prerequisite` / `related` 边）
- **内容类型 kind**：`interactive` · `experiment` · `practice` · `review`
- **可用状态 availability**：`available` · `coming-soon`

要求：
- 把现有 50 条 academic course 和 47 个 activity **映射**进新体系，原有 ID、URL 和进度数据保持不变（只加别名，不重命名）。
- 新的分类可以先只有元数据。UI 上要诚实标注 “Coming soon”，**不要编造不存在的课程内容**。
- 每个大类至少有 1 个真正可用的内容，用来证明分类体系能跑通。文科可以做一个交互式时间线，例如“工业革命中的技术链条”，用通用的 timeline primitive 实现。
- schema 要为将来的“用户自定义学习主题 → AI 生成课程”预留字段（`origin: curated | generated`、`verified: boolean`），但本阶段不实现生成。

### 4.3 新手引导

首次访问时走一个 3 步引导，每一步都可以跳过：你的学段 → 感兴趣的方向（可多选）→ 目标（日常学习 / 备考，选备考时填考试日期）。之后首页个性化。未登录用户的引导结果存在本地。

---

## 5. Interactive 系统（交互式学习）

### 5.1 统一的 Lesson Player

布局：左侧是步骤和概念讲解（可折叠）；中间是可视化画布；右侧是控件、提示和反馈。移动端改成纵向堆叠。

流程参照 Brilliant 和 PhET：**先预测 → 动手操作 → 即时反馈 → 简短讲解 → 变式练习 → 小结**。与现有 7 阶段 journey 兼容。

反馈要回答三个问题：你哪里错了、为什么、下一步试什么。允许重试，不惩罚。

快捷键：`→` / `←` 切换步骤，`Space` 播放或暂停动画，`R` 重置，`H` 提示。

### 5.2 可视化原语库（Visual Primitives）

在 `frontend/src/interactive/primitives/` 实现一组可复用、数据驱动的组件。每个组件接收一个声明式 spec，由 JSON schema 校验，且是纯渲染：

`CallStackHeap`（栈帧 + 堆对象 + 指针箭头）· `EvalTrace`（表达式逐步求值，高亮当前 redex）· `StateMachine` · `GraphTree`（BFS/DFS/树操作动画）· `ParamSim`（参数滑块 + 实时图表）· `Timeline` · `CodeStepper`（代码逐行执行 + 变量面板）· `ConceptMap`

**组件不能自己编造数据。** 可视化里的每一步都由确定性引擎计算出来。

### 5.3 旗舰交互课：编程语言概念（用真实的小型解释器驱动）

在 `frontend/src/interactive/engines/` 写一个小型、确定性的教学用解释器：一个带 let、lambda、函数调用、对象和 class 的小语言子集。它能输出逐步 trace（栈帧、堆、thunk、引用计数或可达性）。用它驱动：

1. **Call-by-value / call-by-name / call-by-need**：同一段程序用三种策略分别运行并排对比；显示参数被求值的次数和 thunk 的缓存命中。
2. **Stack vs Heap**：函数调用时栈帧压入和弹出、对象分配在堆上、引用、悬垂指针或逃逸的直观展示。
3. **Garbage Collection**：标记–清除、引用计数（展示循环引用的问题）、分代 GC。用户可以手动断开引用，观察哪些对象变成不可达。
4. **OOP 动态分派**：继承链、方法查找、vtable 的可视化。

每个都要有单元测试：trace 的结果与已知答案一致（例如 call-by-name 下参数恰好被求值 k 次）。

---

## 6. Experiment 系统（实验）——要有自己真实的模拟引擎

### 6.1 通用实验引擎架构

在 `frontend/src/lab/engine/` 写一个**与 React 无关的纯 TS 引擎层**，并把现有 `experiments/` 下的物理实验通过 adapter 接入同一个 registry（保留原有实现和测试）：

```ts
interface ExperimentDefinition<S, A> {
  id; domain; stage; title; objectives; safetyRules;
  apparatus: ApparatusSpec[];           // 器材 / 元件
  init(seed: number, params): S;        // 确定性初始状态
  step(state: S, dt: number): S;        // 固定步长推进（如需要）
  apply(state: S, action: A): Result<S, LabError>;  // 用户操作，非法操作返回解释性错误
  observe(state: S): Observables;       // 仪表读数
  instruments: InstrumentSpec[];        // pH 计、示波器、万用表、逻辑分析仪…
  checks: RubricCheck[];                // 实验目标是否达成
}
```

- 状态可以序列化，并支持 seeded RNG，以便回放和测试。计算量大的引擎放进 Web Worker。
- 统一的 **Lab Bench UI**：器材区 → 工作台（拖拽、连线、倾倒）→ 仪表 → **实验记录本**（假设 → 步骤 → 自动记录数据表 → 自动作图 → 结论）。
- 操作历史支持撤销和重做；可以“导出实验报告”（Markdown 或 PDF）。
- 每个引擎都要和解析解或公认参考值对照测试，写进 `docs/m6/ENGINE_VALIDATION.md`。

### 6.2 首批三个旗舰实验（要做深，不要做多）

1. **化学：酸碱滴定**
   - 支持强酸–强碱、弱酸–强碱、多元酸（可选）。
   - pH 由电荷平衡方程数值求解，不要用近似查表。与 Henderson–Hasselbalch 公式及等当点解析值对照测试。
   - 交互：滴定管旋钮可以连续滴加或逐滴加入，锥形瓶摇动，指示剂（酚酞、甲基橙）按 pH 平滑变色，实时绘制滴定曲线，自动标出等当点和半等当点。
   - 错误情景：滴过量、指示剂选错、读数视差。给出解释，而不是简单判错。
2. **芯片 / 数字逻辑设计**
   - 事件驱动的门级仿真器，带传播延迟（可以把元件看作图节点，延迟看作边权，用优先队列调度事件）。
   - 元件：输入开关、LED、AND/OR/NOT/NAND/NOR/XOR、D 触发器、时钟、多位总线、子电路封装。
   - 渐进式关卡：NAND 门搭出所有门 → 半加器 → 全加器 → 4 位行波进位加法器 → 2 位计数器。每关用真值表或测试向量自动验收。
   - 时序波形视图（逻辑分析仪），能看到进位链的传播延迟。
   - 加分项：CMOS 晶体管级视图，展示反相器和 NAND 的上拉、下拉网络。
3. **电路：模拟电路基础**（如果时间不够可以放到下一阶段）
   - 用修正节点分析（MNA）求解直流和 RC 瞬态。
   - 元件：电压源、电阻、电容、开关。仪器：万用表、示波器。
   - 电流用流动的点做动画（参考 Falstad 的交互方式）。

---

## 7. 动态可视化与视觉设计

- 先在 `docs/m6/03_DESIGN_SYSTEM.md` 定义设计 token：颜色（亮色和暗色）、字号、间距、圆角，以及 motion token（时长、缓动曲线）。统一现有页面的风格。
- 动效要传达状态变化，不是装饰：答对时的反馈、进度增长、数据流动、电流和反应的过程、卡片进入。可以引入 `motion`（framer-motion）。三维只用在 3D 确实有帮助的地方（复用现有 three.js）。2D 用 SVG 或 Canvas。
- **必须尊重 `prefers-reduced-motion`**，设置页也要提供开关。
- 性能预算：交互时保持 60fps；首屏 JS 尽量 ≤ 250KB gzip；three.js、Monaco、Pyodide 和各个实验引擎都按路由懒加载（现有大 chunk 告警要处理）。用 Lighthouse 或 Playwright trace 记录前后对比。
- 可访问性：键盘可操作、焦点可见、颜色之外还有第二种提示方式（形状或图案）、为图表提供文字摘要。
- 完整支持中英双语。

---

## 8. 累计学习时长（Learning Time）

**定义“有效学习时长”**：页面可见（`visibilitychange`）、窗口聚焦，并且最近 60 秒内有交互（指针、键盘、滚动、动画播放中的控件操作）。满足这些条件才计时。超过 60 秒没有交互就暂停（阈值放在配置里）。

实现要点：
- `frontend/src/learningTime/`：tracker 每 15 秒做一次心跳，把时间聚合成 segment（`activityId`、`subjectId`、`kind`、`startedAt`、`activeMs`）。
- **多标签页不重复计时**：用 `BroadcastChannel` 做 leader 选举，同一时刻只计一个标签页。
- 防刷：单个 segment 和单日都设上限，时钟回拨时丢弃数据。
- 本地优先：未登录时存在本地。已登录时通过现有的同步队列上传（幂等，按账号和 generation 隔离）。后端新增一个表或投影，**必须走新的 migration 004，并做到可前向兼容；不能修改 001–003**。
- 展示（`/me` 和 Dashboard 卡片）：今日、本周、累计时长；GitHub 风格的学习热力图；各科时长分布；streak（断了也给友好提示）；每日目标完成环。
- 测试：用假时钟测试空闲暂停、切到后台、多标签页、跨午夜（按用户时区）、上限。

---

## 9. 学习闭环（把数据库 final project 的成果真正接入产品）

参照 `docs/data-intelligence-integration/06`–`08`，实现一个**最小但真实**的闭环：

1. **事件 v3**：在现有 `learning_events` 的基础上，统一 Interactive、Experiment 和 Practice 的事件类型（`step_completed`、`prediction_made`、`answer_submitted{correct, attempts, hintUsed}`、`experiment_check_passed`、`time_segment`）。事件只记录有界的结构化字段，不记录自由文本和鼠标轨迹。
2. **Bronze / Silver / Gold**：起步阶段放在同一个 PostgreSQL 的不同 schema 里，不引入重型基础设施。
   - `bronze.raw_events`：只追加，来自 outbox。
   - `silver.attempts`、`silver.sessions`、`silver.time_segments`：去重、清洗、关联到概念。
   - `gold.user_concept_features`、`gold.concept_mastery`、`gold.daily_activity`。
   - ETL 是幂等的，用 watermark 做增量。在后端提供一个可手动或定时运行的 job，并写测试。
3. **学习者模型**：先做可解释的 BKT（每个概念一组参数，先用先验值冷启动），再加一个遗忘半衰期，用来估计“现在还记得的概率”。我原来的失败预测模型（`backend/app/ml_lab`）以 **shadow mode** 接入：只记录预测，不影响推荐，并在 `/me` 的开发者视图里对比。
4. **调度器**：根据掌握度、遗忘程度和考试日期生成“今日复习”队列，并且每一项都附带理由，比如“3 天没练，预计记忆保持率 55%”。
5. 未登录用户在浏览器本地跑一个简化版（本地 BKT），保证匿名用户也能体验闭环。

---

## 10. 工程约束

- **不破坏现有功能**：47 个 activity、账号同步、现有测试都要继续通过。现有物理实验通过 adapter 接入新 registry。
- TypeScript strict。新逻辑优先写成纯函数，方便单元测试。
- 允许按需新增依赖（路由、motion、图表等），但每个依赖都要在汇报里写明用途和体积。
- **不要再为本地或一次性的测试数据库写审批文档包。** 本地开发、临时 PostgreSQL、mock OIDC 可以直接用。
- **以下操作必须先停下来问我**：连接或修改任何持久化或生产数据库；使用真实凭据或密钥；部署到公网；任何花钱的操作；删除用户数据；`git push --force`；修改 001–003 migration。
- 不编造内容：没有做的课程标为 Coming soon；不宣称“已验证掌握”或其他没有证据的效果。
- 每个阶段结束都要：typecheck、单元测试、相关 E2E、build 全部通过，然后在 `feat/m6-interactive-platform` 分支上 commit（conventional commits）。不要 push，除非我要求。

---

## 11. 阶段计划（每个阶段结束停下来汇报）

| 阶段 | 内容 | 验收 |
|---|---|---|
| **M6.0** | 提交 M5.2、跑测试基线、写调研、用户旅程和设计系统文档 | 三份文档，基线测试结果 |
| **M6.1** | 路由（旧链接兼容）、设计 token、分类体系和 `/catalog`、新手引导、新的导航 | 从首页 3 次点击内能进入任何可用内容；旧链接测试通过 |
| **M6.2** | 学习时长 tracker、`/me`、Dashboard 卡片化 | 假时钟测试；多标签页测试；热力图 |
| **M6.3** | Lesson Player、可视化原语、教学解释器、4 个 PL 交互课、1 个文科 timeline 课 | 解释器 trace 测试；persona 1 的 E2E |
| **M6.4** | 实验引擎、Lab Bench、实验记录本、酸碱滴定、数字逻辑/芯片；现有物理实验接入 | `ENGINE_VALIDATION.md`；persona 3 和 4 的 E2E |
| **M6.5** | 事件 v3、migration 004、Bronze/Silver/Gold ETL、BKT + 遗忘、调度器、`/review`、ML shadow | ETL 幂等测试；persona 2 和 5 的 E2E（临时数据库 + mock 登录） |
| **M6.6** | 动效打磨、性能和可访问性、按 5 个旅程做一遍“摩擦日志”并修复、电路实验（如有余力） | Lighthouse 前后对比；摩擦日志 |
| **M6.7** | Portfolio 包装：README 重写（一句话定位、截图或 GIF、架构图、技术亮点、测试和性能数字），本地一键启动（`docker compose up`），部署准备文档（不实际部署） | 新人照 README 10 分钟内跑起来 |

本次**不做**、但架构要预留的：“用户输入任意主题 → LLM 生成课程规格 → 校验器 → 用可视化原语渲染”（M7）。

---

## 12. 每个阶段的汇报格式

1. 做了什么（3–6 条）
2. 截图或 GIF 的路径（用 Playwright 截图）
3. 测试结果（具体数字，以及与基线的对比）
4. 新增的依赖及其体积
5. 已知问题和取舍
6. 下一阶段计划，以及需要我决定的事（如果有）

汇报保持简洁，不需要校验和清单和长篇审批说明。
