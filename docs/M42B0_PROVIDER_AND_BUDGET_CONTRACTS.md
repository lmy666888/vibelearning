# M4.2B.0 Provider and Budget Contracts

日期：2026-11-02。

## 已实现

`ExternalPayload`与`Output`是严格Pydantic契约；平台既有TutorProviderContract和本地reviewed Provider继续原用，不另建聊天系统。前端只增加外部投影与演示组件；后端扩展现有governance模块，旧API路由和MockTransport契约保留。

ProviderRegistry只有DisabledGeminiAdapter。descriptor含ID、候选模型、固定目标、不可用状态、text-explanation能力、无tools、15秒超时策略、0重试、8192输入/1024输出上限。execute永远抛PROVIDER_DISABLED，取消参数是契约，未建立HTTP请求，不能产生费用。没有SDK实例、凭据读取、模型工具、搜索或可变base URL。

旧OpenAICompatibleProvider的_request也增加代码级阻断：只有测试明确注入的原httpx.MockTransport可走原模拟契约，普通网络/ASGI/自定义transport均拒绝。环境变量和key不能解锁。这是有意关闭旧live能力的安全兼容变化；旧API合约、local助手与原Mock测试保持。旧AI_ENABLED/ready字段不能单独代表现在的可执行性，应以新capabilities和硬门为准；未来应统一旧readiness表达，此项没有伪装已完成。

DeterministicMockProvider仅存在于隔离测试，不在runtime registry或学生UI。原legacy测试仍明确使用MockTransport，不是真Gemini评估。

## 零默认

ExternalPolicy：enabled=false；daily/monthly budget=0microUSD；requests=0；user minute/daily/concurrency=0；global concurrency=0；tools_allowed=false。模型名和环境变量都不能改变这些默认值。新HTTP执行在验证同意后即硬拒绝，不进入收费执行或ledger。

## 离线参考账本（已实现并测试，不是生产共享账本）

ExternalBudgetLedger以进程内threading.Lock原子完成“核验限额+计数+预留”：逐用户分钟/日请求、全局日请求、逐用户/全局并发、日/月费用、唯一identity+idempotency key、输入/输出上限。64个模拟并发请求争用5microUSD，恰好5成功、59预算拒绝。不是实际费用。

价格对象必须具有匹配model、verified标记和非负整数费率；缺失价格/身份、store unavailable、无效policy、kill switch均拒绝。测试价是synthetic-test-model，不把公开价格表自动当作本项目已批准价格。

预留按保守输入输出上限向上取整；未知用量、取消、超时保留全预留额。实际已核验用量可结算；超过预留会计入并触发kill，不会静默截断费用。重复idempotency不创建第二次执行；重试需独立计数与费用，当前Adapter0自动重试。seen最多4096，达到上限拒绝；没有无限字典增长或自动“过期退款”。

## 设计/基础设施待办

Ledger没有接入真实执行（执行不存在）。它不跨进程、不持久化、不提供数据库事务或故障恢复。公共部署必须另建/审查共享原子reserve-consume-reconcile、全局幂等结果记录、未知费用与孤儿lease处理、真实token计量、价格版本/到期、跨月恢复、成本补偿和运维kill。实际Provider cancellation不保证零费用。

旧quota仍服务legacy mock契约；新ledger是外部助手安全契约的参考实现，不宣称替代旧quota或全平台已经共享月预算。未来真正启用前必须统一执行路径，不能并行收费逃逸。

Output只允许解释、已知概念、可选follow-up、当前主题已核验resource IDs、provider/model、limitations与usage。拒绝URL、tools、score、verdict等额外字段。输出只可渲染文本，不可授权、运行代码、修改Judge或写入M4.1评分证据。
