# M4.8 — Backend dependency approval proposal

2026-11-04（America/New_York）。**已获批准并完成本地安装；下文保留原提案及末尾结果。** 用户附件 §2 要求新依赖单独批准，缺少依赖时停止相关路径、继续独立工作。当前项目 venv 没有 PostgreSQL Python driver、JWT/crypto verifier 或 Alembic；不能用测试专用 SQLite 或自行实现签名/密码系统替代。

## 准确范围

|用途|固定包与版本|PyPI 声明许可证|
|---|---|---|
|PostgreSQL driver|psycopg==3.3.7|LGPL-3.0-only|
|本机/CI 预编译 libpq binding|psycopg-binary==3.3.7|LGPL-3.0-only，分发还须保留内含第三方许可|
|有界连接池|psycopg-pool==3.3.3|LGPL-3.0-only|
|成熟 JWT 签名/claims 验证|PyJWT==2.15.1|MIT|
|RSA/JWK crypto 与合成测试密钥|cryptography==50.0.2|Apache-2.0 OR BSD-3-Clause|
|版本化迁移工具|alembic==1.20.1|MIT|
|Alembic 必需 SQL 工具，非新增业务 ORM|SQLAlchemy==2.1.8|MIT|
|Alembic 模板依赖|Mako==1.4.3|MIT|
|Mako 依赖|MarkupSafe==3.0.4|BSD-3-Clause|
|cryptography 依赖|cffi==2.1.1|MIT-0|
|cffi 依赖|pycparser==3.12|BSD-3-Clause|

已安装 typing-extensions==4.16.0 满足依赖，保持不变。解析为上述 **11 个新增包**及该已安装包；没有请求 greenlet、Authlib、Redis 服务、前端 SDK 或其他新框架。若后续 lock 解析有额外新增或现有包升级，停止并报告。

这些包仅后端/迁移使用，对前端 bundle 没有直接增加。公开 wheel 元数据核验有 Python 3.13 macOS ARM64 的 binary wheels；候选本机 wheel 下载合计约 12.1 MB，安装展开/容器体积及漏洞审计需安装后实测，不能当作已验证安全。Linux CI 的最终锁定/平台兼容性需要按实际解析核验，不凭本机 wheel 宣称已验证所有平台。

LGPL 包并非 MIT。分发时需保留适用版权/许可/库源码可获得性与替换等相应义务；后续发布包必须审查 bundled libpq/OpenSSL 的 notices。此提案请求明确接受该依赖范围，未将其自动视为已有 Three.js 许可批准的一部分。

## 实施边界

- PostgreSQL：使用现有安装的 PostgreSQL CLI 创建项目外私有 Unix socket 合成测试集群；不连接现有用户 DB、不读现有 DSN、不对主机网络/防火墙或云资源做变更。默认服务不开放公共注册。
- 身份：实现固定 issuer/audience/算法的成熟库验证、服务器邀请归属、过期/撤销/越权测试。只使用进程内生成的合成 key/token，不读取真实凭据、不注册外部 IdP、不发真实用户数据。
- 迁移：接续已存在 001 SQL 与版本记录，不能重写已用迁移；新增 upgrade/rollback/失败恢复验证。Alembic 只做迁移，不为统一命名改写业务评分和科学引擎。
- AI：PostgreSQL 可承载共享 admission/usage 的合成验证；真实 Gemini、搜索、付费请求保持禁用。没有因安装驱动而获得外部调用授权。
- 安装仅项目 backend .venv，使用已有 uv 和锁文件；不做系统级安装。优先 binary wheels，不执行源码构建或隐式系统依赖安装。

## 已做的公开核验

2026-11-04 逐个读取固定版本的 [PyPI JSON](https://pypi.org/pypi/psycopg/3.3.7/json)，包括 [PyJWT](https://pypi.org/pypi/PyJWT/2.15.1/json)、[Alembic](https://pypi.org/pypi/alembic/1.20.1/json) 及表中间接依赖。参考 [Psycopg pool 官方说明](https://www.psycopg.org/psycopg3/docs/advanced/pool.html)、[PyJWT 官方用法](https://pyjwt.readthedocs.io/en/stable/usage.html)。公开文档可能领先 registry；选用实际可解析的固定 3.3.7，而非直接采用文档标题版本。

`uv pip compile` 在项目外 /tmp 中使用现有 venv 的全部版本约束，`--only-binary :all:` 成功解析 12 包（含已有 typing-extensions）。这是 metadata resolution，**不是安装**。初次同时传 only-binary/no-build 被 uv 拒绝，修正互斥参数后成功。project pyproject、uv.lock 和 venv 未因此修改。

## 待批准

是否批准安装上述固定 11 个后端包，并在合成身份、私有临时 PostgreSQL 集群内完成本地集成测试？该批准不包含真实 IdP/Gemini/搜索/analytics 激活、云资源、公开注册、push 或部署。

## 批准与安装结果

用户明确批准11包本地安装和合成测试。uv lock初次包含Windows-only tzdata，未安装；将支持环境明确限制macOS/Linux后移除Windows-only tzdata/colorama记录，最终uv sync --locked --no-build实际仅新增11包，现有venv包版本均未变。首次尝试uv lock --constraint不支持，改为默认保留已有lock、逐项核对新增范围。后续certifi单包安全升级另有独立提案与明确批准，不混入此授权。
