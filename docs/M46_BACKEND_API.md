# M4.6 Backend API

2026-11-03。新增 `backend/app/api/routes/learning_context.py`，位于同一 `/api/assistant` cookie path，保留旧 assistant API 与参数模型。

|接口|输入|结果|
|---|---|---|
|POST /api/assistant/context-preview|payload、csrfToken|已严格验证 payload、SHA-256 digest、mockOnly=true、externalEnabled=false|
|POST /api/assistant/context-grant|同 payload、digest、csrfToken、decision=approve-mock-once|原 ConsentStore 发放 60 秒单次 grant|
|POST /api/assistant/context-explain|同 payload、csrfToken、grant、idempotencyKey|mode=mock 的 validated ContextAnswer|

payload.version=1、provider=local-development-mock、model=learning-context-v1、question≤2000 chars、context 为共享 schema；包总量仍受原 body 12 KiB 限制。新路由读取 body 有 2 秒 deadline，不回显 Pydantic 原始输入或凭据。

复用 `authorize_runtime`、原 session/CSRF/Host/Origin/peer/proxy 检查、ConsentStore、MockAdmission、audit。缺显式 loopback MockRuntime 时 503；生产环境、远程 peer、代理标记或 Origin 不符拒绝。默认生产 app 不能只靠 env 或用户同意打开 Mock/真实 AI。

Mock 上限继承：每临时会话 20 次、全局最多 512 个 seen keys、2 并发/每会话 1 并发，重复 key 拒绝；账本不可用 fail-closed。该 ledger 仅单进程本地开发，不能用于公开分布式计费。真实 AI 预算继续为零、禁用；没有真实 token/cost 消耗，没有 retry 或外部连接。

本地解释为有界同步函数，遵循原输出 ID 白名单；不执行 arbitrary code/工具/导航/grade。取消 HTTP 请求不会形成后台外部工作；浏览器阻止旧快照结果覆盖新快照。尚无生产账户、共享部署配额或真实 Gemini 兼容性验收。

测试结果：新专项 34 passed；完整安全副本 Pytest 960 passed、27 skipped、1 deselected，原 Git 元数据检查另 1 passed。隔离说明与最终结果见 TEST_RESULTS。
