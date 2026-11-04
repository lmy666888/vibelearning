# M4.8 — Baseline audit and preservation

2026-11-04。本文件是 Gate A 当前事实，不是生产 readiness 声明。

## Git / preservation

分支 feat/release-hardening-scientific-qa，HEAD 3f51e2a7e36befda340ce2df27d242130a661a74。M44 7a676f7、M45 4d79677、持久化基础 0f9a61b/c8300a8 与 M46 3f51e2a 均实读 git log 确认。原 App/Landing/Physics pointer-capture、consent UI、reviewer package、beta E2E、benchmark 与 14 张截图仍在工作区，未丢弃。735 个非凭据源/文档/截图文件的初始 hash 存在项目外 /tmp；没有读 .env/secret 值。用户当前 5173/18061 服务不动，本轮测试另用自有 18081/5174。

## Verified capability inventory

|分类|真实能力与证据|生产缺口|
|---|---|---|
|Implemented and committed|3 Labs、6 physics engines、Math core、CS 原3算法与新增5参考算法、真实 Three.js Twin、时间线、LearningContext v1、严格语言资源；M44–46 报告与源码对应|并非真实硬件遥测或完整 SaaS|
|Implemented but uncommitted|旧 consent UI/no-op adapter、reviewer package、pointer-capture 修复、beta E2E/benchmarks|保持，不重复创建或混入无关提交|
|Implemented with mocks|旧及新 context HTTP Mock、测试专用 SQLite learning service + synthetic identity overrides|Mock 不代表 Gemini/真实 IdP/PG runtime|
|Implemented but disabled|正式 Judge、真实 Gemini、生产 analytics、未配置的 learning API|不能因配置/同意绕过安全门槛|
|Database foundation|001 SQL up/down + RLS；private Unix-socket PostgreSQL CLI 校验脚本|没有 Python PG driver/repository，schema 与 SQLite 服务不直接兼容|
|Sync foundation|严格 batch/owner/generation/idempotency/revision/queue/export/delete 协议|原 require_principal 恒401、require_service 恒503；UI/真实跨设备未接线|
|AI accounting foundation|旧单进程参考 ledger / 既有 Redis 治理、zero external provider|新 context route 仍使用本地 MockAdmission，不能当生产 shared budget|
|Resource governance|6 个真实历史登记资源、严格语言/明确 opt-in/官方播放|0 人工教学批准；无授权 live search、无新增课程已核实视频|
|Designed only|生产账户、分布式配额、完整云同步、外部 analytics、云备份/部署|依赖、provider 与基础设施审批/实测尚缺|
|M4.7|当前分支未找到 M47/M4.7 完成报告或实现提交证据|状态 not confirmed，不能当作依赖已完成|

## 实际基线检查

TypeScript passed；Vitest 1106 passed/66 files；production build passed（原大 chunk warning）。安全副本 Pytest 960 passed/27 skipped/1 deselected，原 Git ignore metadata 另1 passed；1 既有 httpx deprecation warning。已有 PostgreSQL CLI schema/RLS 验证重新运行成功；不把它称 Python 应用 PG 集成。

完整三浏览器基线已在独立 Mock backend 上执行：476 passed、31 skipped、0 failed，6.6m。没有修改业务源码来“修复基线”。用户服务保持运行，真实 provider 不调用。先前结果仅作历史背景，不算当前基线。

## Gate B 依赖

venv 没有 psycopg/pool、JWT/crypto、Alembic/SQLAlchemy/Authlib。依赖方案见 M48_DEPENDENCY_PROPOSAL。批准前停止相关安装/运行时接线；继续独立内容治理、disabled analytics adapter、内存/安全审查与部署准备。缺真实 IdP/部署/真机仍独立标记，不重新定义生产成功。
