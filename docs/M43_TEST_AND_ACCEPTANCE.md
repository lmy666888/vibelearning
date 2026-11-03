# M4.3 Test & Acceptance

2026-11-02，America/New_York。范围为可复用跨学科数据契约、原三个Web学科接线和离线扩展探针。没有iOS app、未来完整课程或生产AI。

## Prerequisite gate / architecture

**M4.2C.0在实施前实测通过**：763 Vitest、69三浏览器learning-loop/assistant/reassessment/mock-gateway、903 Pytest（27skip/1deselect）。核对了实际源代码和服务capabilities，不以文档代替。8项前置功能在5概念范围成立；metadata已核验资源6/人工教学审核0、无原错误不可start诊断再评估等C0允许的限制原样保留。详情见[M43架构](M43_PLATFORM_ARCHITECTURE.md)。本轮未混入C0修补。

实际架构：原labs+knowledge+i18n → 只读Subject Registry数据facade → 原Web导航；纯domain contracts/graph/provenance validation → 原evidence/reassessment只读progress adapter → 原LearningLoop。渲染、物理算法、CS执行、评分、存储仍原所有者。没有第二份手写课程表/知识库/判分器。

## Coverage / delivered capability

|学科|现有概念/闭环覆盖|状态|
|---|---|---|
|Math|3：function-translations、secant-derivative、signed-area|3/3主题；原模拟/实践/再评估保留|
|Physics|1：charge-direction|1/6实验有闭环，其余科学引擎不冒充教学覆盖|
|CS|1：saved-successor|1/3算法有闭环；原树/堆/编辑器/练习保留|
|Philosophy|ethical-reasoning离线fixture|planned/非公开，无renderer/课程/道德正误自动评分|
|Psychology|cognitive-interference离线fixture|planned/非公开，无测量数据/心理诊断/课程|
|IELTS|没有实现|仅长期文档，不注册公开课程|

生产projection包含3 Subject、3组织Module、5 Topic、5 Concept、5 Objective、5 Activity、3可选Path；保持原IDs和先修，不根据标题推断教育等价。Interaction：5 implemented（numeric-simulation、algorithm-visualization、scientific-experiment、guided-practice、reassessment），3 planned（argument-mapping、scenario-decision、guided-reflection）；supported-unavailable/experimental也有验证，不伪造新engine。

Assessment区分deterministic local-practice、rubric advisory、AI formative informational；trustedExam/masteryAuthority均false，v1拒绝verified-mastery。rubric始终需要人工审核且not-calibrated；即使reviewed不升级权限。学科/活动须确实允许确定性评估，不能仅凭载荷自报authority。progress只读投影区分“结束再评估”与“答对/掌握”，无新store/账户/同步。

两个离线probe实际通过同一catalog与assessment validator，registry.available为空；生产JS不含Trolley/Stroop/fixture activity标识。专项研究/measurement metadata属于非执行requirements sidecar；本次验证共同catalog与反馈契约，不宣称已实现通用实验测量/伦理论证评分。iOS准备程度、缺口及未来API需求见[M43 iOS readiness](M43_IOS_READINESS.md)。

## Current test results

|检查|本次实际结果|日志/限制|
|---|---|---|
|TypeScript|passed / exit0|/tmp/m43-typecheck.log|
|Vitest|800 passed /0 failed /0 skipped，49 files|新增37，保留原763断言；/tmp/m43-vitest.log|
|Production build|passed / exit0|/tmp/m43-build.log；既有Monaco大chunk警告保留|
|完整三浏览器首轮|374 passed /31 skipped /0 failed，共405|/tmp/m43-regression.log；含新增6浏览器案例|
|最终稳定源码完整三浏览器|374 passed /31 skipped /0 failed，共405（5.0m）|/tmp/m43-regression-sealed.log；原有断言保留|
|Backend Pytest|903 passed /27 skipped /1 deselected /0 failed|/tmp/m43-pytest.log与xml；backend/shared旧源未改|
|Git dotenv元数据|另1 passed|/tmp/m43-env-metadata.xml；只忽略/追踪元数据|
|科学验证|6实验、704样本 passed|/tmp/m43-science.json|
|官方视频opt-in|1 passed /0 failed（10.1s）|/tmp/m43-real-video.log；trace关闭，原官方播放器|
|独立JSON Schema validator|Not Executed|当前既有依赖无jsonschema/Ajv；未安装。已测本地$ref/闭合结构和真实TS语义decoder，不冒充第三方一致性认证|
|Gemini/真实Judge/iOS/新课程|Not Executed|无授权、未实现，不计通过|

27 backend skip：21真实Judge、3隔离运维、3专用Redis。31浏览器skip沿用真实Judge、非Chromium练习范围和默认在线opt-in限制。E2E选择全套无额外grep筛除，deselect不适用（0主动排除）；跳过不计通过。后端排除1项Git测试已在原仓库单独通过，不冒充主副本测试通过。

### Actual commands

前端cwd：`/Users/mingyi/Projects/vibelearning-ai/frontend`，使用已有依赖，不用npx下载工具。

```sh
npm test
npm run typecheck
npm run build
M42B1A_BACKEND=1 M42B1A_SAFE_BACKEND=/tmp/m43-safe/backend M42B1A_PYTHON=/Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18047 ./node_modules/.bin/playwright test --output=/tmp/m43-regression-sealed
M40_REAL_VIDEO=1 LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18047 ./node_modules/.bin/playwright test e2e/intelligence-online.spec.ts --project=chromium --headed --output=/tmp/m43-real-video
```

修改前gate：同上述backend环境跑 `./node_modules/.bin/playwright test e2e/learning-loop.spec.ts e2e/assistant.spec.ts e2e/reassessment.spec.ts e2e/mock-gateway.spec.ts --output=/tmp/m43-prerequisite-browser`，69 passed；修改前完整 `npm test` 为763 passed。不是历史M42C报告数字。

后端安全副本cwd `/tmp/m43-safe/backend`：

```sh
env -i PATH="$PATH" /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B -m pytest -p no:cacheprovider -q -k 'not test_backend_env_is_ignored_and_not_tracked' --junitxml=/tmp/m43-pytest.xml
```

只复制app/tests/shared/scripts/docs/deploy/pyproject，排除真实.env、虚拟环境、cache；测试里的dotenv只可能是各用例生成的合成文件，不复制或读真实值。原backend仅元数据测试，禁dotenv：

```sh
env -i PATH="$PATH" PYTHON_DOTENV_DISABLED=1 AI_ENABLED=false /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B -m pytest -p no:cacheprovider -q tests/test_environment.py::test_backend_env_is_ignored_and_not_tracked --junitxml=/tmp/m43-env-metadata.xml
```

科学cwd `/tmp/m43-safe`：

```sh
env -i PATH="$PATH" /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B scripts/validate_science.py --output=/tmp/m43-science.json
```

自有服务仅127.0.0.1:18047，安全副本cwd以`env -i PATH="$PATH" FRONTEND_ORIGINS='http://127.0.0.1:5174,http://localhost:5174' <existing-python> -B -m app.mock_dev --port 18047`启动。B1A测试自行管理每例临时backend；不操作用户服务。

## Test coverage / intermediate findings

新增37 unit验证：原subject/概念ID/先修、8类重复ID、坏/环先修、双语缺失、归属、可用interaction、schema版本/额外字段、不可变registry、两future probes、rubric/AI权限、opened/reported/attempt/completed序列化分离、虚假mastery拒绝、fetch=0、原引擎进度投影、伪造outcome/删除来源拒绝、未来advisory不能冒充deterministic、关闭Lab的活动/path一致不可用。

新增2条E2E×3浏览器：双语原3导航及无未来入口；真实原错题→source-linked再评估结束→portable progress state，仍由C0显示NeedsReview而非mastery，零POST/第三方。原M41、M42A、B0/B1A/Prep和科学测试均保留。

过程：首次新增专项1 pass/1 fail，原因是切中文后仍以英文aria导航名定位；只改新测试的稳定导航定位，未改产品文案或原断言。代码审查补上catalog的学科/活动评估资格，不仅信载荷自报kind；补上disabled Lab的完整availability投影，各有对抗测试。为避免混用源码版本，一次进行中的全套被主动SIGINT中止，实际282 pass/18skip/2 interrupted/103 not run（/tmp/m43-regression-final.log），未计为最终通过或产品失败；随后最终稳定源重新全量。

## Bundle impact

实测任务前dist与最终dist；同一Python gzip level9、mtime0，统计所有assets JS，不把它等同首屏请求量：

|产物|之前bytes / gzip|之后bytes / gzip|增量|
|---|---|---|---|
|main index|349033 /102844|362955 /106293|+13922 /+3449|
|Assistant|28439 /11435|29958 /11960|+1519 /+525|
|全部JS合计|基线/tmp/m43-bundle-before.json|最终/tmp/m43-bundle-after.json|+15459 /+4008|
|全部CSS|同基线|同基线|0 /0|

主要开销为初始图/metadata validator和subject projection；没有新依赖、未来内容、轮询或后台调用。共享chunk重新划分/hash变化，不能只对单一文件判定总下载。未测低端设备CPU/RAM或p95，未宣称性能提升。未来可在保留fail-closed验证前提下讨论分离校验成本。

真实视频观测：媒体时间连续+5.019916秒，frames 17→168，iframe navigation=1，mocked=false，收起卸载通过；第三方console error计数2，未阻断本次播放。不推断所有资源/地区可用，不写观看或掌握证据。

## Preservation / safety

真实服务读到Gemini externalEnabled=false、productionIdentityReady=false、所有真实请求/日/月/并发0；Judge executionEnabled=false、status=disabled。没有读.env/key、模型endpoint、动态搜索、资源scraping、public endpoint、新iOS项目或部署。

525个非敏感文件SHA baseline，**521未改、4预期修改、23新增、0删除**。backend、原M41/资源/视频/CSP、原测试、package/lockfile保持原SHA，保留已有dirty工作。生成dist、practice资产同步及忽略cache不等于业务源修改。HEAD仍f63a0e647a8d74239a5264b2e47b5f7d8cad2a78，无commit/push/merge/reset/clean/stash。仅停止本次自有18047服务。常见secret模式检查不是历史完整密钥审计；未抓全主机网络。

### Exact modified files

- `frontend/src/app/SubjectNavigation.tsx`
- `frontend/src/platform/contracts.ts`
- `frontend/src/platform/labs.ts`
- `frontend/src/learningLoop/LearningLoop.tsx`

### Exact added files

- `docs/M43_ASSESSMENT_AND_EVIDENCE.md`
- `docs/M43_INTERACTION_REGISTRY.md`
- `docs/M43_IOS_READINESS.md`
- `docs/M43_LEARNING_DOMAIN_CONTRACTS.md`
- `docs/M43_MIGRATION_AND_COMPATIBILITY.md`
- `docs/M43_PHILOSOPHY_PSYCHOLOGY_PROBES.md`
- `docs/M43_PLATFORM_ARCHITECTURE.md`
- `docs/M43_PROGRESS_AND_VERSIONING.md`
- `docs/M43_SECURITY_REVIEW.md`
- `docs/M43_SUBJECT_REGISTRY.md`
- `docs/M43_TEST_AND_ACCEPTANCE.md`
- `docs/development/2026-11-02-m43-platform-foundation.md`
- `frontend/e2e/subject-contracts.spec.ts`
- `frontend/src/platform/adapters/learningProgress.test.ts`
- `frontend/src/platform/adapters/learningProgress.ts`
- `frontend/src/platform/domain/contracts.ts`
- `frontend/src/platform/domain/domain.test.ts`
- `frontend/src/platform/domain/interactions.ts`
- `frontend/src/platform/domain/registry.ts`
- `frontend/src/platform/domain/validation.ts`
- `frontend/src/platform/subjects.ts`
- `shared/fixtures/m43-subject-probes.json`
- `shared/learning-domain.schema.json`

## Evidence index / remaining gaps

- domain/contracts.ts：所有wire types，authority/status分离；interactions.ts明确5 implemented/3 planned。
- domain/validation.ts::validateCatalog（行20）、validateAssessment、validateProgress：图/可用性/权限/版本；registry.ts::createSubjectRegistry。
- subjects.ts::projectExistingCatalog、availableWebSubjects：旧唯一登记源投影，非第二份目录。
- adapters/learningProgress.ts::projectExistingAssessment/projectLearningProgress：旧Session/Source验证，不写结果。
- SubjectNavigation.tsx消费subject.name；LearningLoop.tsx消费domainProgress属性，原UI/评分不改。
- shared/learning-domain.schema.json、shared/fixtures/m43-subject-probes.json：结构参考及离线探针，无生产import。
- domain.test.ts、learningProgress.test.ts、e2e/subject-contracts.spec.ts及原安全测试：实际验证索引。

仍需未来工作：旧Lab/knowledge/tutor封闭联合和Web renderer binding边界；真跨学科path/个性化planner；独立schema工具与Swift/其他语言一致性；原进度/身份/同步和服务端可信成绩；6资源人工教学审核；iOS渲染/存储/网络/合规。当前probe不证明完整测量系统或伦理评分能力，不能称SaaS/原生客户端可发布。

建议下一阶段优先受审教学内容、首次诊断入口与契约跨语言一致性验证，再独立批准新学科或native原型。不会自动进入下一阶段。

M4.3 completed. Shared cross-disciplinary learning contracts validated. Existing Web laboratories preserved. iOS and new subject implementations remain unstarted.
