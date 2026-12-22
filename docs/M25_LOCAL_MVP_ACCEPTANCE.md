# M2.5 — Local MVP 验收记录

日期：2026-10-29。结论：本地范围的两条试点流程通过本次功能验收；不代表生产部署批准、正式 Judge 启用或教学效果验证。

## 验收范围

| 要求 | 实际结果 |
|---|---|
| 两条七阶段课程 | CS 反转链表与 Physics 负电荷均可从目标走到完成 |
| 引导/自由切换 | 保留阶段、完成标记和代码草稿，切换使旧练习进度票据失效 |
| 真实互动 | CS 既有参考步骤；Physics 既有模型播放后的参数/时间检查 |
| 真实 Python 练习 | Chromium、Pyodide 0.29.3 / Python 3.13.2、真实本地公开样例比较通过 |
| 学习进度 | localStorage v1，刷新恢复；未知/损坏记录保留并阻止覆盖；显式重置 |
| 错误反馈 | 错误预测阻止前进；错误输出/格式/异常/超时/比较中断不构成练习成功 |
| 原有功能 | 六个 Physics 实验、五个 CS 题目、旧 AI Tutor/API、Monaco/drafts 和国际化回归通过 |
| 移动端/键盘 | 390×844 视口完成两条试点；Space/Enter 操作、语言切换和溢出检查通过 |
| 安全/费用 | 不新增执行面或依赖；无 Gemini/云/付费请求；官方 Submit 保持禁用 |

本次未读取或修改任何真实环境文件/凭据。测试在项目外复制不含环境文件的应用和测试源代码，运行现有依赖；不创建 VM、特权容器或云资源，不运行宿主学生 Python。

## 实际检查与测试

环境：macOS ARM64，本机既有 Node/npm、Python 3.13 venv、Chromium/Firefox/WebKit；没有安装或升级依赖。

| 检查 | 命令 / 隔离方式 | 结果 |
|---|---|---|
| TypeScript | frontend: `npm run typecheck` | 通过 |
| Vitest | frontend: `npm test -- --reporter=dot` | **361 passed，32 个文件**，其中 M2.5 新增 16 项；执行层/比较层单元集成为 Mock |
| Pytest | 外部无环境文件副本：原 venv `python -B -m pytest -p no:cacheprovider -q -k 'not test_backend_env_is_ignored_and_not_tracked' --junitxml=…` | **748 passed / 27 skipped / 1 deselected** |
| .env Git 元数据 | 原项目 `git check-ignore backend/.env`；`git ls-files --error-unmatch backend/.env` | 被忽略、未跟踪；没有读取文件内容。补足外部副本无法运行的 Git 专项断言 |
| 三浏览器 E2E | `LOCAL_MVP_BACKEND_URL=http://127.0.0.1:8001 npx playwright test --output=/tmp/m25-e2e-full` | **242 passed / 28 skipped**；普通 AI 请求为 Mock，默认公开样例比较为 Mock HTTP，Practice Python 为真实 WASM |
| 最终真实本地组合 | 上述变量加 `M24_REAL_COMPARISON=1`；`npx playwright test e2e/practice.spec.ts e2e/journey.spec.ts --project=chromium --output=/tmp/m25-real-browser` | **13 passed**；CS 课程日志确认 `REAL_PYODIDE comparator=REAL_BACKEND` |
| 最终其他浏览器课程复查 | `npx playwright test e2e/journey.spec.ts --project=firefox --project=webkit`，同一隔离本地后端 | **4 passed / 2 skipped**；仅跳过尚未验收隔离的 CS 浏览器执行，不提供安全降级 |
| 生产构建 | `npm run build -- --outDir /tmp/m25-production` | 通过；保留大 chunk 警告，主 bundle 约 728 KB、Monaco 懒加载 chunk 约 2.72 MB，均为未压缩值 |
| 科学验证 | 无环境文件副本：`python -B scripts/validate_science.py --output=…` | 6 个实验、704 个确定性数值检查通过 |
| AI 离线评估 | `python -B scripts/evaluate_ai.py --junit=… --output=…`，没有 `--live` | 336 案例，48 个 Mock 输出契约通过；252 次未授权动作尝试、0 次执行；312 案例仍需语义判断，不是 Gemini 准确率 |
| 前端生产依赖审计 | `npm audit --omit=dev --json` | 0 个已报告漏洞；不等同于完整安全审计 |
| 差异/秘密模式检查 | `git diff --check`；仅扫描本次变更的源码中常见密钥格式 | 通过、无命中；没有读取环境/凭据文件 |

重复测试计数不能相加当作独立功能总数。三浏览器完整回归后，对最终导航、异步票据、正文对比度与移动端流程又做了上述聚焦复查、TypeScript、361 项单元测试和生产构建。

真实组合 13 组中：10 组含真实 Pyodide（既有 9 组加完整 CS 课程），另有真实 Physics 模型课程、进度 schema 恢复、模拟 CSP 缺失各 1 组。故意模拟的 CSP 缺失和比较服务中断不属于真实服务故障或集成失败。正常比较请求走真实 FastAPI；故障注入项明确 Mock。

Pytest 跳过项包括未获批的真实 Judge/运行时/运维场景。E2E 28 项跳过包含 Firefox/WebKit 的 Pyodide 隔离路径及既有真实服务 Judge 场景；没有报告为通过。

## 失败及修订记录

1. 首轮外部 Pytest：745 通过、3 失败、27 跳过、1 deselected。原因是验证器把 `PYTHON_DOTENV_DISABLED=1` 用于需要加载合成测试配置的两项测试，同时显式 CORS 测试环境漏了 localhost。外部副本不含真实环境文件，因此仅对测试进程去除此限制并恢复默认 CORS，重跑 748 通过；业务后端无改动。提供浏览器测试的真实服务仍禁用 dotenv，并显式只允许本地测试来源。
2. 新单元测试最初使用了不被 Testing Library 类型接受的 `exact` Role 查询参数，已删除；最终 TypeScript 与测试通过。
3. 首轮移动截图发现新白色面板继承浅色正文，对比度不足；已限定正文/标签为深色。修订后查看了 Chromium 两条课程及 Firefox/WebKit 移动截图。未完成全站屏幕阅读器审计。

## 实际本地 API 与物理证据

无真实凭据的临时后端仅监听 `127.0.0.1:8001`。`GET /api/health` 为 200；`GET /api/v2/cs/capabilities` 为 200，`executionEnabled=false`、readiness `disabled`、`configured=false`、`isolationAttested=false`、`ready=false`。

真实组合日志：Python 3.13.2；其中一次父页面含加载的墙钟时间 684 ms，仅单次观测，不是性能基准。既有测试覆盖成功/错误输出、语法/运行错误、输出上限、超时、Stop、卸载清理、CSP 网络限制、公开树遍历和堆样例。没有证明浏览器具备硬 RAM 限制或生产级隔离。

Physics 课程使用现有 `uniform-electric-field` 模型，q=−2×10⁻⁹ C、m=10⁻⁶ kg，Ey=200/400 N/C 时 ay=−0.4/−0.8 m/s²。录入活动要求当前参数匹配且模拟已前进。模型数值精度依据既有单元/科学验证，UI 课程通过本身不证明学生理解物理。

## 文件保留与操作边界

修改前建立 412 个非依赖、非秘密文件的 SHA-256 基线；最终仅以下 5 个既有文件改变：CSWorkspace、PracticePanel、Platform、en/common.json、zh-CN/common.json。新增 learning 目录 4 个文件、journey.spec.ts 和本里程碑 4 份文档，共 14 个本次变更文件。原有未提交 Physics Lorentz 更改、Judge/后端、IaC、模拟模型、AI、runtime Worker/CSP、依赖清单及锁文件均未改动。

HEAD 保持 `f63a0e647a8d74239a5264b2e47b5f7d8cad2a78`，分支仍为 `feat/release-hardening-scientific-qa`。没有 commit、push、merge、reset、clean、stash 或部署；没有为本次交付创建 PR。

临时验证日志 `/tmp/m25-{vitest,backend,e2e-full,real-browser,final-other,build}.log`、截图 `/tmp/vibelearning-m25-*.png` 仅为本机临时证据，系统清理后需用上列命令重现。测试结束停止本次自建服务，不影响用户既有服务。

## 剩余限制与进入真实试用前的条件

- 正式 Judge 仍无经验证运行时，不能提交或给可信正式 Verdict。
- 浏览器练习仍无生产级隔离与硬 RAM 限制，当前仅 Chromium 完整验收。
- 只有两条固定课程，无账号/云同步/多标签页冲突协调/长期学习评估。
- localStorage 完成标记可修改，不作为成绩或掌握证明。公开样例匹配不证明算法策略与复杂度。
- 未调用真实 Gemini，保留旧 AI 的 Mock/离线回归证据；不声称此次验证了在线模型可用性。
- 大 bundle 警告保留，真实低端设备与辅助技术仍需体验评估。
- 没有新增货币费用来源、依赖或付费服务使用；未进行云账单核验（本次没有登录或操作云账号）。

下一步仅建议进行教学内容审阅、辅助技术检查和本地邀请制可用性试用。本次到 M2.5 停止，不自动开始 M2.6/M3 或基础设施工作。
