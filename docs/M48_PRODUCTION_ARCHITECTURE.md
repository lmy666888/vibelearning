# M4.8 — Production architecture / actual boundaries

2026-11-04。结论：本地基础设施实现，公开 Beta 尚未就绪。M4.7 未发现完成证据，未假定其存在。

## 已实现

React/TS/Vite/Zustand 保持三个 Lab 的本地科学与评分权威；3D 动画、科学积分、算法 trace 不发送服务器，不新增 WebSocket。既有 LearningContext v1 校验器仅传白名单、有界、版本化快照，原概念/课程/实验 ID 不变。

FastAPI 新增可显式组合的 LearningRuntime：PyJWT RS256 verifier → 服务器 invitation binding → Principal → PostgreSQL repository。PostgreSQL pool 默认最多 8 连接、最多 64 等待者、获取超时 .75s；SQL statement 3s、lock 250ms、idle transaction 5s。事务 SET LOCAL owner context；user row FOR UPDATE 序列化同用户跨会话修改，不能信任客户端 owner。与原 SQLite reference service 并存，未做 SQL 字符串方言转换。

Alembic 接续既有 001 SQL，新增 002 身份映射/撤销/共享限流与独立 AI accounting schema。应用角色与 budget 角色分离，均禁止 superuser/BYPASSRLS；迁移拥有者不进入应用池。

独立 PostgresBudgetLedger 实现跨 pool 原子预留/记账、重放阻止与 kill switch；真实 adapter 仍硬禁用，新账本尚未接真实 provider dispatch。原 Redis 治理不被删除或冒充新共享 authority。

## 默认状态与缺口

main 不从环境开关安装合成身份；learning_runtime 未安装时返回原安全 401/503。真实 IdP、登录回调、用户 enrollment、浏览器账户 UI、真实跨设备 E2E 尚未接通。HTTP sync client 已实现但不会自动上传匿名历史，不是假装有云账号。生产池/运营 bootstrap、备份恢复和 TLS 尚未验证。健康端点可存活不表示这些产品 gate 已通过。

```mermaid
flowchart LR
 U[Anonymous learner] --> UI[React / bilingual workspace]
 UI --> Z[Zustand / offline drafts]
 Z --> SIM[Local math / physics / deterministic CS / Three.js]
 UI --> CT[Versioned minimized LearningContext]
 CT --> MOCK[Local explanations / explicit HTTP Mock]
 UI -. optional account host integration pending .-> HTTP[Same-origin bounded sync HTTP client]
 HTTP --> API[FastAPI learning routes]
 API --> ID[PyJWT verifier + server identity binding]
 ID --> OWN[Principal / ownership / generations]
 OWN --> PG[(PostgreSQL + FORCE RLS)]
 OWN --> Q[Atomic per-user request counters]
 PG --> MIG[Alembic 001 → 002]
 MOCK -. real dispatch disabled .-> B[Durable PostgreSQL budget ledger]
 B -. no authorized transport .-> G[Disabled Gemini adapter]
 UI --> V[Language-matched finite video catalog]
 UI --> CONS[Existing consent owner / noop analytics]
 CONS --> PRE[Offline PostHog preparation only]
```

证据：backend/app/learning_sync/{api,identity,postgres,runtime,migrations}.py、app/governance/postgres_budget.py、frontend/src/sync/{queue,http}.ts、learningContext/context.ts。仅测试显式注入合成 Runtime；没有可由 header/env 激活的测试认证后门。
