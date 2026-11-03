# M4.4 Test Results and Verification Log

2026-11-02—2026-11-03，America/New_York。当前分支 feat/release-hardening-scientific-qa，任务开始/结束HEAD均为 e6d6f354d413245204d1274a8185e754d80c1ff1。结果是本轮实际执行，不引用上次数字充当本轮结果。

## 基线与最终结果

|检查|本轮修改前基线|本轮最终|范围/限制|
|---|---|---|---|
|TypeScript|passed / exit0|passed / exit0|最终含新增所有test文件；没有改tsconfig|
|Vitest|800 passed /49 files /0 failed /0 skipped|868 passed /56 files /0 failed /0 skipped|新增68，原断言保留；仅一处旧Mock模块路径因分层更新|
|Production build|passed /exit0|passed /exit0|均有>500kB chunk warning；本轮公共chunk重分组见下|
|Chromium/Firefox/WebKit 全量|374 passed /31 skipped /0 failed，共405，5.1min|389 passed /31 skipped /0 failed，共420，5.3min|新增5案例×3浏览器=15；无grep排除|
|Pytest 安全副本|903 passed /27 skipped /1 deselected /0 failed|903 passed /27 skipped /1 deselected /0 failed|后端与原安全配置全未改；副本无真实.env|
|原Git环境元数据测试|另1 passed /0 failed|另1 passed /0 failed|被副本deselect的同一项，在原仓库禁dotenv执行|
|Mock/Gemini-disabled/Judge readiness专项|179 passed /0 failed/skip|179 passed /0 failed/skip|903中的子集；不是独立增加179项总测试|
|科学验证|6实验/704样本 passed|6实验/704样本 passed|两份JSON完全相同，原seed/容差/算法未改|
|新增Chrome consolidation专项|未执行（尚无新测试）|5 passed /0 failed，7.7s|是最终389的子集，不加总|
|原官方视频opt-in|未单独执行，默认三浏览器中skip|1 passed /0 failed /0 skipped，10.4s|与default E2E分开；非模型API|
|数学native golden|未有新fixture|6 cases passed，包含于868|没有执行Swift或创建App|
|schema本地结构/$ref与TS语义|原测试通过|原测试+新resource/session通过|未安装独立JSON Schema工具；venv/system无jsonschema|
|新文件链接/模式/hash/diff检查|初始状态已记录|最终通过；具体保全见acceptance|不称历史全仓库secret认证|
|真实Gemini/真实Judge/Redis服务/iOS/CI部署|Not Executed|Not Executed|禁止/缺批准环境；不计成功|

27 backend skip为21真实Judge、3隔离运维、3专用Redis；31 default browser skip为原真实Judge、非Chromium practice、默认视频opt-in。真实Judge和生产身份/多进程预算、跨语言Swift runtime验证仍未验证，不能因Mock通过而升级。

## 实际执行命令

项目根 `/Users/mingyi/Projects/vibelearning-ai`，frontend cwd 为其 frontend。均用既有依赖，不用npx下载。

```sh
npm run typecheck
npm test
npm test -- --silent=false
npm run build
npm test -- src/platform src/assistant src/learningLoop
npm test -- src/platform src/assistant src/intelligence src/learningLoop
npm test -- src/platform/domain/session.test.ts
npm test -- src/intelligence/coverage.test.ts src/learningLoop/rendering.test.tsx --silent=false
npm test -- src/math/core/portability.test.ts
```

最终全量unit日志 `/tmp/m44-vitest-final.log`，typecheck `/tmp/m44-typecheck-final.log`，build `/tmp/m44-build-final.log`。基线对应 `/tmp/m44-baseline-{typecheck,vitest,build}.log`。新增黄金文件只被test引用；全量868是在加入它后重跑。最后仅改source说明注释/文档，运行逻辑未再变；typecheck/build又重新通过。

安全副本 `/tmp/m44-safe` 复制 backend/app、backend/tests、pyproject.toml、docs、scripts、shared、deploy，排除所有真实.env/.env.*、venv、cache、Git和第三方目录；运行时清空继承环境。原环境加载用例只创建各自合成临时dotenv，绝不读真实文件。backend cwd `/tmp/m44-safe/backend`：

```sh
env -i PATH="$PATH" /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B -m pytest -p no:cacheprovider -q -k 'not test_backend_env_is_ignored_and_not_tracked' --junitxml=/tmp/m44-pytest.xml
env -i PATH="$PATH" /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B -m pytest -p no:cacheprovider -q tests/test_assistant_gateway.py tests/test_mock_gateway.py tests/test_gemini_prep.py tests/test_cs_readiness.py --junitxml=/tmp/m44-security.xml
```

基线同命令，仅输出名为 m44-baseline-pytest.xml / m44-baseline-security.xml。原 backend cwd仅执行metadata：

```sh
env -i PATH="$PATH" PYTHON_DOTENV_DISABLED=1 AI_ENABLED=false /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B -m pytest -p no:cacheprovider -q tests/test_environment.py::test_backend_env_is_ignored_and_not_tracked --junitxml=/tmp/m44-env-metadata.xml
```

安全副本root cwd：

```sh
env -i PATH="$PATH" /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B scripts/validate_science.py --output=/tmp/m44-science.json
```

自有backend从safe backend cwd启动，且只绑定loopback：

```sh
env -i PATH="$PATH" FRONTEND_ORIGINS='http://127.0.0.1:5174,http://localhost:5174' /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B -m app.mock_dev --port 18049
```

frontend cwd浏览器命令：

```sh
M42B1A_BACKEND=1 M42B1A_SAFE_BACKEND=/tmp/m44-safe/backend M42B1A_PYTHON=/Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18049 ./node_modules/.bin/playwright test --output=/tmp/m44-baseline-e2e
M42B1A_BACKEND=1 M42B1A_SAFE_BACKEND=/tmp/m44-safe/backend M42B1A_PYTHON=/Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18049 ./node_modules/.bin/playwright test e2e/consolidation.spec.ts --project=chromium --output=/tmp/m44-consolidation-chromium
M42B1A_BACKEND=1 M42B1A_SAFE_BACKEND=/tmp/m44-safe/backend M42B1A_PYTHON=/Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18049 ./node_modules/.bin/playwright test --output=/tmp/m44-regression
M40_REAL_VIDEO=1 LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18049 ./node_modules/.bin/playwright test e2e/intelligence-online.spec.ts --project=chromium --headed --output=/tmp/m44-video
```

B1A Mock E2E各case还自行启动/关闭safe copy服务，未启动真实Judge或重启用户服务。所有Playwright输出隔离在/tmp；原用例自己的合成截图亦在/tmp，不提交产物。

## 性能：实际测量，非性能改善承诺

同一Python gzip level9/mtime0，所有JS assets合计：4,098,109→4,105,630 bytes（+7,521）；按每资产gzip相加1,129,653→1,130,543（+890）。全部CSS 144,538 /gzip26,863 bytes不变。这不是首屏实际请求量。

main index：362,959/gzip106,292→797,544/gzip253,741 bytes。原435,757-byte jsx-runtime公共chunk被构建器折入main，并非新增435KB业务代码；不按单个chunk推断产品更慢或更快。Assistant 30,440/gzip12,146→34,655/gzip13,452（+4,215/+1,306）；Monaco 2,718,668→2,718,621 bytes，仍是既有大chunk债务。没有新依赖或人为调高warning阈值。

对既有vite production preview（自有127.0.0.1:18050）各用全新browser context，等待networkidle，记录performance resource entries：

|Lab|JS请求数前→后|decoded bytes前→后|实际transfer bytes前→后|
|---|---|---|---|
|math|10→8|902008→909758（+7750）|297734→298101（+367）|
|physics|8→6|949611→957375（+7764）|312071→312245（+174）|
|cs|8→6|947222→954897（+7675）|308641→308936（+295）|

三次直达均只加载所选workspace chunk，无另外两个workspace chunk、无Monaco。Assistant保持随Lab挂载加载。网络传输是本机preview的单次样本，含响应头/压缩和环境影响，不是所有设备网络保证；DOMContentLoaded采样未当作稳健p95。

本轮1000次warm本地recommend：mean 0.001773ms，p95 0.003792ms，max 0.118042ms；输出M44_RECOMMENDATION_TIMING。无远端搜索或学生个性化模型；这不是移动设备SLA。

React Profiler/jsdom：初始1 commit，5次无关journey更新引发0 commit；5次其他课程evidence更新观测到6个additional commits（含组件自身effect更新）。这是可优化的全events订阅开销，未直接加cache或改source验证以追逐指标；不是每次事件的生产时间测量。原store权威/过期正确性仍优先，作为后续低风险优化议题。

独立production移动视口390×844中文实看：审核提示可读、内部可滚动，无横向溢出（实测false），两条review notice实际呈现。临时截图 `/tmp/m44-assistant-mobile.png`；截图不纳入仓库。

## 真实视频与禁用能力

原资源ka-shifts：mocked=false，媒体时间连续+5.023731s，decoded frames 15→164，iframe navigation=1，媒体HTTP200，收起卸载断言通过。第三方console error计数2，未阻断本次播放；没有输出tokenized请求URL，没有trace，不生成观看/掌握证据，不升级人工review状态。

自有安全backend实读capabilities：Gemini externalEnabled=false、productionIdentityReady=false；外部request/day/month/concurrency限额0；Judge executionEnabled=false/status=disabled/readiness.ready=false。没有任何live模型请求或密钥读取。

## 过程失败 / 修正 / 未执行

- 首轮registry专项2个旧workspace fixture测试失败，原因是产品已从webWorkspaces导入而Mock仍指旧labs；一次修正命令匹配了doMock而非实际mock，重复同2个失败。随后仅改Mock边界，原断言保留，全部回归通过。不将这些失败记作baseline或最终成功。
- 新session decoder初稿有unknown数组类型错误；显式校验数组后类型通过。新fixture另2个测试发现既有3b1b资源ID以数字开头，新resource validator过严；修正decoder保留原ID，最终全部通过。
- 第一次新E2E文件写入因cwd相对路径错误未创建文件，测试未执行；改用绝对路径后专项5 passed。没有覆盖用户文件。
- 独立JSON Schema实现/Swift runtime/设备、真实模型、真实Judge/Redis/基础设施/生产CI：Not Executed；无相应批准或既有工具，不安装依赖补齐。
- dependency graph是受限正则相对import扫描，静态环0，含lazy从13模块环→0；不是完整AST或全机网络证明。新import traps和实际cold-route/production measurements补充证据。
- 后端代码、原数值算法、原再评估/评分、VideoArea/CSP及依赖保持SHA；最终diff --check与脱敏模式检查见acceptance。/tmp日志可被系统清理，应按上述命令重现。
