# M4.2C.0 Test & Acceptance

2026-11-02。实现范围：本地共享教学闭环，不是实时生成AI。本报告不将旧里程碑测试计作当前通过。

## 覆盖与可用旅程

5个既有概念：Math3/3主题、Physics1/6实验、CS1/3算法。原registry、5条讲解、10道再评估题未增加或改分。6条资源来源元数据已核验，**0条完成人工教学审核**；准确限制见[覆盖矩阵](M42C0_CONCEPT_COVERAGE_MATRIX.md)。

- Math derivatives：改h→询问割线收敛→本地讲解/原引擎快照→原视频链接→返回h不变→原课程预测/活动→有先前真实理解错题时原再评估→真实答案反馈/下一步。
- Physics：负电荷本地快照→力方向讲解→原资源→返回模拟仍在→原预测题→原再评估；不把加速度推断为当前速度。
- CS：写唯一合成sentinel→算法步进→保存后继讲解→原资源→返回草稿及步骤保留→原预测/再评估；无source POST、无Judge执行。
- 无资源：使用真实“只显示人工教学审核”筛选后列表为空，不伪造概念/视频；讲解和原课程练习仍可用。
- 中文→英文：当前concept、闭环阶段保留，函数变换2条目录按可用语言重排；问题不持久化，无第三方排名请求。
- 后端不可用：新E2E阻断全部/api，原health GET失败但本地讲解/目录/原课程仍可用；原B1A F还实际停止每例自有backend并验证本地fallback。未停止用户后台服务。

部分支持：没有原错误来源的初次学习者无法start诊断再评估；按原契约提示，绝不造错误。资源教学人工审核pending、非当前Lab/概念未覆盖、真实视频可播受地域网络限制。链接导航测试不是实际视频完成证明，视频完成情况始终unknown。流程Completed不是永久掌握度；新概念迁移仍使用原课程明确导航。

## 实际测试与执行命令

环境：既有Node/Vitest/Playwright、既有backend .venv Python3.13；未安装依赖。安全副本/tmp/m42c0-safe排除dotenv/虚拟环境/第三方依赖，后端以env-i运行。

|检查|本次结果|备注|
|---|---|---|
|TypeScript|通过|/tmp/m42c0-typecheck.log|
|Vitest|763 passed，47 files，0 failed|新增15项：概念/排序/状态/视频未知/真实课程接线/无额外证据/双语/失效完成态|
|Production build|通过|既有Monaco >500kB警告保留|
|完整三浏览器回归（第一轮）|368 passed /31 skipped /0 failed，共399|包含18项新增旅程与18项原Mock Gateway|
|最终稳定源码三浏览器回归|368 passed /31 skipped /0 failed，共399（5.0m）|/tmp/m42c0-regression-final.log；新增旅程18项通过|
|后端Pytest|903 passed /27 skipped /1 deselected /0 failed|包括M4.2B.0、B1A、Prep47 tripwire；后端逐字节保留|
|Git dotenv元数据测试|另1 passed|只Git路径元数据，未读env|
|最终显式参数旅程复核|18 passed /0 failed（三浏览器）|在全量后补充测试步骤：Physics电荷+2→−2，并核对返回仍−2；业务源码未再修改|
|科学验证|6 experiments、704 samples passed|原独立参考/数值精度，不是LLM测评|
|真实官方视频opt-in|1 passed /0 failed（9.8s）|只原ka-shifts实际播放，非搜索|
|Gemini / 动态搜索 / 真实Judge|Not Executed|未授权，安全门保持|

27个后端skip：21真实Judge、3隔离运行运维、3专用Redis；排除1项Git元数据测试已在原仓库单独运行。31个E2E skip：原真实Judge、非Chromium练习及默认video opt-in限制，未算通过。新主旅程对YouTube原链接route.fulfill只验证URL/新标签/返回，不把mock导航算真实播放。

前端cwd `/Users/mingyi/Projects/vibelearning-ai/frontend`：

```sh
npm run typecheck
npm test
npm run build
M42B1A_BACKEND=1 M42B1A_SAFE_BACKEND=/tmp/m42c0-safe/backend M42B1A_PYTHON=/Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18046 ./node_modules/.bin/playwright test --output=/tmp/m42c0-regression-final
M40_REAL_VIDEO=1 LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18046 ./node_modules/.bin/playwright test e2e/intelligence-online.spec.ts --project=chromium --headed --output=/tmp/m42c0-real-video
```

安全副本backend cwd：

```sh
env -i PATH="$PATH" /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B -m pytest -p no:cacheprovider -q -k 'not test_backend_env_is_ignored_and_not_tracked' --junitxml=/tmp/m42c0-pytest.xml
```

原backend仅Git测试，禁dotenv：

```sh
env -i PATH="$PATH" PYTHON_DOTENV_DISABLED=1 AI_ENABLED=false /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B -m pytest -p no:cacheprovider -q tests/test_environment.py::test_backend_env_is_ignored_and_not_tracked --junitxml=/tmp/m42c0-env-metadata.xml
```

安全副本root：

```sh
env -i PATH="$PATH" /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B scripts/validate_science.py --output=/tmp/m42c0-science.json
```

E2E自有服务：`env -i PATH="$PATH" FRONTEND_ORIGINS='http://127.0.0.1:5174,http://localhost:5174' <existing-python> -B -m app.mock_dev --port 18046`。日志均/tmp/m42c0-*.log。测试源码副本无真实.env；环境加载测试仅使用各测试自己生成的合成dotenv。本轮不通过npx下载工具。

专项复核实际命令（同上述环境变量）：`./node_modules/.bin/playwright test e2e/learning-loop.spec.ts --output=/tmp/m42c0-final-journeys`。复核18通过是重复专项，不额外计入完整回归368的独立案例总数。

## 过程发现和修正

- 嵌套lazy使旧测试在answer出现时尚不能操作再评估；改为随原懒加载Assistant一起加载Loop，保留旧测试断言，保持主index之外的模块边界；Assistant随Lab挂载时会加载，并非等点击后才下载，仍有进一步延迟加载空间。
- 实施工具几次相对路径与cwd不匹配，命令失败；两份仅本轮新建文件移回项目，未覆盖用户文件，之后固定绝对项目路径。
- 新UI测试初稿使用了错误的按钮名；改成原既有i18n名称。CS编辑器视图不显示步骤，测试先捕获、返回reference视图核对再检查草稿，不修改业务以迎合定位。
- 后端不可用测试错误假定整个App零GET；实际原App发health GET。最终检查只允许既有health/capability GET且全部失败，无POST/问题/草稿传输；未削弱旧测试。
- 初次三浏览器全量368通过后补全“资源阶段直接去练习/再评估”和“完成后重看资源”转移边界，新增1项unit，最终再次完整回归。没有改原评分、题目或安全断言。

## 性能、UI及网络

与同机本任务前既有build日志对比：Assistant原19889→28439 bytes（+8550 bytes；构建显示约28.43kB，gzip8.79→11.70kB，约+2.91kB）；主index349.03kB/gzip104.31kB保持相同显示量级，hash随依赖图改变；共享jsx435.75kB不变。构建列出的总JS约+9.00kB/gzip+3.06kB；主CSS17.42→18.81kB/gzip4.90→5.22。均为build打印四舍五入值，不把全产物当首屏下载量。无新依赖/全局store/polling/后台AI。没有宣称低端设备性能、内存或p95改善。

已查看默认Playwright桌面视口的助手与390×844中文截图：文字可读、内部滚动、入口可收起；移动测试无横向溢出。截图/tmp/m42c0-loop-desktop.png和/tmp/m42c0-loop-mobile-zh.png，仅合成测试上下文。原几何/画布/本地练习回归完整保留。

当前实际GET自有服务 `/api/assistant/capabilities`：externalEnabled=false、productionIdentityReady=false、request/daily/monthly/concurrency全部0。`/api/v2/cs/capabilities`：executionEnabled=false、status=disabled、readiness.ready=false。不是仅根据配置推断。无密钥读取/模型请求/搜索/部署。网络观察限测试上下文，未抓全主机包。

真实视频本次观测：连续媒体时间+5.019826秒，解码frames 16→159，iframe navigation=1，mocked=false；收起卸载通过。第三方console error计数2，未阻断本次播放，不推断其他资源/地区可用。静态目录审核字段未因测试自动升级。

## 精确变更与保全

对本轮开始的511个安全源/配置/测试/文档文件SHA256建基线（/tmp/m42c0-baseline.json）；仅4个预期文件变化，其余507个不变；新增14文件、无删除。所有backend/shared、package/lockfile、CSP/vite配置和原测试保持SHA。基线不含真实.env、依赖、build/cache。生成dist/practice资产同步及测试缓存不是业务源码修改。HEAD保持f63a0e647a8d74239a5264b2e47b5f7d8cad2a78；没有任何Git历史或远程写操作。

修改：
- `frontend/src/assistant/Assistant.tsx`
- `frontend/src/intelligence/ReassessmentArea.tsx`
- `frontend/src/intelligence/VideoArea.tsx`
- `frontend/src/learning/Journey.tsx`

新增：
- `docs/M42C0_CONCEPT_COVERAGE_MATRIX.md`
- `docs/M42C0_LEARNING_LOOP_ARCHITECTURE.md`
- `docs/M42C0_PRACTICE_AND_REASSESSMENT.md`
- `docs/M42C0_RESOURCE_RECOMMENDATION.md`
- `docs/M42C0_SECURITY_REVIEW.md`
- `docs/M42C0_TEST_AND_ACCEPTANCE.md`
- `docs/M42C0_VIDEO_NAVIGATION.md`
- `docs/development/2026-11-02-m42c0-learning-loop.md`
- `frontend/e2e/learning-loop.spec.ts`
- `frontend/src/learningLoop/LearningLoop.test.tsx`
- `frontend/src/learningLoop/LearningLoop.tsx`
- `frontend/src/learningLoop/coordinator.test.ts`
- `frontend/src/learningLoop/coordinator.ts`
- `frontend/src/learningLoop/ports.ts`

## Evidence index

- assistant/Assistant.tsx：本地请求、语言重算、最小化/关闭生命周期、概念入口。
- learningLoop/coordinator.ts：transition、resolveConcept、rankResources；ports.ts本地UI事件。
- learningLoop/LearningLoop.tsx：共享渐进UI；原evidence/reassessment/learningFeedback订阅；不写结果。
- learning/Journey.tsx：同lesson导航事件，只打开原预测活动；原check/record评分保留。
- intelligence/VideoArea.tsx：仅显式load/原链接时通知，安全属性不改。
- intelligence/ReassessmentArea.tsx：可选onSessionChange通知；原select/submit/finish仍原引擎。
- 新coordinator/LearningLoop测试、e2e/learning-loop.spec.ts，以及原M4.1/M4.2A/B0/B1A/Prep测试。

## 残余风险 / 下一阶段建议

资源教学人工审核0/6是最直接内容缺口；其余Physics5实验、CS2算法无闭环映射。新用户没有原错误时无法诊断再评估，建议下一里程碑先审议现有资源人工审核与首次学习评估入口，不自动扩题/改判据。localStorage不是服务端可信成绩，跨设备/账号/多标签冲突仍沿用现有限制。真实模型、真实Judge、公开部署和动态发现继续待独立审批。本轮到验收停止。

M4.2C.0 completed. Unified local learning loop implemented within reviewed coverage. Gemini and dynamic resource discovery remain disabled. Awaiting approval for the next milestone.
