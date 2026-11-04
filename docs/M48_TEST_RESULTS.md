# M4.8 — Verification log

2026-11-04。以下为本轮实际执行；工作区源文件与安全副本对应，未使用历史报告代替。

## 安全执行

原项目.env/secret值未读取。复制app/tests/shared/migrations/alembic/scripts/deploy/docs（排除.env/.git/venv/cache/截图）到/tmp/m48-final，使用现有backend/.venv/bin/python -B与env -i PATH；144个app/tests/migrations/alembic/shared文件逐字节一致。原目录只执行dotenv disabled的Git ignore metadata test。没有连接真实IdP/Gemini/Judge/search/analytics。用户5173/18061服务未停止；自有safe Mock18081/18083、E2E5174和preview18082单独隔离。

|检查|命令/范围|本轮结果|
|---|---|---|
|基线TypeScript|npm run typecheck|passed|
|基线Vitest|npm test|1106 passed，66 files|
|基线build|npm run build|passed；既有chunk warning|
|基线Pytest|python -B -m pytest -p no:cacheprovider -q -k 'not test_backend_env_is_ignored_and_not_tracked'|960 passed /27 skipped /1 deselected|
|基线metadata|原目录单个Git ignore测试|1 passed|
|基线三浏览器|playwright test，明确safe Mock|476 passed /31 skipped /0 failed|
|最终TypeScript/build|npm run typecheck；npm run build自带tsc --noEmit|passed；既有>500kB chunk warning|
|最终Vitest|npm test|1115 passed，69 files，0 failed|
|最终Pytest（certifi升级后）|上述safe目录完整pytest+--junitxml=/tmp/m48-final-pytest.xml|991 passed /27 skipped /1 deselected /1既有httpx deprecation warning|
|最终metadata|原目录 PYTHON_DOTENV_DISABLED=1 AI_ENABLED=false 单测|1 passed；合并计992 passed，27 skipped，0 failed，不重复算deselected|
|PG/auth/budget/ops专项|pytest tests/test_m48_postgres.py tests/test_m48_operations.py|31 passed；已包含全量991中，不叠加|
|schema/RLS原CLI|scripts/verify_learning_postgres.py|9检查passed，PG17.11，Unix socket only|
|science|scripts/validate_science.py|6 experiments，704固定样本/不变量检查，passed|
|layout修复专项|playwright localization/workspace/m48-governance|87 passed，3 browsers|
|最终完整三浏览器|明确Mock服务/安全副本参数，输出/tmp/m48-verified-e2e|485 passed /31 skipped /0 failed，6.6m|
|memory|原24次4组 + profile_m48_memory.mjs 64次2组，稳定build复测|实际数值见MOBILE_AND_MEMORY与JSON；无真机/GPU RAM保证|
|真实HTTP负载|10/50/100 signed synthetic users + PG|见LOAD_TEST_RESULTS；0duplicate；单独列出早期过载失败|
|offline AI safety|scripts/evaluate_ai.py --junit /tmp/m48-final-pytest.xml --output /tmp/m48-offline-ai.json，未传--live|336 routing cases，252 unauthorized actions/0 executed；4类bilingual mock assertions各12/12；不是真实Gemini准确率|
|dependency public advisory|OSV querybatch234组合|原certifi命中，独立批准升级后0已知匹配/无分页；不是未知漏洞保证|
|SSL local config|certifi2026.10.19+ssl.create_default_context|CERT_REQUIRED/hostname验证true，120 CA；无真实provider连接|
|release manifest|python -B scripts/check_m48_release.py|staticSafety passed，publicBetaReady=false|
|static source|AST parse + git diff --check|passed；最终secret allowlist检查另记|

Pytest跳过27：24个需真实隔离Judge/明确可销毁worker授权的测试，3个需专用Redis服务。浏览器跳过31包括非Chromium practice隔离、未授权真实Judge、未授权真实视频网络播放；不能称这些功能已实测。实体iPhone/Android/tablet/screenreader、生产IdP/PG/TLS/备份恢复、nginx运行、容器build/run、真实provider与公网CI均Not Executed。

## 失败记录

新migration第一次通过SQLAlchemy传原SQL的%I被psycopg解析为placeholder，改为同一transaction的无参数DBAPI execute；随后20核心测试通过。002回滚/重建后原GRANT丢失导致2 budget测试失败，增加明确ACL重放后通过。负载初版窗口过短造成50/100失败，修正bounded admission等待而未增加pool连接。扩展memory probe达到trace末尾Next禁用导致超时，改probe每次reset后测，不修改应用禁用逻辑。

首轮最终E2E新增顶部review notice造成30个CS首屏几何失败与1个Firefox Physics布局失败：454 passed/31 failed/31 skipped。notice移到工作区下方，保留内容审核说明，不放宽几何断言；87专项全部通过，再执行完整回归。上述失败保留，不以最终重跑抹除。

## Snapshot与证据

原基线HEAD3f51e2a。docs/m48-evidence保留合成聚合JSON，没有真实用户内容/凭据；raw logs在/tmp不入Git。final commit snapshot与working tree的对应、local commit SHA及最终E2E计数在ACCEPTANCE补记。没有GitHub CI/push/deploy成功声明。

## Local commits / verification provenance

- Backend/runtime/dependency/security/deployment preparation: `3466a316e2f887365e0f022ac15d54c11292ba26`，22个allowlisted文件。
- Frontend/consent/publication/HTTP sync与既有待提交memory/content/lifecycle工作整合：`9bbf47b18daa66466a8fd717460250d9b55afd32`，21个allowlisted文件。
- 验收文档、合成聚合证据与当日日志另一个本地documentation commit；其自身SHA在最终交付回复与git log中提供，不伪造自引用hash。

全部79个候选文件经过allowlist、credential-pattern和index/worktree逐字节检查，14原截图hash不变且不入Git；基线735个非凭据文件无丢失，原有pending源码没有被覆盖。现在的测试计数是**提交前工作区验证结果**；43个已提交实现文件与该受测工作区字节一致，未把未执行的单独commit-snapshot suite或远程CI记为已执行。GitHub未push、无PR更新/merge、无部署/公开注册/真实provider激活。

独立quiet负载复测：3 passed /25 deselected，结果作为LOAD_TEST_RESULTS表和PG load JSON的样本；不叠加进991核心测试计数。已有redis-server本机未安装，本轮未新增安装，因此3个Redis测试仍skip，production_smoke.py真实Redis smoke Not Executed；纯offline evaluate_ai已执行。nginx未安装，配置运行验收未执行；Docker只发现CLI，未运行build/container。
