# M4.8 — PostgreSQL and migrations

2026-11-04。真实 PostgreSQL 17.11 Unix socket 集成已执行；不是 SQLite 结果。

## Schema 与工具

保留 backend/migrations/001_learning.up.sql/down.sql 原字节及既有 version ledger。Alembic 001 adopts original SQL，移除原外层 BEGIN/COMMIT 由 SQLAlchemy/Alembic connection transaction 接管；DO block 的 %I 保持原样交给无参数 DBAPI execute，避免驱动误当 placeholder。

002 增加 identity_bindings、revoked_tokens、rate_counters，及独立 ai_operations.control/counters/reservations。现有 users/sessions/events/progress/preferences/feedback/assessment references/deletion receipts 不改 ID 或评分含义。没有为了规划创建未消费的资源历史/分析表。

PostgresLearningService 使用列名明确的 %s bound SQL。真实 schema 的 timestamptz、event_version、schema_version、state_version 与 SQLite reference 的 numeric/revision 分开实现；wire projection 对外继续 revision。用户行 FOR UPDATE 保证并发设备不会互相覆盖。

## 实际验证

测试集群由 test_m48_postgres.py 自有临时0700目录和 Unix socket，listen_addresses=''，无 TCP、不连接现有数据库。现有 psql verifier 9 个检查通过。新测试覆盖旧001库升级、重复up、002→001→002、失败DDL事务回滚/恢复、RLS isolation、真实仓储/API、不同pool恢复、删除与generation、限流和负载。

应用 pool 拒绝 rolsuper/rolbypassrls。部署角色模板 deploy/m48/postgres-roles.sql 默认为 NOLOGIN，不创建密码或实际授权用户。002 回滚重建后需重放 GRANT，不能假定 ACL 自动恢复；测试已发现并修正这一验证路径。

## 操作与限制

migrate(connection, revision='head') 只接受显式管理连接，不自动读 dotenv、DSN 或在启动时迁移。迁移前必须备份/禁写，单个 operator 运行；应用 role 无 DDL 权限。001 downgrade 主动拒绝破坏性删除；回到更早状态要审批并恢复备份。002 downgrade 会删除新身份/运营记录，只能在禁写/备份后执行，不能作为普通滚动回退。

新旧服务业务转移规则需保持 parity；当前已覆盖主要场景，但不是所有 SQLite 测试自动参数化成 PG。生产 TLS、HA/PITR、迁移锁竞争、恢复演练、完整 drift tooling 与托管 PG 尚未验证。已安装包与发行许可见依赖提案；不宣称任何云数据库已部署。
