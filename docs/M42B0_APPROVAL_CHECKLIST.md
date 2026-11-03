# M4.2B.1 Approval Checklist — NOT APPROVED

日期：2026-11-02。M4.2B.0不授权下面任何操作；本轮结束即停止。

|Gate|当前状态|需单独批准/完成|
|---|---|---|
|真实Provider传输|硬禁用|独立审查固定endpoint/模型、HTTP流上限/重定向/SSRF、timeout/cancel/0retry、usage契约后，明确批准最小调用|
|产品受众/地区/条款|未解决|确认18岁限制与产品受众，EEA/瑞士/英国政策、学校/未成年人场景适用性与法律处理基础|
|真实账号模型/免费资格|未核验|用户授权后在其本机验证；不得公开发送key，列表不等于生成访问|
|密钥配置|未读取/未改|单独授权服务端安全配置/受限key，不进入前端、日志、Git|
|隐私同意|本地演示/ASGI测试已实现|真实账号会话绑定、server canonical预览、单次grant、用户告知、保留/删除、供应商处理协议|
|生产身份|缺失，公开访问blocked|账号身份、Secure sessions、tenant isolation、CSRF token、Origin与受信代理、匿名滥用防护|
|预算价格|全部零；只有synthetic测试价|批准具体总预算、模型输入/输出价版本与有效期、未知费用处理；不自动用Free作为零风险|
|共享账本|未实现|跨进程原子预留/幂等/结算/孤儿任务/故障关闭；不可直接发布内存参考ledger|
|审计|本地内存metadata|明确访问角色、加密、TTL/删除和错误上报；不采集prompt/response|
|真实测试|未执行|只对明确合成非敏感问题、已批准最大请求数/费用/输出限额，失败不自动重试|
|前端实际外部提交|未实现|以真实服务端预览为准并批准接线；不能复用本地演示checkbox/digest作为授权|
|搜索/tools|未授权|Grounding/YouTube/Bilibili/file/code/function tools分别评审；任何Provider不能自授权|
|依赖/部署/CSP/Judge|未授权|每项独立批准；不能顺带放开sandbox、result_unverified或部署|

即使未来补上环境变量、API key、预算或同意框，也不能启用当前代码；须另一次受审实现与明确批准。M4.2B.1/M4.2B.2尚未开始。
