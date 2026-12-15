# M5.2 Guided Local Activation

**本文件是待审批操作手册，不是已执行记录。** 当前没有持久库迁移、真实Google登录、真实邀请或数据删除。先看 `M52_ACTIVATION_READINESS.md` 的精确目标与停点。

## B. Google OAuth Setup — Owner操作

以下Console操作由Owner在自己的浏览器完成。不要在聊天发送密码、Client Secret、JSON凭据、session cookie、ID Token或DSN。Agent没有登录Console或修改其设置。

1. 打开 [Google Cloud Console](https://console.cloud.google.com/)，选择Owner已有且有权限的项目。没有项目时先由Owner决定；本次不自动新建项目、不启用billing或AI服务。
2. 进入 **Google Auth Platform → Branding**；初次配置选择Get Started。App name可设`VibeLearning AI Local Beta`，support/contact email使用Owner自己的有效地址。Logo可暂不添加。官方UI流程见 [Consent setup](https://developers.google.com/workspace/guides/configure-oauth-consent)。
3. **Audience**：个人账号与跨组织同学通常选External，保留Testing。Internal只适用于项目所属Google Workspace/Cloud Identity组织的用户，不是因为使用NYU邮箱就自动可选。
4. 在Audience/Test users中登记Owner及已获同意的测试账号。**Google对仅openid/email/profile的Testing应用有例外，test-user列表不能替代本项目邀请授权**；具体组织策略仍可能阻断OAuth。[官方状态说明](https://developers.google.com/identity/protocols/oauth2/production-readiness/overview)
5. **Data Access**仅保留basic identity：`openid email profile`（Console可能显示userinfo.email/profile完整名称）。不加Drive、Gmail、offline_access或其他敏感scope。
6. **Clients → Create client**，类型选择 **Web application**。名称例如`VibeLearning Local BFF`；不要选择Desktop、SPA或Android。
7. **Authorized redirect URIs**精确添加：

   ```text
   http://127.0.0.1:8000/api/auth/google/callback
   ```

8. **Authorized JavaScript origins**：当前流程没有Google浏览器SDK，不依赖此字段；可以留空。若为后续一致性登记本地origin，只填`http://127.0.0.1:5173`，不带路径。**不要新增React OAuth callback**。
9. Client ID与Client Secret只保存在本机新增私密配置中。ID不是API key；不要把现有Gemini key用于OAuth。不要把下载的client JSON放进项目或聊天。
10. 保留Testing；不在本阶段发布OAuth app。真实登录前，另行确认允许使用哪些Owner授权账号。Workspace管理员策略只能由有权限者处理，不绕过。

回调的scheme、127.0.0.1、8000、`/api/auth/google/callback`及是否有尾斜杠必须完全一致；`localhost`与`127.0.0.1`不同。`redirect_uri_mismatch`时对照Console、`M52_GOOGLE_REDIRECT_URI`、`M52_BACKEND_ORIGIN`，重启backend后再试；不要关闭state/nonce/PKCE验证。[Web-server flow / loopback规则](https://developers.google.com/identity/protocols/oauth2/web-server)

代码受信Discovery、issuer、authorization、token、JWKS地址已公开核验；创建client和检查公开metadata都不等于真实登录通过。

## C. Gate DB v2 — proposal only; not authorized or executed

Plan: **`m52-local-activation-v2`**. This section supersedes every v1 cluster,
credential and migration command. Do not execute the old instructions. Google
Console setup is owner-reported complete; no real credential use is approved.

### C1. Exact target and four connection profiles

| Item | Proposed value |
|---|---|
| PostgreSQL | Homebrew major 17; previously reported 17.11, not probed in this remediation |
| Binary entry point | `/opt/homebrew/opt/postgresql@17/bin`; resolve once to `/opt/homebrew/Cellar/postgresql@17/<verified-version>/bin` and pin binary hashes |
| Data | `/Users/mingyi/.local/share/vibelearning-ai/postgres17` |
| Socket | `/Users/mingyi/.local/run/vibelearning-ai` |
| Socket port identifier | `55432`; **no TCP listener**, `listen_addresses=''` |
| Log | `/Users/mingyi/.local/share/vibelearning-ai/postgresql17.log` |
| Private configuration | `/Users/mingyi/.config/vibelearning-ai/m52` |
| Identity receipt | `/Users/mingyi/.config/vibelearning-ai/m52/cluster-identity.json` |
| Database | `vibelearning_beta`, owned by `vl_migrator`, created from inspected `template0` |
| Bootstrap profile | Explicit socket + 55432 + database `postgres` + user `vl_bootstrap`; bootstrap only |
| Migration profile | Same socket/port + `vibelearning_beta` + `vl_migrator` |
| Runtime profile | Same socket/port + `vibelearning_beta` + `vl_beta_app` |
| Invitation profile | Same socket/port + `vibelearning_beta` + `vl_beta_inviter` |

Bootstrap is the dedicated cluster's administrative superuser, never a Web
credential. Other three roles: LOGIN, NOSUPERUSER, NOBYPASSRLS, NOCREATEDB,
NOCREATEROLE, NOREPLICATION, no memberships; limits 4/12/2 respectively.
Application roles own no objects. Cluster limit 24, runtime pool 8,
`shared_buffers=64MB`, socket permissions 0700. Do not connect to 5432/5433,
any academic database, localhost TCP, or an automatically discovered server.

### C2. One preflight, before any future creation

Perform the steps below in order and record each as PASS/FAIL/NOT EXECUTED.
A filesystem inventory **cannot prove role absence or an empty database**.
Those checks remain pending until an expressly approved connection.

1. Verify source hashes from the v2 review. Reject dirty approval-critical changes.
2. In a clean process environment, resolve the major-17 Homebrew prefix; verify
   the resolved `postgres`, `initdb`, `pg_ctl`, `psql`, `pg_config` are from the
   same versioned installation, owner/root controlled, not writable by others.
   Probe version and record binary hashes only after approval. The helper
   `validate_binary_evidence` validates supplied evidence shape/location, not
   the truth of a caller-supplied version or hash. Do not fabricate that evidence.
3. Reject inherited **all `PG*`** variables, including PGHOSTADDR, PGSERVICE,
   PGSERVICEFILE, PGSYSCONFDIR, PGPASSFILE, PGPASSWORD and PGOPTIONS. Connection
   strings allow exactly host/port/dbname/user. Reject password, hostaddr,
   service, options, multi-host lists and omitted values. Do not log a rejected
   DSN. Operator processes use `env -i`, explicit binary and all four parameters;
   interactive `psql` must use `-X -W` and scripts `-v ON_ERROR_STOP=1 -f`.
4. `lstat` every ancestor and target. Reject symlinks (including dangling links),
   unexpected owners, group/world-writable parents and non-directory ancestors.
   Dedicated directories must be owner 0700; credentials/receipt/log owner 0600,
   regular files with one hard link. Check data parent, data, socket, log,
   private folder, runtime.env and **all four** reserved passfile paths.
   Validate existing generic ancestors; do not chmod/adopt them to make a check
   pass. Do not use `mkdir -p`/`exist_ok=True` as a way to adopt existing targets.
5. Inventory dedicated socket directory and postmaster.pid/PG_VERSION/config
   metadata. Unexpected socket/lock/PID/state => UNKNOWN. Never probe a server
   just because a socket has the expected filename. A PID alone is not identity.
6. Classify using the table below. `filesystem_preflight` is a conservative
   read-only helper; it never upgrades an existing tree to RESTART and never
   writes a receipt. Invalid/unavailable binary evidence is a stop, not FRESH.
7. At the approved bootstrap connection only, verify system identifier with
   `pg_control_system()`, canonical `SHOW data_directory`, socket directories,
   listen_addresses, port, server version, cluster owner and authentication
   configuration. Compare actual configuration/HBA includes against the approved
   files; reject `trust`, TCP listeners and unexpected include paths.
   Before **any** role/password/database change, inventory all roles, memberships,
   database names/owners, tablespaces and role/database settings. All proposed
   names except the new bootstrap role must be absent. Do not reset an existing
   role's password. Take an advisory setup lock for cooperating operators; it
   does not protect against a separate superuser, so no concurrent administration.
8. Before migration, use the exact migration profile and verify connection identity
   again. Inspect `docs/M52_GATE_DB_PREFLIGHT.sql` on that connection. Only the
   stock system objects, public schema and plpgsql extension are permitted.
   The ownership-dependency inventory plus explicit relation/routine/type/schema/
   extension/default-ACL/FDW/publication/subscription/large-object checks replace
   the old pg_tables count. Any migration history or extra object is NOT FRESH.
   No attempt is made to repair/clear a changed template or tampered system catalog.
9. Retain a non-secret, owner-reviewed identity/activation receipt only after SQL
   identity, catalog and ACL checks. Receipt fields: plan, canonical data_directory,
   socket, port, major, decimal system_identifier, filesystem device and inode;
   retain separate binary hashes, migration head, ACL inventory and check evidence.
   Never synthesize this receipt from path names alone. Runtime checks private
   files, data inode, PID/socket lock consistency, server start time and SQL identity.
   It does not receive broad catalog-reader or superuser privileges just to read
   pg_control_system. A missing/mismatched receipt keeps startup disabled.

| State | Meaning | Allowed next step |
|---|---|---|
| FRESH | No dedicated resources exist; ancestors safe; binary evidence valid | Ask owner to authorize exact creation; catalogs still NOT EXECUTED |
| PARTIAL | Any expected resource exists without a complete verified activation | Stop; inventory only under separate diagnostic authorization |
| RESTART | Previously completed owner-verified cluster, same identity/config/ACLs; stopped or running state explicitly established | Resume only within an existing valid lifecycle authorization; never initialize |
| UNKNOWN | Symlink, unsafe mode/owner, conflicting config, unexpected socket/PID or unverifiable state | Stop; manual review; no automatic fallback |

PARTIAL and UNKNOWN always stop. Existing files are not permission-repaired,
truncated, overwritten, reinitialized, deleted or downgraded automatically.

### C3. Future authorized operation sequence (not an executor)

This package does **not** supply an auto-activation command. A later Gate DB
approval must authorize the exact steps and resolve pending diagnostics first.

1. Recheck FRESH and all source/binary/path facts. Atomically create only absent,
   approved directories using owner-only modes, no symlink traversal and exclusive
   creation. Validate each parent immediately before use. A race/failure stops.
   No credentials, folders or services were created by this remediation.
2. Initialize once with SCRAM local auth, host reject, hidden bootstrap password,
   UTF8 and no locale; use the pinned major-17 binary and exact data path.
   Start with exact private socket, port 55432, empty listen_addresses, limits
   above, and exclusive owner-only log creation. If log/data/socket already
   exists at the FRESH stage, stop rather than truncate/adopt it.
3. Verify bootstrap identity/config/catalog before writes, including all three
   proposed roles and database absence in a single precheck. Create the three
   nonprivileged roles together in one explicit transaction; on any failure
   roll back and terminate the process (not an interactive prompt that continues).
   Set distinct SCRAM passwords via a reviewed local hidden-entry operator path;
   never SQL literals, DSNs, shell arguments or logged statement parameters.
   No automatic password changes for existing names.
4. Create `vibelearning_beta` from inspected template0, owned by migrator, as a
   separate step; CREATE DATABASE cannot share the role transaction. A failure
   is PARTIAL even if role creation committed. Stop and preserve evidence.
5. Exact migrator profile, interactive password, no libpq inherited environment;
   verify live identity/config and comprehensive empty-catalog preflight first.
   In the same held connection, call existing `migrate(connection, '003')`
   inside the operator SQLAlchemy transaction. Do not use a bare Alembic CLI,
   replay individual SQL files, `head` without checking the reviewed graph,
   down migrations or implicit environment credential lookup. The existing
   runner/env and chain 001→002→003 statically support a fresh database. Real
   application is NOT EXECUTED in this task. Revision 002 creates ai_operations;
   it does not authorize AI activation. Revision 003 modifies learning only.
6. Inspect committed head 003, schema_migrations 1/2/3, four content revisions,
   all 12 RLS/FORCE tables and empty learning/auth facts. No existing local or
   academic records, browser caches or fixture users are imported.
7. Run **only** `docs/M52_ACTIVATION_GRANTS.sql`, after identity verification on
   the same guarded target. It requires a clean ACL baseline, no role membership
   or runtime ownership; transactionally narrows privileges and checks effective
   privileges and RLS. A second run or partial grants is a stop, not idempotent
   repair. An error must roll back and terminate the operator batch.
8. Validate full positive/negative privilege matrix under the new roles in
   controlled transactions. Persist an owner-reviewed receipt only after success.
   Real runtime/synthetic or real account traffic has its own approval gate.

There is **no atomic transaction** across initdb, role creation, CREATE DATABASE,
migration and grants. A committed stage is preserved if a later stage fails.

### C4. Separate credential paths and creation policy

| Profile | Reserved path under `/Users/mingyi/.config/vibelearning-ai/m52/` | Default authentication / process |
|---|---|---|
| Runtime | `runtime.pgpass` | Only one exact vl_beta_app row; explicit libpq passfile argument to Web pool |
| Invitation administrator | `inviter.pgpass` | **Do not create by default**; invitation CLI requires TTY + hidden password entry |
| Migration operator | `migration.pgpass` | **Do not create by default**; separately approved hidden operator entry |
| Bootstrap administrator | `bootstrap.pgpass` | **Do not create by default**; hidden bootstrap entry only |

Runtime never receives another passfile or PGPASSFILE. Invitation CLI never reads
runtime.env, default ~/.pgpass or another role's credential: it validates its
profile before prompting, requires a nonempty interactive password and sends it
explicitly to the driver. Configure no credentials in DSNs. The runtime's fixed
path is checked for owner/mode/link safety and a single exact-host/port/database/
role row; wildcards, extra rows, foreign roles and empty passwords are rejected.
Password colon/backslash escaping follows libpq pgpass rules.

Future credential creation must: validate all parent components, create absent
private directories exclusively with 0700, open the parent with O_DIRECTORY and
O_NOFOLLOW, create the leaf using dir_fd + O_CREAT|O_EXCL|O_NOFOLLOW and 0600,
verify fstat owner/mode/link count, write once and close. Do not chmod an unsafe
existing file into compliance. Any partial write stops; no automatic unlink or
retry. This algorithm is a reviewed requirement, **not executed credential
creation**; no password manager dependency or credentials are added here.

Threat model: separation prevents accidental secret propagation to the Web
process and least-privilege operator mistakes, and removes a stored inviter
password by default. Two files owned by the same OS UID are **not** an RCE
boundary. A compromised owner process can read/replace files, impersonate the
server, change receipts or attach to processes; DB RLS also does not protect
against arbitrary trusted BFF SQL setting another owner context. Strong OS
account/service isolation is a later independently approved hardening step.

### C5. Failure and recovery matrix

Only inspection is permitted after an unexpected state. SQL diagnostics below
require a **new explicitly approved** connection; none is run in this task.

| Failure state | Read-only evidence to collect later | Prohibited automatic operation | Forward recovery / approval |
|---|---|---|---|
| A: initialized, roles absent | PG_VERSION/control identity/config, role inventory | initdb again; delete cluster | New approval for verified remaining setup |
| B: some roles, no database | Role attributes/memberships/owners; database list | Reset passwords, overwrite roles | Review which transaction committed; approve exact missing steps |
| C: database, no migration | Exact owner/template/catalog inventory; no history | Assume empty from table count | New approval after comprehensive preflight |
| D: migration interrupted <003 | Head/history, object/constraint inventory, transaction outcome | Replay SQL, downgrade, manual stamp | Controlled forward migration only after backup/compatibility review and approval |
| E: 003 committed, no grants | Registry, RLS/policies, owner and effective ACL inventory | Enable Web based only on head | New approval for clean-baseline grant stage |
| F: partial/uncertain grants | Effective table/column/database/schema privileges, PUBLIC, default ACLs, memberships and ownership | Rerun grants to conceal unexpected rights | Determine whether transaction rolled back; approve a specific ACL correction, not blanket revoke |
| G: runtime readiness failed | Sanitized code, identity receipt/PID/socket/config/head/registry/ACL metadata | Try SQLite/another DSN, import old data, weaken checks | Stop Web; retain data; new approval if repair changes DB/config |

Completed verified restarts are distinct: inspect files and prior receipts first,
use only the pinned `pg_ctl -D <exact-data> status/start/stop` under an authorized
lifecycle, retain passwords/tenant/key/data. **Never run initdb on restart.**
Expected later start options remain `-k <exact-socket> -p 55432 -c listen_addresses=''`
and `-c unix_socket_permissions=0700 -c max_connections=24 -c shared_buffers=64MB`;
start log is the exact existing verified log. Normal shutdown is `-m fast stop`
after stopping dependent processes. Any stale PID/lock, uncertain running state,
changed identity or permissions returns UNKNOWN; do not delete PID/socket files.
No Homebrew service or 5432/5433 lifecycle commands are part of this plan.

## D. Real Google / Web / invitation activation — separate, unapproved

Do not create runtime.env or session encryption keys, read real OAuth credentials,
start Uvicorn, create invitations, test real login or perform learning deletion
under Gate DB. Completing Google Console configuration is not authorization to
use its secret or authenticate.

For a later separately approved local activation:

- Keep the existing origin/callback/CSRF/PKCE/session and tenant stability rules.
- Validate private runtime.env with the same symlink/owner/mode checks before
  parsing, `interpolate=False`; reject unexpected names. Never `source`/`cat` it.
- Use a clean allowlisted process environment with PYTHON_DOTENV_DISABLED=1;
  never read backend/.env as a fallback. No `PG*` names are allowed.
- Runtime DSN has exactly the four non-secret fields from C1. Passfile and receipt
  paths are fixed in `local_gate.py`; no configurable inviter/bootstrap secret is
  accepted by the Web process. Preserve tenant UUID and encryption key on restart.
- `configured_runtime` validates parameters/private files before pool creation,
  verifies the first DB transaction before IdP discovery, and attaches a read-only
  verification guard before business operations in each transaction. Failure
  closes resources; account readiness stays unavailable, not SQLite-backed.
- Invitation CLI uses its exact non-secret M52_ADMIN_DSN, clean environment,
  hidden TTY database-password and email input, and live verification before any
  write. Create/revoke still requires account-specific approval. No inviter
  passfile is created or passed to Web.
- Existing anonymous local learning remains available; it is not imported into
  the new PostgreSQL database. Real account acceptance below remains NOT EXECUTED.

## E. Manual Acceptance Checklist — 真实账号授权后

每项记录日期、PASS/FAIL/NOT EXECUTED和脱敏证据。不要把Mock结果填在Real列，不删除Owner数据。

1. 无登录打开首页和已有课程，匿名LocalStorage仍可用；登录后不自动导入。
2. Owner手动点击账号菜单→Continue with Google；确认Google consent的client/项目与预期一致。Agent不输入Google密码/MFA或操纵其他人的Google会话。
3. Google回到精确backend callback，再返回frontend；不保存含`code/state`的URL截图或日志。
4. 受邀Owner获准；另一个已授权测试账号保持不邀请，验证generic denial。不为测试临时放宽邀请或Google验证。
5. `/api/auth/me`成功后仅核对state/generation/account范围，不打印csrfToken、cookie或Google token。Cookie看名称/HttpOnly/SameSite/path/host属性，隐藏Value列。
6. DevTools测试unsafe请求缺Origin/CSRF应403，正常UI可写；不要把CSRF proof手工发聊天或关闭检查。
7. 打开ML Attention：`/?demo=local&lab=ml&topic=ml-attention&course=ml-attention`。完成一个阶段和形成性尝试，等待“已获服务器确认”，记下服务器revision/计数。
8. 用下面只读owner SQL检查事件/投影计数，不输出原答案或全文checkpoint。不要把无RLS context的0行误判为数据丢失。
9. 关闭浏览器，Ctrl+C重启FastAPI（保留配置/key），重新登录；同活动stage/checkpoint/history恢复。
10. 新建**独立浏览器profile**而非同一profile的新标签，Owner自行登录同一受邀账号，验证恢复。
11. 仅重复先前已ACK的同一事件：在浏览器Network保留原POST `/events`，Owner本机用Resend/Replay功能重放原body。不要修改id/idempotencyKey/内容，也不要导出HAR。确认revision/attempt计数不增加；若session/CSRF已过期，先重新取得正常登录再通过受控验证工具安排重放，不复制token进聊天。
12. Dashboard、owner export：导出可能含私有学习记录，只本机保存。检查不包含别人的记录。
13. Logout后me401，旧session失效；重新登录可继续。切换另一个已批准受邀测试账号时，前账号队列/草稿/进度不显示也不上传给后者。
14. 清查浏览器LocalStorage**键名**与持久化合约，不能有Google token/client secret。不要打印所有LocalStorage values（其中可能有代码草稿）。
15. 应用/代理日志不含授权code、cookie、Authorization、密码、secret或完整个人学习数据；不以打印这些值来“证明安全”。
16. 未通过项保留错误码/HTTP状态与时间；真实Owner数据不删除，删除验收只在另行批准的disposable账号进行。

读取owner数据仅限已批准账号的实际内部UUID；在C6的app-role psql中执行：

```sql
BEGIN READ ONLY;
SET LOCAL app.tenant_id = 'ACTUAL_SERVER_TENANT_UUID';
SET LOCAL app.user_id = 'ACTUAL_SERVER_USER_UUID';
SELECT count(*) AS session_count FROM learning.learning_sessions;
SELECT event_type,count(*) FROM learning.learning_events GROUP BY event_type ORDER BY event_type;
SELECT activity_id,stage,revision,prediction_attempts,practice_attempts,completed,last_activity_at
FROM learning.lesson_progress ORDER BY last_activity_at DESC;
COMMIT;
```

UUID从Owner当前成功的`/api/auth/me`账户范围本地核对；不信任任意LocalStorage owner键，也不切到其他用户。只读SQL不能证明真实Google已通过，必须同时保留真实回调/会话验收证据。

## F. Localhost Security Review

- 固定127.0.0.1同host：端口不同但cookie不按端口隔离；frontend同源`/api`代理，Origin保留5173；CORS明确允许5173。
- HTTP loopback的cookie无Secure是现有环境分支；不会因此关闭HttpOnly/SameSite/CSRF。生产HTTPS分支使用Secure/`__Host-`，删除cookie也保留这些必要属性。
- opaque session8小时绝对有效期；DB只存hash；登录轮换、退出和邀请过期/撤销、generation改变均重新验证。
- state/nonce/PKCE/RS256/issuer/audience/JWKS检查全部保留。return target只允许`/`或`/?view=my-learning`。
- 当前方案不修改proxy headers设置；未来HTTPS只信任实际受控proxy地址，不设任意forwarded IP信任。
- 浏览器本地cache是命名空间隔离，不是对恶意同源JS/系统共享用户的加密隔离；共享设备应另评审“忘记此设备”与留存。
- 当前未发现需要降低cookie安全性的本地代码修复。真实Google、持久SCRAM、真实HTTPS与实际代理仍按分层结果记录。
