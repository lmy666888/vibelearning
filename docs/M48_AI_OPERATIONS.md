# M4.8 — AI operations / disabled external generation

2026-11-04。没有执行真实 Gemini、付费请求、外部搜索或读取 API key。

## 三条路径不能混称

1. 本地 deterministic tutor：原科学模型/原评分与新LearningContext解释。不是真实Gemini。
2. explicit local HTTP Mock：既有 consent/CSRF/grant/snapshot/structured validation，与原MockAdmission进程内限额；仅开发测试，不是生产分布式预算。
3. external provider：DisabledGeminiAdapter，代码层无env激活路径；M4.7未核实，未据此假设真实生产集成。

## 新增持久账本

app/governance/postgres_budget.py 使用独立最小权限PG角色。control singleton FOR UPDATE 序列化跨独立pool预留：全局UTC日/月成本、全局日次数、每用户分钟/日、用户/全局并发、稳定请求UUID重放拒绝。provider/model需与已验证Price匹配；严格input≤8192/output≤1024，无工具、无默认重试。默认 ExternalPolicy.enabled=false、预算0。

30s lease到期只释放并发，不退款；timeout/cancel/unknown usage按全额预留结算，重复settle不再次退款。actual超出reserved后持久kill switch阻断新预留；DB不可用 fail closed。用户key做hash，账本不存prompt/code/answer。价格单位integer micro-USD，是估算账本，不是供应商账单；合成Price不是真实模型报价。

## 验证

真实PG两个独立pool并发争抢小预算不能超额；重放/结算/unknown usage/lease expiry/预算耗尽/overrun kill/关闭store拒绝/default disabled测试通过。旧gateway/context安全测试随全量回归执行，保留组件ID/步骤/证据/snapshot白名单，输出作为不可信数据，不扩展成绩工具。

## 上线阻塞

新账本尚未接入真实provider dispatch，不能宣称所有旧路由已经采用它。未来必须统一所有实际外呼的 shared authority、保证pricing保守上界、审计usage真实性和请求截止、验证crash recovery/多进程，而非只把启用flag打开。预算授权建议未来global$1/day/$20month，user20/day/global2并发/user1、15s/retry0；这些是审批候选，不是当前运行限额。匿名只允许本地探索，真实AI需受控身份，不能依赖IP为唯一用户。Redis既有路径不删除，迁移authority需专项评审。
