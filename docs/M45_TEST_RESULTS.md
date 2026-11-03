# M4.5 Test Results

2026-11-03，America/New_York。以下为本次执行，不借用历史结果；未执行和跳过不计通过。完整E2E与最终受影响旅程分轮记录在末尾。

## M4.4基线（代码改动前）

- branch `feat/release-hardening-scientific-qa`，原HEAD e6d6f354d413245204d1274a8185e754d80c1ff1。
- TypeScript passed；Vitest **868 passed /56 files**；build passed（原>500kB warning）。
- Playwright **389 passed /31 skipped /0 failed**，420 total，Chromium/Firefox/WebKit，5.3m。
- Pytest安全副本 **903 passed /27 skipped /1 deselected /0 failed**；原Git环境元数据另 **1 passed**；安全专项 **179 passed**（903子集）。
- science **6 experiments /704 samples passed**，固定seed20261015。
- 明确54文件allowlist创建基线 `7a676f7b2ca4c02e44f5d5dc884c5d10f6bae21d`；14历史截图不纳入。

## M4.5当前验证

- TypeScript passed；Vitest **891 passed /57 files /0 failed/skipped**（+23）；build passed，保留原chunk warning，未调高阈值。
- Pytest **903 passed /27 skipped /1 deselected**，3.96s；原环境元数据另1 passed；专项179 passed，1.67s（不重复加总）。
- science最终JSON与基线相同，原算法/seed/tolerance不变。
- 全量三浏览器、最终视频opt-in结果见后续追加。

27 backend skips为21真实Judge、3隔离运维、3专用Redis；1 deselected仅是副本无原Git元数据，已在原仓库禁dotenv单独通过。31既有default浏览器skip为真实Judge、非Chromium practice、默认视频opt-in；不按通过。

## 命令与隔离

frontend cwd `/Users/mingyi/Projects/vibelearning-ai/frontend`，原安装，无npx下载：

```sh
npm run typecheck
npm test -- --silent=false
npm run build
M42B1A_BACKEND=1 M42B1A_SAFE_BACKEND=/tmp/m45-safe/backend M42B1A_PYTHON=/Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18051 ./node_modules/.bin/playwright test --output=/tmp/m45-final-e2e
```

baseline命令相同，输出m45-base-e2e；新增专项 `playwright test e2e/public-demo.spec.ts --project=chromium --output=/tmp/m45-target[2]`。早期一次在root运行npm typecheck无package未执行；随后始终frontend或npm --prefix frontend。

安全副本 `/tmp/m45-safe`只复制backend/app/tests、pyproject、docs、scripts、shared、deploy，排除.env/.env.*、Git、cache、venv、依赖，清空继承环境：

```sh
# cwd /tmp/m45-safe/backend
 env -i PATH="$PATH" /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B -m pytest -p no:cacheprovider -q -k 'not test_backend_env_is_ignored_and_not_tracked' --junitxml=/tmp/m45-final-pytest.xml
 env -i PATH="$PATH" /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B -m pytest -p no:cacheprovider -q tests/test_assistant_gateway.py tests/test_mock_gateway.py tests/test_gemini_prep.py tests/test_cs_readiness.py --junitxml=/tmp/m45-final-security.xml
# cwd 原backend；仅Git忽略/追踪元数据
 env -i PATH="$PATH" PYTHON_DOTENV_DISABLED=1 AI_ENABLED=false /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B -m pytest -p no:cacheprovider -q tests/test_environment.py::test_backend_env_is_ignored_and_not_tracked --junitxml=/tmp/m45-final-env.xml
# cwd /tmp/m45-safe
 env -i PATH="$PATH" /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B scripts/validate_science.py --output=/tmp/m45-final-science.json
```

自有Mock仅loopback18051，用safe backend运行 `env -i PATH="$PATH" FRONTEND_ORIGINS='http://127.0.0.1:5174,http://localhost:5174' <既有python> -B -m app.mock_dev --port 18051`。production preview为自有127.0.0.1:18052，Playwright自管5174。测试产物/tmp；不读取实际LLM配置，未重启用户服务。

## 新增验收覆盖

- 7宽度×2语言×3浏览器矩阵：landing→导数→参数/正确读数→键盘图像→助教开关→刷新与无横向溢出。
- 第一次全正确普通课程，不造错误，资源pending/原安全fallback入口/human-only空列表、返回原课程/完成/刷新/本地反馈与无第三方统计。
- Back/Forward、中文、显式legacy；开发者明确localDebug看安全载荷，私密问题/代码sentinel、冻结debug队列故障不影响本地解释。
- unit隐私闭合schema、敏感字段、scope、UTM、provider失败、noop、去重/频率/预算、active idle/visibility/reload/clock、local feedback/存储失败。
- 既有三Lab、真实错误→原RA、Mock HTTP安全、CS运行隔离、旧评分/科学测试完整保留。科学原引擎/题目所有者未改。

## 性能实际测量

production preview，冷浏览器context、networkidle，资源PerformanceEntries真实transfer（含响应开销）和decoded分列；本机单样本，无网络/CPU降速，不是用户p95/SLA。

|直达Lab|JS请求数 baseline→M45|decoded bytes|transfer bytes|
|---|---:|---:|---:|
|Math|8→13|909758→889098|298101→299088|
|Physics|6→12|957375→936014|312245→313730|
|CS|6→11|954897→932642|308936→309009|

新入口和Legacy懒加载使构建公共chunk重分组；请求数增加，小幅transfer增加，不能声称整体加载加速。直达各Lab仍只请求所选workspace，无其他两Lab和Monaco；landing没有三个workspace。初始包仍包含大i18n/React与原共同依赖，Monaco独立大chunk债务保留。

390px下原深链接controlsReady 834→820ms；三次h更新到读数baseline[14,6,6]ms、M45[13,6,5]ms；本地tutor点击到回答55→56ms。含Playwright操作和rAF/调度，不足以宣称性能提升。landing冷加载/Start→图像/GC heap最终样本随后追加。

原Profiler 5次无关journey→0额外commit；5次CS evidence→6。新useShallow只按当前lesson/rule筛选原对象引用，复测同样5次CS→0commit，当前课程新增与清除仍触发render；原过期/pruning/eviction/source校验不缓存。该结果仅jsdom Profiler，无设备帧率改善宣称。

## 过程失败与未执行

- 第一轮新增Chromium16通过/1失败，430px加载悬挂；当时并行build/prebuild。第二轮15通过/2超时，trace中一次浏览器waitForSelector约1920ms返回，Node侧到300821ms才续行，两个同批测试约5分钟。确认有长停顿，无法证明具体宿主原因；不调高超时、不删断言、不把这些运行称成功。
- 初稿TypeScript发现generic冻结断言、大小写文件命名冲突、误引用feedback.loopCompleted，均按真实类型修正；一次cwd错误未改任何文件。没有修改既有评分/API以过测试。
- 真实Gemini、真实Judge/隔离/Redis、CI、部署、真机iPhone/Android、VoiceOver/TalkBack、真实大陆网络、人工教学批准 Not Executed；未安装依赖补齐。
- 模式扫描不是完整秘密/全历史证明，单次memory不是无泄漏保证；跳过如上。

## 全量首轮回归发现（不是最终通过）

`/tmp/m45-final-e2e.log`：435 passed /5 failed /31 skipped，471 total，6.7m。所有新增51项通过；5项失败来自两个原Retina测试的次级Page仍用裸根地址（`p.goto('/')`和完整127.0.0.1根URL），现在拿到首页而非canvas。仅把这两个地址改显式Physics深链接，DPR/resize/overflow断言全保留。随后重跑完整suite；不将435+修复次数重复加总为成功。

隐私browser验收还加强为先在正常debug provider验证私密sentinel只映射为unsupported类别、不包含原文，再冻结debug队列注入provider throw并验证正常概念解释仍可用。测试强度增加，不放宽要求。

## 最终本机生产preview样本

390px首页可操作56ms，Start点击至原数学图像817ms。首页7个JS请求，decoded合计774306 bytes，transfer合计255916 bytes；没有Math/Physics/CS workspace或Monaco，仅原公共依赖。

Chromium CDP强制GC，36次首页↔数学往返：used heap起点4513336 bytes；每12次为[5313844, 5422744, 5524936]；最终5524936。观察到增长，不能宣称无泄漏；包含延迟初始化/浏览器历史等可能因素，未完成retainer归因，不为追指标删除状态或加cache。该有限样本未出现崩溃；长期内存和真实设备仍需后续profiling。原断点heap单次baseline4,887,144→M45 4,970,776 bytes，亦非稳态保证。

## 完整第二轮结果与末次统计保护

`/tmp/m45-final2-e2e.log`：**440 passed /31 skipped /0 failed**，471 total，6.3m；新增51项全部通过。相比本次baseline +51 pass，skip不变。原科学/评分/Mock/CS既有回归均保留。

其后仅补一条普通完成事件保护：原journey.update后确认原state.completed为true才计完成，避免被原blocked门槛拒绝的点击误报。没有改原update/评分；补后typecheck、891全量unit和production build重新通过，另重跑public-demo/journey/learning-loop/consolidation三浏览器受影响旅程。完整第二轮与末次专项分开记录，不冒充同一次运行；性能Lab/读数样本已按末次build重测。

## 最终专项、真实视频和停止状态

- 最后guard后的三浏览器专项：**91 passed /2 skipped /0 failed**，93 total，1.5m。2 skip仍是非Chromium的原CS真实browser-Python课程，不计通过；是完整suite的子集，不再加总到440。
- 真实官方视频opt-in：**1 passed /0 failed/skipped**，10.1s。原ka-shifts，mocked=false，媒体0.01089→5.978823s，decoded frames5→185，iframe导航1次、原收起卸载断言通过，媒体HTTP200；第三方console errors=2不阻断本次。没有生成观看/理解/掌握证据，没有升级人工审核，不代表导数视频或中国大陆可播放。
- 视频实际命令（frontend cwd）：`M40_REAL_VIDEO=1 LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18051 ./node_modules/.bin/playwright test e2e/intelligence-online.spec.ts --project=chromium --headed --output=/tmp/m45-video`；原case trace关闭，无tokenized URL报告。
- 最后专项命令：完整E2E命令后添加 `e2e/public-demo.spec.ts e2e/journey.spec.ts e2e/learning-loop.spec.ts e2e/consolidation.spec.ts --output=/tmp/m45-journey-final`。
- 最终日志：`/tmp/m45-{type,vitest,build}.log`、`/tmp/m45-final2-e2e.log`、`/tmp/m45-journey-final.log`、`/tmp/m45-video.log`、`/tmp/m45-final-{pytest,security,env}.log`、`/tmp/m45-final-science.json`；/tmp可能被系统清理，以上命令可复现。
- 最终source、doc allowlist48文件，10个旧E2E改动逐字比对仅URL；Git whitespace/常见secret模式检查通过，14原截图SHA不变，原protected代码/依赖/部署未变。自有loopback服务核对PID后停止，不操作用户服务。提交结果由交付和git log核验。
