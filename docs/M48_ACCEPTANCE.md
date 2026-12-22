# M4.8 — Acceptance / partial delivery

2026-11-04，分支feat/release-hardening-scientific-qa，基线3f51e2a7e36befda340ce2df27d242130a661a74。

**M4.8 partially completed. Critical blockers remain: real identity/sign-in and account UI, production data/backup and deployment verification, provider-dispatch budget integration, human educational review and physical-device acceptance.**

不是documentation-only：新增真实PostgreSQL仓储/迁移、成熟JWT verifier/服务器归属/撤销/账户暂停、PG共享rate、durable shared AI reservation/settlement、same-origin HTTP sync client、analytics离线投影/disabled PostHog准备、发布资格与双语experimental标签、结构化requestID日志、部署模板及真实合成负载测试。没有声称已交付可公开使用的完整多用户SaaS。

## Gate outcome

|Gate|本地事实|状态|
|---|---|---|
|A audit/preserve|M44–46确认，M47未确认；735文件snapshot/14截图保留，基线回归执行|passed|
|B auth/persistence|PyJWT/crypto，PG17真实API/迁移/隔离/幂等/冲突/撤销/删除、两个pool恢复|partial：真实IdP/signin UI/sync浏览器旅程未接通|
|C AI/video|新增PG原子预算组件、现有strict context/catalog/缓存/语言策略、真实外部仍hard-disabled|partial：真实dispatch/accounting接线与人工视频review未完成|
|D analytics/evaluation|复用14事件与consent、disabled PostHog预览、bounded ordered funnel/paired描述、教学pilot协议|local implemented；外部数据采集未授权|
|E reliability/security|10/50/100真实HTTP+PG，31新增专项、memory64+64、certifi独立批准修复与OSV复核|partial：真机/生产负载/恢复缺证据|
|F deployment|非root镜像修订、role/CSP模板、关闭release manifest、CI质量门槛|prepared only；未运行容器/nginx/远程CI或部署|
|G Beta|20→50→100邀请阶段、分母/观测窗、privacy/retention/incident/预算与China计划|design prepared；operator/provider与launch审批仍需|
|H regression/commits|结果见TEST_RESULTS；local explicit allowlist commit在最终验证后执行|最终1115 Vitest /992 Pytest（含单独metadata）/485 E2E通过；SHA在下方记录|

## 保留与明确不做

原3Lab/6physics engines、数学模型、CS原3算法+Twin5算法、deterministic评分/证据、国际化、Judge0禁用/浏览器practice边界不变。没有把AI解释/视频/活动完成当成绩或mastery。原未提交consent/review/benchmark/Physics pointer-capture为既有工作，复用并单独识别来源，不虚构本轮原创或历史commit。

11固定新增包经明确批准；certifi2026.10.19单包另批。没有读取.env/token/APIkey；没有真实Gemini/search/analytics，public registration始终关闭；没有付费资源、部署、push、merge或history rewrite。14原截图不得混入提交。

## Next approval package

1. 选定真实IdP与运营主体，批准配置/回调与测试数据用途，完成成熟登入流程及账户UI/双设备E2E。
2. 单独批准staging基础设施/区域/月预算；PG最小role、TLS、迁移/恢复、CSP/实践隔离、retention与export分页验收。
3. 指定真实学科reviewer并完成逐内容批准；完成真机/读屏与必要大陆网络测试。
4. 真实provider激活前专项review所有dispatch共享预算/pricing/usage/数据最小化；单独批准模型调用和各外部服务，不能以此文自动启用。
5. 重新审查公开Beta清单与真实CI，明确20人邀请/支持/暂停阈值后，用户再次授权部署和launch。

最终完整E2E：485 passed /31 skipped /0 failed，工作区源码验证。local commit在下一条记录补记。

## Local commits / verification provenance

- Backend/runtime/dependency/security/deployment preparation: `3466a316e2f887365e0f022ac15d54c11292ba26`，22个allowlisted文件。
- Frontend/consent/publication/HTTP sync与既有待提交memory/content/lifecycle工作整合：`9bbf47b18daa66466a8fd717460250d9b55afd32`，21个allowlisted文件。
- 验收文档、合成聚合证据与当日日志另一个本地documentation commit；其自身SHA在最终交付回复与git log中提供，不伪造自引用hash。

全部79个候选文件经过allowlist、credential-pattern和index/worktree逐字节检查，14原截图hash不变且不入Git；基线735个非凭据文件无丢失，原有pending源码没有被覆盖。现在的测试计数是**提交前工作区验证结果**；43个已提交实现文件与该受测工作区字节一致，未把未执行的单独commit-snapshot suite或远程CI记为已执行。GitHub未push、无PR更新/merge、无部署/公开注册/真实provider激活。
