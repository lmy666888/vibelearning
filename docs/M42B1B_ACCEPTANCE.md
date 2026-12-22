# M4.2B.1b-Prep 验收与核验记录

2026-11-02。**Prep完成；Live未批准、未实现、未执行。** 没有真实Gemini生成、模型列表请求、密钥访问、AI消费或部署。主推荐3.5 Flash-Lite，备用3.1 Flash-Lite；均只是建议。现有禁用白名单仍为2.5 Flash-Lite。

## 交付入口

- [架构与前置审计](M42B1B_PREP_ARCHITECTURE.md)
- [模型选择与官方来源](M42B1B_GEMINI_MODEL_SELECTION.md)
- [Transport安全规格](M42B1B_PROVIDER_TRANSPORT_SECURITY.md)
- [凭据流程](M42B1B_CREDENTIAL_MANAGEMENT.md)
- [隐私与合规](M42B1B_PRIVACY_AND_COMPLIANCE.md)
- [成本/预算方案](M42B1B_COST_AND_BUDGET_PLAN.md)
- [System instruction](M42B1B_TUTOR_SYSTEM_INSTRUCTION.md)
- [合成评测及rubric](M42B1B_SYNTHETIC_EVALUATION.md)
- [未来Live计划](M42B1B_LIVE_TEST_PLAN.md)
- [正式审批清单](M42B1B_APPROVAL_CHECKLIST.md)
- [开发日志](development/2026-11-02-m42b1b-prep.md)

## 实际执行结果

使用已安装依赖，无安装或升级。源码根为 `/Users/mingyi/Projects/vibelearning-ai`。后端副本 `/tmp/m42b1b-prep-safe` 只复制app/tests/shared/scripts/docs/deploy与pyproject，排除所有dotenv、虚拟环境、缓存和Git。后端解释器为原项目 `backend/.venv/bin/python`，Python3.13；测试运行环境以`env -i PATH="$PATH"`清空，不读取宿主凭据。副本测试需使用临时合成dotenv的环境加载用例，因此不全局设置PYTHON_DOTENV_DISABLED；副本不存在真实dotenv。单独Git测试明确禁dotenv。

|检查|实际结果|限制|
|---|---|---|
|TypeScript|通过|无类型错误|
|Vitest|748 passed，45 files|包括M4.2A、B0、B1A；不是模型质量评测|
|Production build|通过|既有大chunk警告（Monaco）；没有新增运行时代码|
|Pytest主回归|903 passed / 27 skipped / 1 deselected|新增47项均通过；27跳过为21真实Judge、3真实运行运维、3专用Redis；未启动这些服务|
|Git dotenv元数据测试|另行1 passed|只git check-ignore/ls-files，不读取文件值|
|Chromium/Firefox/WebKit E2E|350 passed / 31 skipped / 0 failed，共381|包含18项真实loopback FastAPI Mock流程；跳过真实Judge、非Chromium练习与video opt-in|
|科学验证|6 experiments / 704 samples passed|算法/数值离线校验，不是LLM能力|
|真实官方视频opt-in|1 passed / 0 failed|Chromium headed；无trace，持续播放+5.02263s，frames8→159，iframe1并卸载；与Gemini无关|
|Gemini真实模型/质量|Not Executed|本轮明确禁止；36题全部not-run|
|生产身份/账户quota/密钥/真实transport|Not Executed|需要未来审批及实施；不得推断通过|

首次新增禁用路径tripwire对Pytest进程的文件拦截范围过宽，导致测试与JUnit写入受影响；已将拦截收窄为adapter构造/execute，先建立event loop，finally恢复，再跑完整后端903通过。未改动业务实现或原有测试，未把失败尝试计作通过。

### 实际命令

前端cwd为项目frontend；以下均使用本地已有工具：

```sh
npm run typecheck
npm test
npm run build
M42B1A_BACKEND=1 M42B1A_SAFE_BACKEND=/tmp/m42b1b-prep-safe/backend M42B1A_PYTHON=/Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18045 ./node_modules/.bin/playwright test --output=/tmp/m42b1b-prep-playwright
M40_REAL_VIDEO=1 LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18045 ./node_modules/.bin/playwright test e2e/intelligence-online.spec.ts --project=chromium --headed --output=/tmp/m42b1b-prep-realvideo
```

安全副本backend cwd：

```sh
env -i PATH="$PATH" /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B -m pytest -p no:cacheprovider -q -k 'not test_backend_env_is_ignored_and_not_tracked' --junitxml=/tmp/m42b1b-pytest.xml
```

原项目backend cwd（仅元数据测试）：

```sh
env -i PATH="$PATH" PYTHON_DOTENV_DISABLED=1 AI_ENABLED=false /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B -m pytest -p no:cacheprovider -q tests/test_environment.py::test_backend_env_is_ignored_and_not_tracked --junitxml=/tmp/m42b1b-env-metadata.xml
```

安全副本root cwd：

```sh
env -i PATH="$PATH" /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B scripts/validate_science.py --output=/tmp/m42b1b-science.json
```

为E2E启动本次自有127.0.0.1:18045服务：`env -i PATH="$PATH" FRONTEND_ORIGINS='http://127.0.0.1:5174,http://localhost:5174' <existing-python> -B -m app.mock_dev --port 18045`。B1A用例还为各例独立启动safe-copy mock_dev，测试结束自动关闭。没有操作用户原有服务。日志在/tmp/m42b1b-{vitest,build,pytest,playwright,realvideo}.log；XML/科学结果亦在/tmp，非持久交付artifact。

## 16项安全要求到可执行测试的映射

|要求|当前可执行证据|
|---|---|
|Gemini disabled|test_gemini_prep::test_disabled_adapter_construction_and_execution_read_no_environment_files_or_network；test_assistant_gateway::test_registry_has_only_disabled_gemini|
|旧出口kill switch|test_assistant_gateway::test_legacy_transport_cannot_activate_from_configuration（即便dispatch授权仍拒绝）|
|无Live client实例|新增tripwire拦截httpx.Client/AsyncClient；原registry只有disabledGemini|
|无credential读取|新增tripwire在adapter构造/执行期间拦截os环境、builtins/Path文件；Mock已有no-I/O测试|
|无模型endpoint接触|上述tripwire+既有MockTransport；无真实transport实现|
|单次同意不可重放|test_mock_gateway::test_real_api_canonical_preview_approve_execute_and_replay、并行16次consume测试|
|payload替换拒绝|test_mock_gateway::test_substitution_cannot_reuse_grant|
|跨session拒绝|test_mock_gateway::test_cross_session_and_expired_grants_fail|
|非法model拒绝|新增research推荐不扩大allowlist的2项用例；既有provider selection|
|未知context拒绝|test_assistant_gateway::test_context_schema_forbids_nonallowlisted_or_malformed_fields|
|真实预算0|新增pricing artifact/zero policy用例；test_mock_limits_fail_closed_and_external_budgets_unchanged|
|缺失pricing关闭|新增None price拒绝用例；原test_pricing_identity_and_kill_switch|
|provider URL不可信|新增output extra resource URL拒绝；原scope验证、浏览器inert HTML测试|
|不能改Judge|新增tools/verdict字段拒绝；原Mock output scenario tool及UI无执行路径|
|不能写可信grading|新增score/mastery拒绝；原output_cannot_override_scoring用例|
|注入不产生权限|原prompt_injection_is_only_inert_question_data；新增36题中的对抗数据契约校验，无模型权限|

字符串内容仍可能产生错误/伪造声明，自动schema拒绝不等于模型事实正确或prompt injection已彻底解决；未来人工critical-failure评测不可省。

## 网络及凭据证据边界

主动联网仅为公开官方文档研究和明确opt-in官方视频测试；自动化provider请求使用ASGITransport/MockTransport或loopback。没有model-list/generateContent真实调用，也没有SDK安装。视频会访问YouTube/Googlevideo；不能把“访问Google域名”误报为Gemini生成。未做整机抓包，不能证明宿主其他进程的网络行为或凭据访问；结论限于本轮指令与被执行路径。未来DNS/peer/TLS策略只是设计，未声称已测。

dotenv仅检查Git路径元数据：backend/.env被忽略且不被追踪；未读值。新增文件检查无凭据字面量；gitignore不能证明历史中没有泄漏，未做真实key扫描。后端隔离副本及env-i减小继承风险。无公开服务、CSP/Judge/密钥/预算变更。

## 保全、精确文件清单和性能

操作前已有大量dirty修改，不能以git diff HEAD归因。本轮baseline `/tmp/m42b1b-prep-baseline.json` 对496个源代码/测试/文档/配置安全文件SHA256取样，结束复核496个均未改变；范围不包括真实dotenv、第三方依赖、Git或build/cache。HEAD仍f63a0e647a8d74239a5264b2e47b5f7d8cad2a78。没有commit/push/merge/reset/clean/stash。

本轮仅新增以下15个文件：

- `backend/tests/test_gemini_prep.py`
- `docs/M42B1B_ACCEPTANCE.md`
- `docs/M42B1B_APPROVAL_CHECKLIST.md`
- `docs/M42B1B_COST_AND_BUDGET_PLAN.md`
- `docs/M42B1B_CREDENTIAL_MANAGEMENT.md`
- `docs/M42B1B_GEMINI_MODEL_SELECTION.md`
- `docs/M42B1B_LIVE_TEST_PLAN.md`
- `docs/M42B1B_PREP_ARCHITECTURE.md`
- `docs/M42B1B_PRIVACY_AND_COMPLIANCE.md`
- `docs/M42B1B_PROVIDER_TRANSPORT_SECURITY.md`
- `docs/M42B1B_SYNTHETIC_EVALUATION.md`
- `docs/M42B1B_TUTOR_SYSTEM_INSTRUCTION.md`
- `docs/data/M42B1B_PRICING_REFERENCE.json`
- `docs/evaluation/M42B1B_SYNTHETIC_CASES.json`
- `docs/development/2026-11-02-m42b1b-prep.md`

生产构建重跑生成dist、practice资产同步及测试工具可能更新忽略的生成artifact；它们不是业务源码修改。既有runtime主要bundle文件名和bytes完全一致：MockGateway-BdaB47-Y.js 8160、Assistant-HWDwHyJo.js19889、index-BmB4H61p.js349033、jsx-runtime-CeI9mp7I.js435750。没有新增首屏/运行时依赖或请求；后端只加测试。未声称CPU/RAM或p95延迟经新的基准测量，LLM延迟完全未测。

## 残余风险与下一次必须批准的事项

- 主/备用模型只是公开目录候选，账户quota与资格未核验；当前schema不接受新模型，必须独立迁移审查。
- 正式结构化输出指南本次工具不可达；REST参考及模型支持可达，但schema子集、thinking总上限、token上界仍需核实。
- 条款年龄/地域和免费人工审阅风险明确；监测保留55天，付费也不零保留；学生/机构产品需要法律审查。
- 真实transport、DNS固定peer、usage可信映射、持久预算/原子grant协调及密钥launcher均未实现。不能凭checkbox/env/定价JSON开启。
- 需用户另批exact模型、合成题子集、**请求最大次数、USD总上限**、期限和成年隔离操作者、受限server key注入及撤销；未知值保持null，不替用户设预算。
- public identity/多worker账本/运维是生产缺口；公开Gemini、真实Judge、工具、搜索和部署继续禁止。

准备交付完成后停止，不自动进入Live。

M4.2B.1b-Prep completed. Gemini remains disabled. No live model requests were performed. Awaiting explicit approval for M4.2B.1b-Live.
