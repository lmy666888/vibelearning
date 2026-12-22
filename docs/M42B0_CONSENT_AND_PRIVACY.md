# M4.2B.0 Consent and Privacy

日期：2026-11-02。外部AI执行未授权、未启用。

## 三种明确分开的状态

1. 学生本地讲解：原M4.2A，无服务器问题请求。
2. 浏览器演示：学生手动打开精确payload，看到供应商、固定目标、候选模型、问题、字段、排除项、个人信息提示、未知费用；默认不勾选。WebCrypto摘要与勾选只保存在组件内存；不是身份、server grant或执行许可。没有fetch或自动持久化。取消、关闭、换问题/语言/Lab后丢弃演示状态。
3. 后端契约演示：仅loopback、明确Host与Origin、服务端随机会话Cookie。`/api/assistant/local-session`取得15分钟本地匿名身份；这不是账号认证。`consent-preview`验证payload并生成权威摘要；`consent-grant`需要明确approve-local-demo、同一payload和摘要。返回随机60秒grant，只存身份/摘要/provider/model/expiry，不存问题。`explain`验证相同身份/载荷，原子消费一次grant，然后恒定拒绝PROVIDER_DISABLED。重放失败，不会隐式重试。

## 摘要协议与不可替换性

服务器对严格验证的模型生成排序key、紧凑、UTF-8 JSON，再SHA-256。输出预览就是参与摘要的实际字段。不存在“客户端consent=true即授权”。grant本身不允许任意问题、其他供应商、其他模型或工具。错误摘要、跨身份、到期、重放均测试拒绝。

浏览器演示摘要不是服务端摘要：JS/Python数值规范化可能不同，不能直接把演示摘要提交为服务器授权。未来联网流程必须以authenticated server preview为准，冻结服务器返回的规范化载荷，绑定同一会话；跨语言canonical协议另需审查。本轮前端故意不调用上述服务端路由。

Pydantic frozen不等于深冻结字典；服务器不长期持有问题对象，只存摘要；参数被修改后摘要改变、消费失败。浏览器投影复制并冻结，后续编辑不会改变已展示的快照。

## 字段边界

复用M4.2A Snapshot，外部投影只含version/provider/model/question/labId/topicId/conceptIds/locale/parameters。`shared/assistant-policy.json`是安全白名单投影，不是新知识目录；测试与原knowledge/resources逐项一致。服务端再次严格验证ID归属、字段、类型、长度、扁平参数与总8KiB。body上限12KiB，未知字段拒绝，不做“正则脱敏后全部发送”。

不自动采集代码、草稿、答案、学习历史、证据、完整storage、Cookie、环境、令牌、文件、历史或Judge信息。学生显式输入的个人信息仍属于问题；UI明确告知未来发送的含义，不能依靠PII正则保证隐私。本轮问题从未发给Gemini。

## 会话、跨域与生产限制

新Cookie HttpOnly/SameSite=Strict/path=/api/assistant，保留在server session表，最多128个；签发同peer每分钟8次。仅HTTP loopback演示，因此没有冒充生产Secure Cookie配置。POST必须存在并匹配已有明确Origin；拒绝非loopback Host和peer；不读取客户端user ID或X-Forwarded-For。验收uvicorn使用--no-proxy-headers，未改主机配置。

未实现生产用户认证、tenant绑定、账户会话轮换、分布式撤销/重放存储、身份限流或生产CSRF token。未来Cookie认证需HTTPS/Secure、CSRF token+Origin、受信代理、最小租户授权和匿名滥用防护。loopback不是不受本机恶意进程影响的认证边界。公开外部访问因此仍blocked。

## 保留/删除

问题和回答默认不持久化。grant60秒过期并在访问/签发时清理；最多128；会话15分钟，签发时清理。过期对象在空闲内存中可留到下一次清理/进程退出，不宣称到秒物理擦除。进程重启全清。

AuditWriter最多256条，只存随机ID/时间/provider/model/结果/同意状态/延迟和用量字段；无prompt、响应、摘要、身份Cookie、grant、答案或代码。写入时淘汰超过24小时记录；无后台线程，空闲时物理内存可能保留至下一次写入/clear/重启。`clear()`提供本地运维删除；无审计读写HTTP endpoint。生产审计访问角色、加密、删除和保留策略是待建基础设施，不能标记已完成。

第三方实际处理政策见合规审查，不能用本地零存储推断供应商零保留。
