# M5.2 Implementation Report

本报告基于本次实际代码修改、临时 PostgreSQL、Mock OIDC 和浏览器检查。真实 Google 登录与持久数据库上线没有执行。**本地验收通过；总体状态为 PARTIAL，待 Owner 配置与真实身份验收。**

## 1. Executive Summary

完成 invite-only Google BFF、既有 PostgreSQL Repository 的 v2 学习事实与事务投影、账号隔离离线队列、四活动恢复、My Learning、导出和删除。没有部署、提交、推送、访问真实凭据或迁移任何既有数据库。原匿名学习保持可用，旧匿名记录不自动上传。

## 2. Baseline and Git State

分支 `feat/release-hardening-scientific-qa`；HEAD `2f21b19f5ea413a7e781939c8911c711f9b5da0f`。起始工作区只有14张未跟踪截图，均保留。现有001/002与前端依赖声明/lockfile经字节比较未变。实际确认课程与47活动注册结构、已有学习 API/Repository、RLS、原本未安装 Runtime 的 FastAPI 启动路径。本次没有安装依赖、Git commit/push/merge、回滚工作区或改动独立学术 Part II 数据库/Azure。

## 3. Implemented Features

- 显式开启的 Google Authorization Code + PKCE、nonce/state/browser binding、受信 Discovery/JWKS、密钥轮换、invite-only admission。
- 哈希 opaque session、CSRF/Origin、登录轮换、服务器退出、邀请撤销。
- 原 `learning_sessions/events/assessment_attempts` 的 v2 合约；版本化 lesson projection；幂等与跨设备 revision 冲突；同事务证据/完成投影。
- 四个活动的账号学习、数值答案、模型 checkpoint 与独立浏览器恢复。
- My Learning、形成性次数/阶段/服务器时间、分页历史、导出与学习数据删除。
- 账号/generation 隔离的模型缓存、补充本地证据、Python 草稿和 pending queue；停止旧 worker，忽略迟到 ACK。

## 4. Architecture Diagram

```mermaid
flowchart LR
  U[Browser / React] --> A[Anonymous local learning]
  A --> L[Existing anonymous LocalStorage]
  U --> S[Explicit Google sign-in]
  S --> B[FastAPI BFF / PKCE callback]
  B -. owner configured; successful tests use Mock .-> G[Trusted Google OIDC / JWKS]
  B --> I[Existing users + identity_bindings / invitations]
  I --> C[Hashed opaque application session]
  U --> Q[Account + generation bounded queue]
  Q -->|Cookie / Origin / CSRF| R[Existing LearningRuntime + PostgreSQL Repository]
  C --> R
  R --> T[Owner lock / admission / RLS / version / idempotency]
  T --> E[Existing learning_events + sessions + attempts]
  E -->|same transaction| P[Versioned lesson_progress projection]
  P --> D[Dashboard / history / restore / export / delete]
  D --> U
  U --> M[Existing deterministic models / CourseBridge]
  M --> Q
  L -. no automatic import .-> X[No cloud upload]
```

默认 `M52_ENABLED` 关闭，真实应用仍允许匿名访问，不因 PostgreSQL 未配置而阻断 Landing。AI、官方 Judge 和学术 Data Lake 不属于此写入链路。

## 5. PostgreSQL Migration Details

新增003，不重写001/002。增加 invitations、app_sessions、login_transactions、content_revisions 与 lesson_progress；既有 sessions/events/assessment_attempts 增量扩展。原 v1 concept projection 仍仅服务兼容 v1 报告；**v2 只有一个权威 lesson projection，来源是同一个 learning_events**，没有第二套事件源。

保留 FORCE RLS、owner-qualified FK、既有幂等/sequence/generation；新增 owner-qualified session→invitation FK。移除 PostgreSQL Repository 的 positional INSERT，export 改为显式列。新 projection 开启并 FORCE RLS。003 已在临时库 forward migration、重复升级和负约束中验证；破坏性 schema downgrade 明确拒绝。详细 grant、回滚和保留策略见 `M52_DATABASE_MIGRATION.md`。

## 6. Google OIDC Authentication

复用现有 RSA/JWK verifier 与 issuer/sub identity binding。Google-specific token policy 验证签名/算法、issuer、audience、exp/iat、nonce、subject、verified email。state/browser/nonce 只存哈希，PKCE verifier 加密且事务一次性消费。Google token 不持久化，不发到浏览器，不请求 refresh token。

HttpOnly、SameSite=Lax、host-only、Path=/；HTTPS 使用 Secure + `__Host-` cookie。8小时绝对过期、登录轮换和服务器退出；所有 unsafe account API 检查 Origin+CSRF。Mock HTTP + 真 RSA 签名和 JWKS rotation 已测。**真实 Google Console、凭据及账号登录仍 BLOCKED，不能据此宣称真实 Google 已可用。**

## 7. Invite-Only Admission

本地可信 CLI 创建/撤销，邮箱隐藏输入，私密 DSN 仅来自进程环境。单 beta tenant；ASCII email 规范化+SHA-256用于邀请匹配，稳定身份仍是 issuer/sub。原子接受、过期、撤销、接受时间与 operator attribution；同 subject 重复登录复用身份，另一 subject 不接管已接受邮箱。实际 main application + CLI 邀请、登录和 active-session 撤销已在临时库验证。无公开邀请创建接口或管理员 UI。

## 8. FastAPI Learning Runtime and APIs

实际 lifespan 调用显式配置 composition；要求专用 `vibelearning_beta` 数据库、非特权角色、003/完整 release registry、可加载的受信 provider keys。失败关闭账号功能，不做 migrations 或 memory/SQLite fallback；lifespan 关闭 pool/client。

- GET `/api/auth/google/start`, `/google/callback`, `/me`, `/csrf`；POST `/api/auth/logout`。
- POST `/api/v1/learning/sessions`, `/events`；GET `/sessions/{id}`。
- GET `/api/v1/learning/progress`, `/progress/{activity_id}`, `/history`, `/dashboard`, `/export`。
- DELETE `/api/v1/learning/account-data`；保留旧 readiness/profile/delete/signout/account-delete/preferences/feedback 兼容路由。

请求16KiB、服务批次≤10、前端每批2事件；所有请求 owner 来自认证。分页与查询均有界；export 为显式列且 owner scoped。账号学习数据删除提升 generation；身份绑定/最小安全 metadata 保留，旧 cookies/队列失效，重新登录后为空学习记录。

## 9. Frontend Authentication and Synchronization

顶栏可访问账号弹出菜单，中英文覆盖 anonymous/signing-in/authenticated/denied/expired/unavailable/offline/signing-out。只有服务器 ACK 才显示账号保存成功。

扩展既有 `sync/queue.ts`、`sync/http.ts`，复用 Zustand 与模型 snapshot bridge。账户只从 `/auth/me` 进入内存，不能靠 LocalStorage 选择 owner。owner/generation 切换 remount；storage facade 在模型创建时固定命名空间，避免卸载的延迟保存写入另一账号。Supplemental activity records 复用原 store factory 建立隔离本地 cache，不导入云端主事实；匿名过程回顾不混入账号界面。Python/浏览器练习草稿含内存 fallback 同样隔离且不上传。

## 10. Four-Activity Coverage

| Activity | Cloud checkpoint / independently verified practice | Actual browser coverage |
|---|---|---|
| `ml-attention` | Q/K/V四元素、causal、row；权重与输出坐标 | 七阶段、离线、两个独立浏览器、恢复QKV、导出删除 |
| `math-derivatives` | function model、a/h/probe；割线与原固定数值练习 | 七阶段、第二浏览器恢复a；匿名原 Mathematics Journey 保留 |
| `uniform-electric-field` | 原验证器验证SI参数；qEy/m及电场翻倍 | 七阶段、第二浏览器恢复Ey；无需恢复摄像机/每帧轨迹 |
| `reverse-linked-list` |0–12整数、合法 deterministic trace step；反转首末值 | 七阶段、第二浏览器恢复step；不执行学生代码 |

课程 lesson IDs 与 `frontend/src/curriculum/catalog.ts` 的 `pro:lesson:<activity>` 一致。release/content/assessment revision 明确为1，未知版本拒绝。其余43活动保持已有 local-only 模式，不宣称跨设备同步。

## 11. Personal Dashboard

Lazy My Learning：实际 owner progress、标题/阶段/完成、最后服务器活动时间、Resume、分页 history、已开始/完成/形成性尝试汇总、empty/loading/error states、导出和删除。无合成账号数据注入真实 Dashboard、无学习时长/GPA/mastery 推断。浏览器测试使用的合成身份/数据只存在于临时 fixture。

## 12. Offline and Conflict Handling

先持久化 bounded pending fact，再显示 provisional state；写入失败明确提示。指数退避+jitter，上限30秒；online重试。幂等 digest 允许“数据库已提交但 ACK 丢失”重复请求；不同 payload 相同key拒绝。session revision + lesson projection revision 处理两设备并发。409读取服务器状态后暂停，明确重试才继续；旧generation、无效顺序和授权失败停止自动重放。登出中取消请求/定时器，丢弃迟到结果。离线首次打开无法从缓存自行恢复身份，需服务器重新确认。

## 13. Security and Privacy

只采集形成性 milestones 与有界输入；不采集任意文本/鼠标流、草稿、Google token、完整AI聊天、隐藏用例。hash邮箱属于伪名化而非匿名化。保留既有安全 gates，不激活 Analytics/AI/Judge。无新增依赖。

35项负向场景的实际证据索引见 `M52_TEST_RESULTS.md`，包括错误 state/nonce/PKCE/signature、邀请撤销、CSRF、RLS、forged owner、并发、失效generation、storage failure、logout in flight。缓存没有抵御共享操作系统账户、恶意扩展或同源脚本读取的加密隔离；不能把命名空间隔离称为设备加密或合规认证。

## 14. Actual Tests and Results

以 `M52_TEST_RESULTS.md` 为逐项执行记录。全量 Pytest（环境模块/浏览器 wrapper单独）1104 PASS、27 SKIPPED；环境模块6 PASS；M52 backend29 PASS包含在主计数中。Vitest1299 PASS（90 files）；专用真实PostgreSQL+Mock Google浏览器8 PASS，Python wrapper1 PASS。Chromium最终全量回归254 PASS、21 SKIPPED（275 collected）；跳过原因见测试记录。绝不把 wrapper 与 nested browser 场景重复相加。

TypeScript、生产构建、diff/历史 migration/dependency锁检查通过。构建输出放项目外。旧大型3D/Monaco chunk告警仍在，不声称已解决性能债务。

## 15. Known Limitations and Blockers

- 真实 Google 登录、OAuth audience/redirect 配置、真实 HTTPS cookie/proxy：Owner configuration BLOCKED。
- 没有迁移/部署持久数据库，没有公开beta，没有负载/持续运行或外部渗透验收。
- 只同步四活动；补充参考练习和Python草稿留在账号隔离本机cache，不导入主学习事实；其余43仍是浏览器 local-only。
- 不自动导入旧匿名数据；不上传每帧状态/摄像机；Physics恢复参数并从暂停状态开始。
- 存储满/损坏、语义冲突的队列保留并阻断，需要用户重试/后续恢复工具；不悄悄丢弃。
- 发布版本目前通过显式manifest与代码审查管理；修改题意/评估规则必须提升revision，尚无自动内容hash发布流水线。
- Invites采用单tenant/ASCII邮箱；无自动重新邀请、设备管理、scheduled retention worker或完整login anti-abuse服务。
- Security metadata/identity tombstone保留策略已说明，不能宣称彻底清除所有身份或第三方Google数据。

## 16. Owner Setup Checklist

见 `M52_OWNER_SETUP.md`：Google Web OAuth client与测试受众、精确callback、私密配置、专用数据库迁移/grants、单tenant邀请、仅loopback启动、真实受邀/未受邀/撤销/两浏览器/删除验收。**本次不需要用户在聊天发送任何secret。** 持久数据库迁移、公网HTTPS部署和真实服务激活按原安全边界另行审批，不自动执行。

## 17. Next Development Recommendations

先完成真实Google与专用持久PostgreSQL验收，再评审TLS/日志/备份恢复、秘密轮换与邀请管理。随后按活动独立扩展版本化checkpoint/服务器评估、用户可见的队列冲突恢复、可选“忘记本机账号缓存”和明确留存策略。个性化AI与更多学习分析必须建立在已验证的真实事件/授权基础之上，不能把阶段记录当mastery。没有开始下一里程碑。

## 18. File-by-File Change Summary

下表列出本次文件；不包含保留的14张用户截图。所有修改留在工作区，等待审查。

| File | Change |
|---|---|
| `backend/alembic/versions/003_account_learning.py` | Additive003与禁止破坏性downgrade |
| `backend/app/learning_sync/account_config.py` | 复用Repository / v2合约、投影、readiness或显式配置 |
| `backend/app/learning_sync/account_contracts.py` | 复用Repository / v2合约、投影、readiness或显式配置 |
| `backend/app/learning_sync/account_repository.py` | 复用Repository / v2合约、投影、readiness或显式配置 |
| `backend/app/learning_sync/api.py` | 复用Repository / v2合约、投影、readiness或显式配置 |
| `backend/app/learning_sync/bff.py` | Google BFF、身份与邀请可信边界 |
| `backend/app/learning_sync/identity.py` | 复用Repository / v2合约、投影、readiness或显式配置 |
| `backend/app/learning_sync/invite_admin.py` | Google BFF、身份与邀请可信边界 |
| `backend/app/learning_sync/oidc.py` | Google BFF、身份与邀请可信边界 |
| `backend/app/learning_sync/postgres.py` | 复用Repository / v2合约、投影、readiness或显式配置 |
| `backend/app/learning_sync/runtime.py` | 复用Repository / v2合约、投影、readiness或显式配置 |
| `backend/app/main.py` | 显式Runtime lifespan、auth路由与CSRF/CORS headers |
| `backend/migrations/003_account_learning.up.sql` | Additive003与禁止破坏性downgrade |
| `backend/tests/test_m48_postgres.py` | 临时PG / Mock OIDC / main/CLI / 安全或浏览器集成验证 |
| `backend/tests/test_m52_account.py` | 临时PG / Mock OIDC / main/CLI / 安全或浏览器集成验证 |
| `backend/tests/test_m52_browser.py` | 临时PG / Mock OIDC / main/CLI / 安全或浏览器集成验证 |
| `docs/M52_AUTH_SECURITY.md` | 实施、安全、迁移、同步、测试或Owner设置文档 |
| `docs/M52_DATABASE_MIGRATION.md` | 实施、安全、迁移、同步、测试或Owner设置文档 |
| `docs/M52_IMPLEMENTATION.md` | 实施、安全、迁移、同步、测试或Owner设置文档 |
| `docs/M52_OWNER_SETUP.md` | 实施、安全、迁移、同步、测试或Owner设置文档 |
| `docs/M52_SYNC_CONTRACT.md` | 实施、安全、迁移、同步、测试或Owner设置文档 |
| `docs/M52_TEST_RESULTS.md` | 实施、安全、迁移、同步、测试或Owner设置文档 |
| `frontend/e2e/learning-loop.spec.ts` | 真实PG浏览器验收或只读/me请求回归allowlist |
| `frontend/e2e/m52-account.spec.ts` | 真实PG浏览器验收或只读/me请求回归allowlist |
| `frontend/playwright.m52.config.ts` | 真实PG浏览器验收或只读/me请求回归allowlist |
| `frontend/src/account/AccountJourney.tsx` | 账号UX、scope、队列worker、checkpoint、Dashboard或样式 |
| `frontend/src/account/AccountPanel.tsx` | 账号UX、scope、队列worker、checkpoint、Dashboard或样式 |
| `frontend/src/account/Dashboard.tsx` | 账号UX、scope、队列worker、checkpoint、Dashboard或样式 |
| `frontend/src/account/ScopeBoundary.tsx` | 账号UX、scope、队列worker、checkpoint、Dashboard或样式 |
| `frontend/src/account/account.css` | 账号UX、scope、队列worker、checkpoint、Dashboard或样式 |
| `frontend/src/account/checkpoint.ts` | 账号UX、scope、队列worker、checkpoint、Dashboard或样式 |
| `frontend/src/account/state.ts` | 账号UX、scope、队列worker、checkpoint、Dashboard或样式 |
| `frontend/src/account/useLearning.ts` | 账号UX、scope、队列worker、checkpoint、Dashboard或样式 |
| `frontend/src/app/App.tsx` | 既有Journey/model/草稿/证据的窄范围接线、隔离或兼容修复 |
| `frontend/src/app/SubjectNavigation.tsx` | 既有Journey/model/草稿/证据的窄范围接线、隔离或兼容修复 |
| `frontend/src/cs/components/CSWorkspace.tsx` | 既有Journey/model/草稿/证据的窄范围接线、隔离或兼容修复 |
| `frontend/src/cs/judge/CodingPanel.tsx` | 既有Journey/model/草稿/证据的窄范围接线、隔离或兼容修复 |
| `frontend/src/cs/judge/drafts.ts` | 既有Journey/model/草稿/证据的窄范围接线、隔离或兼容修复 |
| `frontend/src/cs/practice/PracticePanel.tsx` | 既有Journey/model/草稿/证据的窄范围接线、隔离或兼容修复 |
| `frontend/src/cs/practice/drafts.ts` | 既有Journey/model/草稿/证据的窄范围接线、隔离或兼容修复 |
| `frontend/src/experiments/components/PhysicsLab.tsx` | 既有Journey/model/草稿/证据的窄范围接线、隔离或兼容修复 |
| `frontend/src/learning/Journey.tsx` | 既有Journey/model/草稿/证据的窄范围接线、隔离或兼容修复 |
| `frontend/src/learning/activityRecords.ts` | 既有Journey/model/草稿/证据的窄范围接线、隔离或兼容修复 |
| `frontend/src/learning/courses/CSSnapshot.tsx` | 既有Journey/model/草稿/证据的窄范围接线、隔离或兼容修复 |
| `frontend/src/learning/courses/CourseWorkspace.tsx` | 既有Journey/model/草稿/证据的窄范围接线、隔离或兼容修复 |
| `frontend/src/learning/courses/PhysicsSnapshot.tsx` | 既有Journey/model/草稿/证据的窄范围接线、隔离或兼容修复 |
| `frontend/src/learning/courses/UnifiedJourney.tsx` | 既有Journey/model/草稿/证据的窄范围接线、隔离或兼容修复 |
| `frontend/src/learning/courses/contracts.ts` | 既有Journey/model/草稿/证据的窄范围接线、隔离或兼容修复 |
| `frontend/src/learning/localWorkspace.ts` | 既有Journey/model/草稿/证据的窄范围接线、隔离或兼容修复 |
| `frontend/src/learningContext/ProcessReview.tsx` | 既有Journey/model/草稿/证据的窄范围接线、隔离或兼容修复 |
| `frontend/src/machineLearning/advanced/AdvancedLab.tsx` | 既有Journey/model/草稿/证据的窄范围接线、隔离或兼容修复 |
| `frontend/src/math/components/MathLab.tsx` | 既有Journey/model/草稿/证据的窄范围接线、隔离或兼容修复 |
| `frontend/src/math/state.ts` | 既有Journey/model/草稿/证据的窄范围接线、隔离或兼容修复 |
| `frontend/src/platform/LabWorkspace.tsx` | 既有Journey/model/草稿/证据的窄范围接线、隔离或兼容修复 |
| `frontend/src/sync/account.test.ts` | 扩展既有cookie HTTP/queue及隔离存储与测试 |
| `frontend/src/sync/http.ts` | 扩展既有cookie HTTP/queue及隔离存储与测试 |
| `frontend/src/sync/queue.ts` | 扩展既有cookie HTTP/queue及隔离存储与测试 |
| `frontend/src/sync/scope.ts` | 扩展既有cookie HTTP/queue及隔离存储与测试 |
| `frontend/src/workspace/persistence.ts` | 既有Journey/model/草稿/证据的窄范围接线、隔离或兼容修复 |
| `shared/learning-sync-v2.json` | 四个真实activity/lesson/revision/release身份合约 |

## Final Acceptance Matrix

| Requirement | Implemented? | Verified? | Evidence | Remaining work |
|---|---|---|---|---|
|A Anonymous local refresh|Yes|PASS|现有Math/CS/47活动回归，原keys不导入|无账号自动导入；该功能明确延期|
|B Invited persistence/restart|Yes|PASS, Mock Google|真实PG、CLI/main runtime、Uvicorn restart|真实Google受邀账号验收|
|C Cross-device resume|Yes, four|PASS|独立浏览器storage/cookie contexts，QKV/a/Ey/trace恢复|真实设备/公网部署未执行|
|D Two users|Yes|PASS|RLS/API负测试与独立账号Dashboard|外部安全审查|
|E Offline retry|Yes|PASS|真实PG重连、幂等重放、失去ACK后重试|长时间断网/真实设备soak|
|F Account switching|Yes|PASS|A pending队列不发送给B，in-flight logout|共享设备缓存治理后续评审|
|G Export/delete|Yes|PASS|owner-scoped SQL/浏览器API；旧generation拒绝|持久部署保留/备份删除流程|
|H Existing Labs|Yes|PASS in executed regression|Vitest、Chromium和科学验证|非Chromium全量本次未重跑|
|Real Google enrollment/login|Provider implemented|BLOCKED / not verified|仅受信metadata+Mock ID token测试|Owner配置与实际登录|
|Persistent production DB / public beta|Not activated|NOT EXECUTED|无迁移/部署命令|单独审批|

**M5.2 Status: PARTIAL** — 本地安全实施与Mock身份验收完成，真实Google/持久部署不作成功声明。
