# M4.8 — Deployment preparation, not deployment

2026-11-04。没有创建资源、构建/运行新容器、登录云账号或修改网络。模板须经审批后验证，不能直接叫生产可用。

## Artifact / CI

原非root backend.Dockerfile 保留，uv --locked --no-build，新增复制Alembic/migrations，避免镜像缺迁移。frontend仍Vite静态产物。deploy/m48/postgres-roles.sql是NOLOGIN最小权限角色；单独migration owner，secret manager管理DSN/issuer/JWKS/metrics变量，不写仓库。m48/nginx.conf.template要求明确canonical HTTPS PUBLIC_ORIGIN，保留API private ops、same-origin、requestID重建、headers和read timeout；官方youtube-nocookie frame只在用户动作后加载。practice-runtime单独strict CSP/CORS仅静态资产，不能把Access-Control-Allow-Origin:*用于API。nginx -t、真实ingress CSP/CORS/SSL与浏览器smoke未执行。

release-gates.json所有外部/public开关false；check_m48_release.py校验关闭状态且显式输出publicBetaReady=false。它不是可手动改true绕过的认证证书，真实发布还需逐项证据。

CI现有pin actions保留，新增dotenv disabled、真实transport代码级禁用、closed-gate checker、真实PG CLI存在性失败检查与专项测试；未自动安装系统PG，runner缺CLI会失败，不以skip充当通过。GitHub CI本轮未触发/未核验（禁止push）。本地三浏览器带独立safe Mock运行；不能据此说远程CI已绿。原frontend CI的完整HTTP Mock覆盖仍需部署前核对环境接线。

## 两种合理方案及离线预算（USD/月，20–100邀请者，非实时报价）

|项目|A 托管PaaS+独立托管PG|B 4GiB VM自管应用/PG，后续可分DB|
|---|---:|---:|
|应用compute|10–30|24（公开Lightsail4GB含IPv4/SSD套餐观察值）|
|数据库|15–50|软件0；同机故障域，独立VM另12–24|
|静态/CDN/egress|0–10|0–15|
|日志/监控|0–5|0–5|
|域名/DNS折月|1–3|1–3|
|备份/对象存储|2–10|0–10|
|identity/email|0–10|0–10|
|真实AI/search/analytics|0（全部禁用）|0（全部禁用）|
|规划合计|28–118，预留30–120|25–67；分DB约37–91|

A减轻运维与备份工作；需核实PG容量/私网/地域/身份成本/数据控制。B便宜但同机维护、可用性、升级与恢复责任高；不承诺100并发真实用户，不能把localhostRPS映射生产容量。没有引入NAT/LB/Kubernetes；若改私网/NAT/HA/LB应重新计费。税、汇率、超额流量、IPv4未附着/额外IPv4、快照增长、支持/人工成本不包含；不得据规划自动购买。

公开来源：[Render pricing](https://render.com/pricing)、[官方小型应用成本文章](https://render.com/articles/how-much-does-cloud-application-hosting-cost-for-small-businesses)的July2026示例非当前保证；[Lightsail pricing](https://aws.amazon.com/lightsail/pricing/)本次公开页面2GB$12/4GB$24套餐。托管encrypted DB规格/backup/HA另核实，不以最便宜未加密档承载学习记录。所有范围均是规划预算。

## 审批后操作顺序

定hosting/region/预算上限→provider/隐私/人工内容→staging HTTPS+privileged migration一次性运行→只读/最小role验证→备份恢复演练→账户与双设备E2E→CSP/移动/China网络smoke→独立安全review→20人邀请。扩到100前复核错误/费用/教学反馈。回退优先关闭外部AI/search/analytics/注册与写入，回到匿名local体验；兼容应用镜像回滚，schema破坏性downgrade必须禁写+备份，不自动drop用户数据。

CI注意：不对完整legacy Mock测试全局设置AI_ENABLED=false，因为它们需要实际验证MockTransport的governed dispatch；kill-switch测试自行设值。真实外呼仍被provider.py的MockTransport-only硬门禁拒绝，CI没有真实凭据。
