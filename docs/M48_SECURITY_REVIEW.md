# M4.8 — Security review / release blockers

2026-11-04。范围是本地源码、合成身份与私有临时PG。不是外部渗透测试或生产安全认证。

|威胁|已有/新增控制|剩余gate|
|---|---|---|
|Auth伪造/IDOR/提权|成熟RS256 verifier、固定issuer/aud/JWKS、server binding、ownerSQL+FORCERLS、无env测试身份后门|真实IdP/session UI/rotation/回调尚缺|
|SQL injection/跨用户|bound parameters、固定table allowlist、RLS transaction context、拒super/BYPASS、user-rowlock|生产role/网络/TLS权限审查|
|学习事件伪造|严格version/scope/empty payload/transition/revision/digest；只client-report，不写trusted assessment|更广课程合约和真实账户E2E|
|AI prompt injection/越权工具|context字段/组件/步骤白名单、输出schema/no tools、外部disabled|真实dispatch shared-ledger集成review|
|视频metadata injection/SSRF/XSS|有限registry/canonicalURL/白名单、React文本、无任意URL fetch、官方player/外链|实时search合法接口与人工审核|
|CSRF/CORS|Bearer不带cookie、omit credentials、固定same-origin client；显式CORS origins|未来Cookie/BFF须单独CSRF/state/nonce/PKCE|
|API abuse/费用|body16KiB/2s、session/event caps、PGpool8/queue64/超时；共享rate+持久budget|公网边缘防护/多worker容量/供应商账单核对|
|账户枚举|未认证401、不返回身份详情；未知session404；不支持公开注册查询|真实IdP错误与邀请UI审查|
|日志泄漏|新requestID由server生成；只固定routeGroup/status/duration/outcome，不记录rawpath/query/header/body/exception|部署collector/代理和备份日志审计|
|3D/代码执行|本地几何，无动态远程资产；Pyodide iframe/worker局限透明；正式Judge仍result_unverified|生产隔离/物理设备/部署CSP smoke|
|删除失败|锁定事务删学习记录+generation；account暂停tombstone|外部IdP删除、备份到期和retention job尚未验证|

## 依赖核验

OSV公开querybatch核验234个唯一package/version/ecosystem，不发送源码/用户数据；命中现有certifi2026.7.22的GHSA-6q48-6c7w-9gw2/PYSEC-2026-4320（同一漏洞别名）。上游Critical CA信任根问题，用户另行批准后已固定升级2026.10.19；复查234组合0已知匹配，无分页，TLS校验仍开启；未绕过TLS或手工改证书。最终处理状态见TEST_RESULTS/ACCEPTANCE。其他未命中不代表不存在未知漏洞或bundled native library风险。

[上游公告](https://github.com/certifi/python-certifi/security/advisories/GHSA-6q48-6c7w-9gw2)、[PyPA/OSV](https://osv.dev/vulnerability/PYSEC-2026-4320)。本地新增11包已按批准安装，LGPL/bundled libpq notices需发布审查。没有读取.env或真实凭据。仅源码allowlist进入本地commit，截图保留，禁止push/部署。

## 严重级别

Critical release gate：未完成真实身份/账户旅程、公开部署许可。High：新budget未接真实transport、生产PG恢复/TLS和全内容人工审核/真机验收。Medium：export分页/retention任务、完整schema漂移检测、持续heap/真实GPU与多worker测试。没有以纯单元测试或文档把这些gate改成绿色。
