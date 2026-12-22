# M4.8 — Authentication and authorization

2026-11-04。实现的是成熟库支持的 OIDC **resource server**，不是自建密码认证，也不是已经接通的完整登录产品。

## 实现

TokenVerifier 使用批准的 PyJWT/cryptography；只接受 RS256、JWT typ、受信 JWKS kid（最多 8 个、RSA ≥2048 bit）。拒绝 jku/jwk/crit 等 header 字段，不能由请求选择 issuer、key 或 URL。必须有 iss/aud/sub/exp/iat/nbf/jti，严格 audience，5s clock skew，最长 15 分钟 token；8 KiB 上限。错误只返回固定 code。

服务器将 issuer+sub 做 SHA256 后查 identity_bindings；客户端 userId、tenantId、role claim 均不能覆盖 Principal。未邀请身份拒绝403；非法/过期/撤销401。映射只存 hash 与内部 UUID，不存邮箱/密码。对映射表的全局读取属于可信应用目录权限，不能宣称该目录有逐用户 RLS。

/profile 提供当前内部归属与有效期；/signout 把 jti hash 记入用户 RLS 撤销表。未来验证拒绝该 token；不保证取消已开始的请求或关闭外部 IdP 会话。/account/delete 在同一个锁定事务内删除学习记录、增加 generation、暂停身份。保留最小归属 tombstone，后续验证401；不承诺删除未连接的 IdP。原 /delete 仅清学习记录并允许新 generation 继续。

## 测试与安全边界

真实临时 PostgreSQL，进程生成 RSA key 与合成 token；不读取任何真实凭据。覆盖错误 issuer/audience、过期/未来 nbf/过长 lifetime、非法 token、HS256 混淆、客户端 admin claim 无效、未邀请身份、登出撤销、IDOR/跨 tenant/read/write/delete、数据库无 owner context 和 superuser拒绝。

Bearer + credentials:omit，不使用 ambient auth cookie；不把无 Cookie CSRF 语义误用于未来 BFF。CORS 保持显式 origin，只补 Authorization，未来实际 IdP callback 的 state/nonce/PKCE/redirect allowlist、secure cookie/CSRF 必须独立集成测试。

## 未完成 gate

没有选择/注册真实 IdP，没有 callback/session refresh/账号恢复/登录或注册 UI；public registration 恒关闭。JWKS 当前为 operator 注入的可信公钥快照，轮换可同时保留多个受信 key，但自动刷新、紧急撤销与真实 issuer SLA 未验证。默认 app 不安装 runtime；synthetic fixture 绝不能部署。匿名学习不受影响。真实登录和跨设备交付依赖另行批准的提供方配置与测试，不以合成令牌测试代替。
