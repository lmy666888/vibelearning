# M4.0 本地 MVP 验收（部分完成）

更新时间：2026-11-02 America/New_York。按最新 M4.0 Implementation 附件，以导数课为主验收。真实播放未确认，所以不声称 M4.0 完整完成。

## A. 已实现

共享知识索引、独立有界证据、五条窄诊断规则、六条有出处资源、离线可解释排序、懒加载中英面板、点击加载官方视频/原站回退。没有新增依赖、联网 AI、搜索服务或后端 endpoint。真实答错由 check() 记录，不是预造历史，不使用 Math 活动完成证据代替错题。单次错误只有可能性，后续正确显示已纠正的早期信号。

## B. 本地启动

现有依赖已安装；不需要安装或提供任何密钥：

```bash
cd /Users/mingyi/Projects/vibelearning-ai
python3 scripts/start_local_mvp.py --check
python3 scripts/start_local_mvp.py --backend-port 8001 --frontend-port 5175
```

若端口占用，换两个空闲端口，不终止其他服务。此现有脚本关闭 dotenv、live AI 和官方执行；没有修改它。打开 `http://127.0.0.1:5175/?demo=local&lab=math&topic=math-derivatives`。演示用空白浏览器 profile，避免更改用户已有学习进度；不要清空整个 localStorage。

## C. 主验收：导数课真实错题

1. 进入 Guided lesson（引导课程），3. Predict，选择正确的 2 并 Check answer。继续 Activity。
2. Use lesson setup，修改 Secant interval h 为 0.5，Record observation，继续 Practice。
3. Load practice baseline，h 改为 0.01；屏幕割线斜率 2.01，解析导数 2。
4. 理解题选错误项 Exactly 2 for this finite h，Check answer。它不会自动算作已完成，原门槛保留。
5. 打开学习分析与视频，显式点击 Analyze My Learning。应显示有限割线和极限导数的可能混淆、实际 comprehension 证据、纠正目标。
6. 推荐 3Blue1Brown The paradox of the derivative。展开不会加载 iframe；点击 Load official YouTube player 才请求 YouTube。
7. 若播放器能播放，使用官方按钮；当前环境未确认实际媒体推进。原站 fallback 始终可用，不能把 mock 页面当成视频。
8. Return to learning 卸载视频，h=.01、错误选择和进度仍在。可重新选择正确答案 2.01; the analytical derivative is 2，重新分析显示 early/corrected。

次级验收：Physics 负电荷题选择沿场 +.4，显示 q 符号误解；CS 反链表题选择保存 prev，显示后继保存误解。E2E 比较暂停 Physics 时间、CS 原编辑器草稿、Math 参数及原 progress 原文，返回均不重置。中文移动端以函数变换双语资源验证语言优先/键盘/不横向溢出；不能宣称所有主题都有中文视频。

## D. 当前检查记录

最终结果见本节末的 Verification Log。历史 M3 数量仅作为对照，不作当前通过依据。当前 Vitest 比原 493 增加 68，561 项通过。没有删除/弱化既有断言。

在线检查单独 opt-in：

```bash
cd /Users/mingyi/Projects/vibelearning-ai/frontend
M40_REAL_VIDEO=1 LOCAL_MVP_BACKEND_URL=http://127.0.0.1:8001 npx playwright test e2e/intelligence-online.spec.ts --project=chromium --headed --output=/tmp/m40-online-headed
```

该测试目前用另一条已核验函数变换视频，独立于导数课主流程，要求真实 currentTime 持续推进且不是广告。它未通过：第一次鼠标 Play 定位在视口外超时；键盘激活后 currentTime 约 .021 秒；滚动/聚焦并 headed 后仍未推进。真实标题、官方控件和视频时长出现，不能据此称播放成功。没有绕过平台限制、登录、广告或修改 CSP。失败根因未证实，网络、媒体能力和供应商策略仍需实际环境复核。

|证据层次|结果|
|---|---|
|目录相关性和来源元数据|六条静态出处核验；教学人工审核 pending|
|合法视频 URL|单元测试和浏览器断言通过|
|iframe 渲染与按需卸载|三浏览器 mock provider 测试；不等于播放|
|真实官方播放器加载|ka-shifts 已观察到标题/控件|
|真实视频持续播放|未确认，在线验收失败，保留阻塞|

## E. 安全、存储与授权

只在明确点击后加载固定官方域名；不传学习证据，不收集代码、姓名或对话。用户网络/IP/浏览器信息仍可能被平台接收。没有隐私法规认证。资源人类教学审核未完成；Bilibili 原页直接请求 412、中文音轨未观察。

本地 evidence v1 与原 progress v2 隔离；未知版本保留并禁用，明确重置只作用该 key。存储不可用显示错误并限本页内存。多标签协调和防作弊不在范围。生产 nginx frame CSP 会阻挡嵌入，未来任何放宽必须先审批；本次未改变，不是自动部署就绪。

Judge readiness 实际 GET 仍为 executionEnabled=false/configured=false/isolationAttested=false/ready=false。Python iframe/Worker、资源治理和 result_unverified 边界未改。

## F. 性能

Panel lazy chunk 15.22 kB / gzip 4.82 kB，主包 768.95 kB / gzip 248.99 kB；构建有 >500 kB 提示。初始页面和展开阶段无第三方视频请求由浏览器断言验证；无持续轮询。模拟循环未改，Physics 在回归中能运行/暂停；没有 FPS、低端手机耗电或真实播放期间持续负载 benchmark。

## G. 文件清单（相对于本次任务开始，不是整个脏工作区）

修改原有四个文件：

- frontend/src/learning/Journey.tsx
- frontend/src/math/components/MathLab.tsx
- frontend/src/cs/practice/PracticePanel.tsx
- frontend/src/i18n/index.ts

新增：frontend/src/intelligence/ 的 Access.tsx、Panel.tsx、VideoArea.tsx、knowledge.ts、evidence.ts、diagnosis.ts、resources.ts、intelligence.css、intelligence.test.ts、integration.test.tsx；两个 locales/en、zh-CN/intelligence.json；两个 e2e/intelligence.spec.ts、intelligence-online.spec.ts；五份 M40_*.md 及 dated development log，共 20 个新文件。开发日志另有 2026-11-02 补充记录本次要求和验证日期（见日志文件内）。构建输出为忽略的生成文件，不计业务修改。

## H. 限制和后续（不执行）

真实视频播放必须在可观察的真实用户浏览器复核；不需要仅因当前失败就申请扩大权限。若最终发现必须修改安全策略，先提供最小策略变更和影响再审批。当前无此变更申请。

目录小、链接会失效、人类教学审核待做、中文覆盖不足；函数题只能支持位移符号假设，不能直接证明完整水平/垂直概念混淆；没有视频观看完成/掌握度追踪、账户/同步、生产分析、多步骤自适应路径或联网 AI。未来搜索 provider 只有接口。未开始 M4.1/M4.2、Fourier/线性代数/3D。

## I. 保留检查

以本次开始 442 个安全源文件哈希为基线，预计仅上述四文件变化，其余保留；最终实测记录见下。旧工作区本来已有大量 M1–M3 未提交修改，git status 不是 M4 修改清单。未读取/修改 .env/凭据；只检查文件名的 ignore/tracking 状态。未执行任何 Git 写历史或远程操作、安装、云资源、部署或主机安全改动。

## J. Verification Log

2026-11-02 更新附件后的实际执行（输出隔离到 /tmp；没有安装依赖）：

|命令/检查|实际结果|证据|
|---|---|---|
|frontend: npm run typecheck|退出 0|/tmp/m40-typecheck.log|
|frontend: npm test -- --reporter=dot|35 files，561 passed，0 failed|/tmp/m40-vitest.log|
|frontend: npm run build|退出 0；大 chunk 提示保留|/tmp/m40-build.log|
|LOCAL_MVP_BACKEND_URL=http://127.0.0.1:8001 npx playwright test --output=/tmp/m40-regression-final|281 passed，31 skipped，0 failed；Chromium/Firefox/WebKit|/tmp/m40-regression-final.log|
|M24_REAL_COMPARISON=1 同 backend URL，npx playwright test e2e/practice.spec.ts e2e/journey.spec.ts --project=chromium --output=/tmp/m40-real-python-final|13 passed，0 failed；真实本地 Pyodide + FastAPI 公共比较，部分故障/安全场景有明确 mock|/tmp/m40-real-python-final.log|
|真实在线官方视频 opt-in|3 次尝试均未确认播放；不能并入通过数|/tmp/m40-online.log、/tmp/m40-online-keyboard.log、/tmp/m40-online-headed.log|
|backend: .venv/bin/python -B -m pytest -p no:cacheprovider -q -k 'not test_backend_env_is_ignored_and_not_tracked' --junitxml=外部目录|748 passed，27 skipped，1 deselected，0 failed|/tmp/m40-backend-final.log|
|python -B scripts/validate_science.py --output=外部/science.json|6 实验、704 samples，status passed|外部 verification science.json|
|python -B scripts/evaluate_ai.py --junit=外部/pytest.xml --output=外部/ai-offline.json|336 离线候选路由，48/48 mock contract，252 unauthorized attempts/0 execution；312 semantic deferred|外部 ai-offline.json，非真实 Gemini 准确率|
|GET /api/v2/cs/capabilities|executionEnabled=false，ready=false，无真实 Judge|实际隔离服务响应|
|git check-ignore backend/.env；git ls-files --error-unmatch backend/.env|ignored；未跟踪（exit 1）；没有读取内容|实际只读元数据检查|
|源文件 SHA256 对比|442 原文件中 438 不变，4 个预期最小接入变化，无原文件缺失|外部 final-preservation.json|
|本次 24 个安全源/文档的常见 key/token/private-key 模式检查|未命中；不是完整 secret scanner，也未读取真实凭据|外部 final-preservation.json|
|git diff --check（四个本次接入文件）|退出 0|静态检查|
|Git HEAD|f63a0e647a8d74239a5264b2e47b5f7d8cad2a78，未创建提交|git rev-parse HEAD|

后端验证在项目外的安全源码副本中执行，排除 .env 和凭据；保留原 .venv 解释器，-B 和禁缓存，不加载项目真实密钥。Git 元数据测试因副本没有 .git 而明确排除，原仓库单独执行 ignore/tracking 替代检查。跳过原因包括真实 private Judge 缺失、浏览器练习目前仅 Chromium、在线测试需 opt-in；不是将未执行项计为通过。

完整浏览器运行包含原有 12-zone 工作区 120 帧测量：Chromium mean 16.59/p95 16.8 ms，Firefox mean 8.27/p95 9.4 ms，WebKit mean 16.63/p95 27 ms（该环境各自 DPR/时钟不同，不作浏览器横向性能排名）。它不验证真实视频播放时的持续性能。

补充截图：/tmp/m40-derivatives-analysis.png（真实主流程 UI，外部播放器在自动化中 mock）；/tmp/m40-analysis-mobile-chromium.png。截图不作为视频成功证据。

初次新增 18 项目标 E2E 为 15 passed/3 failed（链接 strict locator），修复后完整回归全通过；原在线失败仍保留，不掩盖。另在完整回归后增强导数课精确假设标题断言并重跑三浏览器，结果追加于下。


补充验证：精确假设标题断言 + 导数课完整流程三浏览器重跑 **3 passed，0 failed**（/tmp/m40-primary-final.log），没有产品代码变更。
