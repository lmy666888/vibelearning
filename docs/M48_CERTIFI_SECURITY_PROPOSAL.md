# M4.8 — Existing certifi security update approval

2026-11-04。**已独立批准并完成升级；下文保留原审批范围和末尾实际结果。** 之前批准的 11 个新增包没有包含现有包升级。

公开 OSV querybatch 对当前 lock 中 234 个唯一 name/version/ecosystem 组合核验，发现现有 `certifi==2026.7.22` 命中 GHSA-6q48-6c7w-9gw2 / PYSEC-2026-4320（同一问题的别名）。上游将其列为 Critical：CA 中间密钥泄露，受影响的信任根可能被用于中间人攻击。没有发现项目已遭攻击的证据。

提案：仅将后端现有 `certifi` 固定升级为 **2026.10.19**，MPL-2.0，无新增依赖；Python 通用 wheel 136,464 bytes，不做源码构建或系统安装，不改变前端 bundle。PyPI 该版本未 yanked 且 vulnerabilities 列表为空。仍需升级后重新查询 OSV、全量后端测试和 SSL 配置兼容性检查，不能视为绝对安全证明。

范围：修改 backend/pyproject.toml、uv.lock、项目 .venv 中该包并重跑本地测试；不激活 Gemini、真实 IdP 或任何云服务，不提交网络凭据，不改变 CA 校验策略，不设置 verify=false，也不手工编辑证书包。外部 HTTPS 集成仍未授权。

依据：[上游安全公告](https://github.com/certifi/python-certifi/security/advisories/GHSA-6q48-6c7w-9gw2)、[PyPA/OSV 条目](https://osv.dev/vulnerability/PYSEC-2026-4320)、[固定版本 PyPI 元数据](https://pypi.org/pypi/certifi/2026.10.19/json)。

附件 §2 要求新依赖单独批准；原依赖提案也明确额外包或现有包升级应停止并报告。等待是否批准本次单包升级，其他独立工作继续。

## 实际完成

用户明确批准后已固定升级certifi2026.10.19，uv仅更新该包。重新查询234个唯一package/version组合，0已知匹配且无待分页；SSL local context仍CERT_REQUIRED/check_hostname=true，加载120个CA。后端全量991 passed/27 skipped/1 deselected，Git metadata另1 passed。未对真实provider发连接请求，不把公开advisory检查当未知漏洞保证。
