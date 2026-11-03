# M4.2B.1a Security and Threat Review

日期：2026-11-02。

|边界/威胁|已实现与测试|剩余限制|
|---|---|---|
|远程/代理/错误环境|runtime code-only；固定loopback启动器；Host/Origin/peer/server、production、Forwarded拒绝|不支持公网/生产代理|
|CSRF/伪身份|原服务端session+nonce；不信userId/storage；新POST严格验证|同源XSS/同机攻击不由匿名开发身份解决|
|重放/替换|原单次grant加锁；session/provider/model/摘要/expiry；参数/语言/Lab替换拒绝|多worker共享消费未实现|
|并发/费用放大|独立MockAdmission同锁；global2/user1，20/session、512keys；store故障拒绝|不是生产费用账本；真实AI仍0|
|SSRF/工具|只有固定Mock/Gemini配对；Mock无HTTP/SDK/文件/环境；Gemini固定disabled；legacy出口不变|不含真实network adapter审查|
|CS数据外传|同一M4.2A白名单，服务端独立验证；CS sentinel不进请求/结果；audit无prompt|学生手动输入question属于显式数据|
|不可信输出|原Output extra forbid、资源/概念验证；requestId由host生成；React纯文本|不证明未来真实模型教学正确性|
|异步陈旧/取消|组件key+序列号+abort；参数版本信号；断线单次监听；限时执行|已开始任务不保证回滚|
|记录泄漏|access_log关闭，audit metadata环256，禁止原文、代码、Cookie/grant/CSRF；不持久化|生产访问/加密/删除仍待建|
|证据/Judge越权|Mock无状态工具；不写learning/reassessment；旧result_unverified/sandbox保留|不构成可信Judge或掌握评估|

新E2E禁trace，避免记录本地session/grant/body；初轮失败的本轮临时trace已单独删除（仅/tmp/m42b1a-focused下7个文件），未动用户文件。成功截图仅使用合成验收问题。审计请求ID/耗时/是否验证同意/synthetic标记，失败不重复记成两次请求；不持有问答。原grant存储只存hash等元数据，有效期60秒；物理清理仍遵循原惰性清理/进程退出策略。

网络证据是受控测试：新浏览器只请求本机；fixture转发成功响应均来自真实回环FastAPI而非伪造AI JSON；部分故障返回是测试传输层503。provider HTTP/open/getenv/socket spy均禁止；未做全主机抓包，不对既有用户服务的独立行为作零网络保证。独立视频opt-in是批准的外站播放回归，不是AI或搜索调用。

未读真实.env或凭据；所有ASGI/科学/测试服务都在排除.env的源副本、sanitized env中运行。未改legacy硬门、CSP/iframe、Judge、依赖/lockfile。现有其他用户服务未终止或升级。
