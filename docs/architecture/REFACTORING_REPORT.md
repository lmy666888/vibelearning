# Git Baseline & Selective Refactoring Report

2026-11-02，America/New_York。本次先审计并提交累计工作，再审查和重构；没有 push、merge、rebase、amend、reset、部署、依赖安装或新学科开发。

## 1. Phase A：累计 Git 基线

开始分支：`feat/release-hardening-scientific-qa`；原 HEAD：`f63a0e647a8d74239a5264b2e47b5f7d8cad2a78`。实际为 **44 modified + 365 untracked = 409 个待处理路径**，无 staged、无 deleted/rename。不是用户预估的386；`git status --short` 默认按未跟踪目录折叠，不应用可见行数估算文件数。

已创建且仅创建一个累计基线提交：

- SHA：`ad4ab02a93ca601878fbde8fefa2d18eb68267f1`
- 标题：`feat: expand learning labs and local tutoring`
- 文件数：**395 = 44 modified + 351 added**。
- 内容分类：151 app source、61 tests、129 documentation、19 educational content、9 shared contracts/schema、6 dev scripts、20 intended configuration。分类按每路径一个主职责计数；配置含原 package/lockfile 与默认关闭的部署准备文件，不代表本轮安装或执行部署。
- 纳入的实际工作：三 Lab 中 Math/CS 新实现、三类算法参考可视化、Monaco / 浏览器练习、中英 UI、本地确定性助教、原学习/证据/再评估闭环、跨学科契约、安全 Mock Gateway、Gemini 禁用下的准备材料、对应测试与历史文档。Physics 原六引擎保留并有本地教学/国际化接线。
- 未把普通本地讲解写成真实 Gemini；未把浏览器练习写成官方 Judge；未来学科 fixture 仅离线测试，不是已上线课程。

### 排除和保留

14 张历史截图全部保留但未暂存：`docs/screenshots/judge-runtime/disabled-en.png`、`disabled-zh-CN.png`；`docs/screenshots/localization/` 下 desktop-heap / desktop-list / desktop-physics / desktop-tree / mobile-code / mobile-heap，各有 en 和 zh-CN。它们属于本任务明确排除的测试截图；没有删除或修改，未宣称工作区干净。

真实环境文件仅核对文件名/忽略元数据，**没有读取值**。`backend/.env` 和 `backend/.env.save` 保持忽略，Git 未跟踪它们。部署 `.env.example` 仅含关闭标记和空配置；不是真实凭据。未纳入 venv、node_modules、dist、生成 Pyodide 核心、cache、trace、截图/视频或私密数据库。候选395个文件均为文本，无 symlink / 意外二进制。

候选及实际 staged 内容做脱敏扫描：私钥块、Google/GitHub/OpenAI token 形状、AQ key 形状、含认证 URL、长凭据赋值/JWT 等，未发现命中；只记录路径/行号/规则，不输出候选值。这是本次提交范围的常见模式检查，**不是整个历史的形式化 secret audit**。

显式路径清单保存在项目外，使用 `git add --pathspec-from-file=/tmp/git-maint-stage-paths --pathspec-file-nul`；没有 `git add .` / `-A`。已核对暂存文件集合精确等于395条，测试过程中这些候选文件的指纹没有变化。完整可重现提交清单：

```sh
git show --format= --name-status ad4ab02a93ca601878fbde8fefa2d18eb68267f1
git show --format= --stat ad4ab02a93ca601878fbde8fefa2d18eb68267f1
```

基线 `git diff --check` 在原44条 tracked diff 范围 exit0。纳入新增文本后的 `git diff --cached --check` 为 **exit2**：四个历史 CSV 的137行 CRLF，被 Git 视为 trailing whitespace；历史审计 Markdown 的4行两空格换行标记。合计141条诊断，非编译/运行/安全失败，未自动修复或重写累计文件。日志 `/tmp/git-maint-baseline-whitespace.log`。不把此静态提示写成“所有静态检查零警告”。

基线通过下表所有可行的功能检查后提交。提交后状态仅 `?? docs/screenshots/`。

## 2. Phase B–D：实际审查与有限改动

审查结论和每模块责任/状态/副作用/依赖/测试，见 [MAINTAINABILITY_AUDIT](MAINTAINABILITY_AUDIT.md)、[CODEBASE_MAP](CODEBASE_MAP.md)、[LAB_MODULE_GUIDE](LAB_MODULE_GUIDE.md)。未套用示例的目录结构，未建立通用 engine 或新共享 store。

### 前后结构

```text
Before                                   After
experiments/components/Platform.tsx    → experiments/components/PhysicsLab.tsx
learningLoop/LearningLoop.tsx             LearningLoop.tsx (presentation + focus)
  state/subscriptions/navigation      →   useLearningLoop.ts (UI coordination)
math/visualization/scene.ts               scene.ts (scene construction + compatibility exports)
  viewport geometry                   → math/core/viewport.ts (pure shared geometry)
math/core/analysis.ts → scene             analysis.ts → core/viewport
math/state.ts → scene                    state.ts → core/viewport
```

- **Physics 文件是100%相同字节的真实重命名**，不复制实现；唯一生产消费处 labs.ts 更新 lazy path，既有 `ExperimentPlatform` 名称/ID/路由/加载方式保留。
- **数学视口**：原 Viewport / initialViewport / boundViewport / bounds / zoom / pan 移至纯 core；analysis、state、MathLab、CartesianGraph 改为直接导入。scene 保留旧导出，原测试与可能的旧消费者兼容。niceTicks、Scene、图像采样和积分图形仍属于 visualization。没有移动/修改函数求值、解析导数、数值积分算法。
- **学习闭环**：提取既有 reducer/state、原 store 订阅、session/feedback 派生、原 completion effect、practice/assess 动作到 feature-local Hook。原组件仍呈现相同文案/标记并处理 heading focus。原课程 DOM selector、CustomEvent、Date.now、回调/重载次序及判分函数保留；没有新增权威证据或自动完成条件。
- **文档**：新增四份本目录文件，明确引擎入口、旧/新 Physics 关系、架构边界、扩展步骤、技术债和实际验证。

### 重构提交的精确文件范围

7 个既有文件修改：

- `frontend/src/learningLoop/LearningLoop.tsx`
- `frontend/src/math/components/MathLab.tsx`
- `frontend/src/math/core/analysis.ts`
- `frontend/src/math/state.ts`
- `frontend/src/math/visualization/CartesianGraph.tsx`
- `frontend/src/math/visualization/scene.ts`
- `frontend/src/platform/labs.ts`

1 次重命名：`frontend/src/experiments/components/Platform.tsx` → `PhysicsLab.tsx`。

6 个新增文件：

- `frontend/src/learningLoop/useLearningLoop.ts`
- `frontend/src/math/core/viewport.ts`
- `docs/architecture/CODEBASE_MAP.md`
- `docs/architecture/LAB_MODULE_GUIDE.md`
- `docs/architecture/MAINTAINABILITY_AUDIT.md`
- `docs/architecture/REFACTORING_REPORT.md`

Git rename-aware 统计应为 **14 files changed**；显式 staging 路径15条，因为重命名需同时包含旧/新路径。

### 明确保留

backend、shared、CS 全部、原 physics 数学实现/runtime、intelligence 判分与资源、assistant Provider、安全门槛、已有测试文件、package / lockfile 均未修改。旧 LegacyApp / context=v1 仍使用。没有批量格式化、路径别名依赖、额外 barrel、空目录、账号、iOS 或未来完整课程。未把编译成功当作性能改善；Monaco 大 chunk 警告仍在。

## 3. Phase E：实际验证，与基线对比

全部使用既有依赖，没有安装包。前端结果：

|检查|基线|最终重构后|备注|
|---|---|---|---|
|TypeScript|passed / exit0|passed / exit0|严格现有 tsconfig，不改编译选项|
|Vitest|800 passed、49 files、0 failed/skipped|800 passed、49 files、0 failed/skipped|原断言和测试文件未改；不重复相加两轮|
|Production build|passed / exit0|passed / exit0|均有既有 >500kB chunk warning|
|Chromium / Firefox / WebKit 全套|374 passed、31 skipped、0 failed，共405|374 passed、31 skipped、0 failed，共405|两轮各约5min；无 grep 排除|
|Pytest 安全副本|903 passed、27 skipped、1 deselected、0 failed|903 passed、27 skipped、1 deselected、0 failed|副本不含真实 dotenv；与 backend 完全未改的源码一致|
|Git env metadata|另1 passed|另1 passed|原仓库只查 ignore/track 元数据，dotenv禁用|
|科学验证|6 experiments /704 samples passed|6 experiments /704 samples passed|固定域、seed和原容差，不是所有物理情境证明|
|Mock Gateway + Gemini disabled 专项|已包含于全量903|155 passed、0 failed/skipped，专项复跑|这155是903的子集，不加总；无外部 AI 请求|
|Viewport differential|原实现为参考|1522 comparisons passed|新模块与基线旧实现对比，含NaN、Infinity和边界；非新Vitest项|
|真实官方视频 opt-in|本轮基线未单独执行|1 passed /0 failed，9.7s；真实非Mock播放|默认E2E中的同用例跳过；另开单独命令，不并入374|
|Refactor diff whitespace|不适用|passed / exit0（最终暂存复核）|基线历史空白提示不混入本轮 diff|

专项批次：Batch1 Math/core + platform：182 passed；Batch2 LearningLoop / Assistant / reassessment integration：36 passed；Batch3 platform / experiments：164 passed。各批 `npm run typecheck` exit0。后续只将新增文件排版为多行格式后，全量800与所有浏览器在最终源码上重跑，没有改断言。

后端27 skip =21真实Judge、3隔离运行运维、3专用Redis；1 deselected 是原仓库 Git 元数据测试，已另实测通过。浏览器31 skip 为真实Judge、非Chromium practice 和默认关闭的视频。它们均不代表相关真实服务已验证。Gemini、真实Judge、安全基础设施、远程CI/云和独立JSON Schema validator未执行，未额外安装工具。未抓取全主机网络，不宣称全机没有别的服务流量。

### 实际命令和输出隔离

项目：`/Users/mingyi/Projects/vibelearning-ai`。前端 cwd：该目录的 `frontend`。

```sh
npm run typecheck
npm test
npm run build
npm test -- src/math/core/math.test.ts src/platform/platform.test.ts
npm test -- src/learningLoop src/assistant/Assistant.test.tsx src/intelligence/reassessment.integration.test.tsx
npm test -- src/platform src/experiments
```

初始按原样执行：`git status --short`、`git status --branch`、`git diff --stat`、`git diff --cached --stat`、`git ls-files --others --exclude-standard`、`git log -5 --oneline`。另外用完整未跟踪路径列表计数，并按路径/职责分类与安全扫描，不使用默认目录折叠数。

安全副本 `/tmp/git-maint-safe` 只复制 backend/app、backend/tests、pyproject.toml、docs、scripts、shared、deploy；排除 `.env` / `.env.*`、venv、cache等。本轮自有 Mock server 从安全副本 backend cwd 启动：

```sh
env -i PATH="$PATH" FRONTEND_ORIGINS='http://127.0.0.1:5174,http://localhost:5174' /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B -m app.mock_dev --port 18048
```

安全副本 backend cwd，两轮 pytest（将 `baseline` 替换为 `refactor` 为第二轮的实际路径）：

```sh
env -i PATH="$PATH" /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B -m pytest -p no:cacheprovider -q -k 'not test_backend_env_is_ignored_and_not_tracked' --junitxml=/tmp/git-maint-baseline-pytest.xml
env -i PATH="$PATH" /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B -m pytest -p no:cacheprovider -q tests/test_assistant_gateway.py tests/test_mock_gateway.py tests/test_gemini_prep.py --junitxml=/tmp/git-maint-refactor-security.xml
```

原 backend cwd，仅元数据：

```sh
env -i PATH="$PATH" PYTHON_DOTENV_DISABLED=1 AI_ENABLED=false /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B -m pytest -p no:cacheprovider -q tests/test_environment.py::test_backend_env_is_ignored_and_not_tracked --junitxml=/tmp/git-maint-refactor-env.xml
```

前端 cwd，两轮 E2E（将下面输出 `baseline` 替换为 `refactor` 是第二轮的实际命令；其余一致）：

```sh
M42B1A_BACKEND=1 M42B1A_SAFE_BACKEND=/tmp/git-maint-safe/backend M42B1A_PYTHON=/Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18048 ./node_modules/.bin/playwright test --output=/tmp/git-maint-baseline-e2e
M40_REAL_VIDEO=1 LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18048 ./node_modules/.bin/playwright test e2e/intelligence-online.spec.ts --project=chromium --headed --output=/tmp/git-maint-refactor-video
```

科学 cwd `/tmp/git-maint-safe`，两轮仅输出名 baseline/refactor 不同：

```sh
env -i PATH="$PATH" /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B scripts/validate_science.py --output=/tmp/git-maint-refactor-science.json
env -i PATH="$PATH" /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B scripts/check_judge_cloud_plan.py --output=/tmp/git-maint-cloud-check.json
```

离线部署准备结构检查 `OFFLINE_STRUCTURAL_CHECKS_PASSED`；terraform validate / apply 均未执行。这不是云安全证明。Node直接载入本机可信 TypeScript viewport，与从基线 git show 提取到 `/tmp/git-maint-old-viewport.ts` 的原函数比较，1522断言通过；不涉及宿主执行学生源码。

日志统一在 `/tmp/git-maint-*`，可由系统清理：baseline/refactor 的 typecheck、vitest、build、pytest、e2e log/xml，refactor-security.xml、refactor-video.log、viewport-equivalence.log、science.json；截图/trace/build产物不进提交。后端测试在合成环境里允许用例创建自己的临时 dotenv，不接触真实文件。

## 4. Phase F：第二个本地提交

提交标题：`refactor: clarify lab entrypoints and learning coordination`。在最终测试、精确 diff 和 secret 检查通过后执行；**实际 SHA 在最终交付回复及本地 Git 中查询**，不为把提交自己的 SHA 写入其文件而 amend 或重写历史。

```sh
git log -2 --format='%H %s'
git show --format= --name-status HEAD
git status --short --untracked-files=all
```

本报告随第二个本地提交交付；SHA以最终交付回复和实际 Git 返回值为准，不为自引用修改提交历史。最终 review/staging 校验记录见下节。

## 5. 安全与限制确认

- 没有读/改真实 dotenv 或凭据、安装依赖、调用真实模型、开启旧 AI HTTP、修改 Judge/CSP/readiness 或修改主机安全配置。
- 实测自有安全 backend：`/api/assistant/capabilities` 的 externalEnabled=false、真实请求限额及日/月预算、并发限额均为0；`/api/v2/cs/capabilities` 的 executionEnabled=false、readiness.ready=false、status=disabled。误试 `/api/v2/assistant/capabilities` 得404，随后使用实际代码注册的 `/api/assistant/capabilities` 确认；404不算 Provider 连接测试。
- 没有访问 GitHub账户/远程CI或创建云资源。未 push、merge、部署、启动特权容器或真实 server Judge。只管理本轮自有loopback测试服务，不重启用户服务。
- 没有为未来科目创建课程或 renderer；保留所有先前未提交内容，只有审查后合法内容进入基线，排除截图保持原字节。
- 有意限制仍在：3个 Web Lab、5个助教概念、有限确定性本地反馈、6个资源人工教学审核待完成、无账号同步、无正式安全 Judge、无活跃 Gemini。重构没有改变这些产品事实。

## 6. 最终审查记录

真实视频：媒体时间0.425018→5.448275（+5.023257秒），decoded frames18→169，iframe navigation=1，mocked=false，三条经脱敏的媒体响应HTTP200，收起卸载断言通过。第三方console error计数2，未阻断本次播放，不推断其他视频/地区也能播放，不生成观看或掌握证据。

重构范围使用显式15路径（含旧/新rename路径）暂存；rename-aware统计14文件。核对 Physics 内容与基线逐字节相同、旧入口生产import为0、已有测试文件/依赖/后端/原引擎/判分/安全模块无差异。最终 staged diff --check exit0；本次 staged 内容脱敏secret扫描无命中。第二次提交后预期剩余与第一提交后相同的14张截图，最终以实际 git status核实并在交付回复汇报，不称整个工作区clean。
