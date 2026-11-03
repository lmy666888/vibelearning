# M4.1.1 平台基础验收

日期：2026-11-02（America/New_York）。本地增量架构实现，停止在M4.1.1。

## 前置审计与交付结论

先核对真实工作树的M41题库/规则/store/UI/验收日志，未修改业务代码前实际复跑612 Vitest、typecheck和18项三浏览器M41流程全部通过。因此满足前置条件后才实施，没有绕过未完成里程碑。

现有三个Lab通过同一注册表驱动导航和懒加载，旧context=v1分支保留；共享类型与学习索引复用原身份/契约；真实Math薄adapter、M41 assessment/curated resources薄adapter及本地模拟Tutor契约已实现；存储保持领域所有权，无新增key或版本迁移。两个旧自动保存入口修复未知记录覆盖风险。

没有实现新Lab、M4.2、实时AI、网络发现或远程插件，不宣称全部引擎已迁入新generic接口。

## 本地启动与复现

现有依赖，不需凭据：

```bash
cd /Users/mingyi/Projects/vibelearning-ai
python3 scripts/start_local_mvp.py --check
python3 scripts/start_local_mvp.py --backend-port 8001 --frontend-port 5175
```

使用空闲loopback端口，脚本关闭dotenv/liveAI/official execution；不终止其他服务。浏览器独立测试profile打开 `http://127.0.0.1:5175/?demo=local&lab=math&topic=math-derivatives`。

- 原Math/Physics/CS导航顺序、语言切换、移动端布局保持，菜单只有三个已实现Lab。
- Math输入水平位移2，切到CS编辑测试草稿，再切Physics运行/暂停，返回Math仍为2；CS草稿也能恢复。历史back保留topic/hash，unknown lab仍按旧规则显示Physics。
- `?context=v1` 的非local Physics旧工作区分支不变；`?lab=math&topic=math-integrals`、`?lab=cs` 和其他旧query继续工作。
- M41导数课原错题→分析→再评估错/对/迁移/冲突→返回的完整操作见原M41验收；本轮没有改题意、规则、证据或进度。
- 视频继续展开后显式Load，再操作官方Play；新Tutor模拟契约没有学生UI入口，不冒充新的AI教学功能。

新接口可在受审本地代码中使用 `lab()/loadSimulationAdapter('math')/loadAssessmentProvider('math')/resourceProvider('curated-local-v1')`；Math adapter状态与已有Math workspace隔离，不自动修改学生参数。完整方法及添加新Lab步骤见三份平台契约/指南文档。

## 实际文件清单

修改6个原文件：

1. frontend/src/app/App.tsx — 原普通Lab的渲染改走registry，保留LegacyApp条件。
2. frontend/src/app/SubjectNavigation.tsx — 从availableLabs读取同一标题/链接，旧URL兼容函数。
3. frontend/src/i18n/index.ts — platform描述namespace注册。
4. frontend/src/cs/persistence.ts — 元数据decoder提取、旧记录写保护及writeBlocked恢复标志。
5. frontend/src/cs/components/CSWorkspace.tsx — 恢复失败时停止autosave，保留原提示。
6. frontend/src/workspace/persistence.ts — 保存前保护未知/损坏旧Physics记录。

新增14个代码/测试/语言文件：

- frontend/src/platform/contracts.ts
- frontend/src/platform/learning.ts
- frontend/src/platform/labs.ts
- frontend/src/platform/LabWorkspace.tsx
- frontend/src/platform/adapters/mathSimulation.ts
- frontend/src/platform/adapters/localAssessment.ts
- frontend/src/platform/resourceProvider.ts
- frontend/src/platform/tutor.ts
- frontend/src/platform/storage.ts
- frontend/src/platform/platform.test.ts
- frontend/src/platform/labWorkspace.integration.test.tsx
- frontend/src/i18n/locales/en/platform.json
- frontend/src/i18n/locales/zh-CN/platform.json
- frontend/e2e/platform-foundation.spec.ts

新增6文档：PLATFORM_ARCHITECTURE_BLUEPRINT.md、PLATFORM_MODULE_CONTRACTS.md、PLATFORM_LAB_PLUGIN_GUIDE.md、PLATFORM_STORAGE_AND_SECURITY_BOUNDARIES.md、本报告、development/2026-11-02-m411-platform-foundation.md。

旧工作区本来已有大量未提交内容；整个git diff不是本轮改动清单。按本轮478个原源/文档SHA256基线，预计472个原文件保持不变，只有上述6个变化，新增20文件；最终核对见日志。

## 本轮实际测试

|检查/命令|结果|日志|
|---|---|---|
|前置 npm test -- --reporter=dot / npm run typecheck|612 passed；typecheck exit0，业务修改前|/tmp/m411-prerequisite-unit.log、/tmp/m411-prerequisite-types.log|
|前置Playwright e2e/reassessment.spec.ts，三浏览器|18 passed，0 failed|/tmp/m411-prerequisite-browser.log|
|最终 npm test -- --reporter=dot|664 passed，40 files，0 failed；新增52项|/tmp/m411-unit.log|
|npm run typecheck|exit0|/tmp/m411-typecheck.log|
|npm run build|exit0；大chunk提示保留|/tmp/m411-build.log|
|LOCAL_MVP_BACKEND_URL=http://127.0.0.1:8001 npx playwright test --output=/tmp/m411-regression-final|308 passed，31 skipped，0 failed；Chromium/Firefox/WebKit|/tmp/m411-regression-final.log|
|独立真实视频opt-in headed|1 passed；媒体0.372089→5.394120（+5.022031秒）、decoded16→166，单次iframe导航，卸载通过|/tmp/m411-real-video.log|
|独立真实Pyodide/本地公共比较 Chromium|13 passed，0 failed；真实Pyodide/ASGI公共比较，故障测试明确mock|/tmp/m411-real-python.log|
|backend .venv/bin/python -B -m pytest -p no:cacheprovider -q -k 'not test_backend_env_is_ignored_and_not_tracked' --junitxml=外部目录|748 passed，27 skipped，1 deselected，0 failed|/tmp/m411-backend-science.log|
|python -B scripts/validate_science.py --output=外部science.json|6实验、704 samples、status passed|同上及外部science.json|
|python -B scripts/evaluate_ai.py --junit=外部pytest.xml --output=外部ai-offline.json|336候选路由、48mock contracts；252未授权尝试/0执行，312 semantic deferred|不等于Gemini准确率或真实端到端AI评估|
|GET /api/v2/cs/capabilities|executionEnabled=false/configured=false/isolationAttested=false/ready=false|隔离服务本轮实际响应|
|git check-ignore backend/.env / git ls-files --error-unmatch|ignored / 未跟踪exit1；未读取内容|原仓库独立metadata检查|
|git diff --check|通过|只读检查|
|原文件保留/常见secret模式扫描|478原文件中472未变，仅6个预期文件修改；新增20文件，常见模式未命中，HEAD未变|项目外preservation.json；非完整secret审计|

后端/science/AI在项目外安全副本执行，排除.env/凭据，使用已有venv，-B/禁缓存；服务也用不含敏感文件的副本。复制项目无.git，因此只排除对应Git元数据测试，原仓库单独验证其要点。前端测试来自5174，临时后端仅允许明确测试Origin5174，未修改项目环境文件/主机网络。

### 中间失败与修正

- 新Physics写保护初版将旧语义的空字符串也当JSON解析，导致旧workspace单元测试失败（661 passed/1 failed）；修正为保留旧“空值=缺失”语义，原断言不改。
- 新browser定位猜错了“我的解答/使用纯文本编辑器/Next step”的现有文本，首轮3通过/6失败；只修正新测试定位，未改产品文案或旧测试。
- 首轮完整回归305通过/3失败/31跳过：CS保护阻止覆盖后，autosave通用错误覆盖原“Saved CS setup was incompatible”提示；增加明确writeBlocked恢复状态，禁止无意义自动保存，保留原提示。未弱化任何旧测试，最终整套308通过。

跳过不计作通过。31个浏览器skip包含真实private Judge缺失、非Chromium浏览器练习范围和默认在线视频opt-in；27个后端skip也保留既有环境/外部运行时限制。实际官方Judge未启动。

## 安全、兼容与限制

原Math/Physics算法、CS执行权限、Pyodide sandbox、Judge/result_unverified、AI Tutor API、evidence v1/progress v2/reassessment、视频URL/iframe/CSP和依赖锁文件均未改。只读storage层不集中读取草稿代码。普通Lab元数据capability不是权限批准；AI不能执行、授予能力或触发网络。未来发现候选数据明确unverified/not-approved，不能伪装已审核curated视频。

没有安装、付费API、云、部署、真实.env读取/修改或Git commit/push/merge/reset/clean/stash。未来生产iframe CSP、provider联网/凭据、新依赖/运行时都需要单独审批，当前无此申请。

当前只有Math generic模拟adapter，其他原引擎继续旧接口；索引主题并非所有实验的课程映射；新Tutor只是契约模拟；未来AI rubric/discovery只有类型；CS/Physics未知记录默认受保护但没有新增一键修复UI，需明确单key备份/清理后重载。多标签和可信考试/云同步问题没有被此架构解决。

当前main786.36kB/gzip254.82kB，原M41为777.47/252.18kB；增加约8.89/2.64kB，仍保留三个Lab lazy chunks，无future Labs初始加载或新增全局polling。无低端机性能SLA承诺。

下一阶段可讨论独立内容/教学审核、更多受审薄adapter与明确的provider授权设计；本次不启动M4.2、Computer Systems、AI、Language/IELTS或Humanities。

封存核对：现有概念ID列表也从平台兼容入口直接re-export，不复制目录；最终typecheck、664 Vitest和build再次通过。原测试文件/断言保持；常见模式扫描仅覆盖本轮26个安全源/文档，不构成对旧全仓库凭据的审计。最终只停止本轮自有临时后端。
