# Future native iOS readiness — no app implemented

2026-11-02。交付仅JSON友好契约/结构schema、Web薄适配和离线fixture。没有Xcode、Swift、依赖、账户、接口或原生渲染代码。

|领域|当前可复用基础|iOS仍需工作|
|---|---|---|
|subject/content|稳定ID、en/zh-CN metadata、availability、prerequisites、原5概念/题目|受审版本化内容打包、签名/更新策略；不能把UI title匹配当内容等价|
|domain wire|新schemaVersion1/schema/strict decoder案例|Swift/Codable或生成模型、跨语言一致性fixture；TypeScript实现不会自动运行于Swift|
|数学/物理/算法|现有确定性实现和数值测试可作为参考/黄金数据|独立native renderer、触控/时间步/精度/取消与golden tests；WebCanvas/Zustand/DOM不可直接复用|
|assessment|本地权威自学，原题/来源规则明确；AI/rubric权限分离|真实可信成绩需服务端权威重算和身份，不信客户端authority字段|
|offline|现有本地内容可供非考试练习|本地安全保存/版本/恢复/UI；无网时只提供受审内容，不伪造AI或搜索结果|
|progress|只读领域投影，不含账号/原始问题/代码|未来账户、授权、服务端事件/幂等/冲突/删除及同步需单独批准|
|video|当前安全新标签与批准的YouTube iframe|优先系统浏览器/受控原链接；原iframe CSP权限不可自动映射WKWebView/native player权限；显式隐私确认、回前台保留练习|
|AI/secret|Gemini与旧出口关闭、预算0|未来任何provider仍server-only secret、逐请求同意/预算/数据条款审核，不向App嵌入key|

## 未来API需求（仅需求，不是新增endpoint）

如将来需要远端内容/进度：版本化内容manifest读取、受认证session和事件上传/查询、服务端评估提交/反馈、删除与导出、经批准的AI gateway。需要API schema版本兼容、错误码、限流、离线幂等和最小数据策略。现有/api/assistant只有loopback demo身份，不能直接当生产iOS账户；现有CS Judge禁用不能被native绕过。没有因为iOS愿景创建任何猜测性路由。

当前准备程度：可讨论/验证wire和数据语义；未达到可直接发布iOS的程度。年龄、地域、教育隐私、账号/同步、安全存储、App Store/视频平台政策须在未来阶段核实；本轮没有宣称已合规。
