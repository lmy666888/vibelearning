# 成本及硬预算方案（非激活配置）

2026-11-02；[官方标准价格](https://aistudio.google.com/docs/pricing)与[限流规则](https://aistudio.google.com/docs/rate-limits)已公开核验。标准文本输入/输出（含thinking）USD/百万token分别为3.5 Lite 0.30/2.50，3.1 Lite 0.25/1.50，2.5 Lite 0.10/0.40。公开免费档不等于无限或该账户可用；RPM/TPM/RPD按项目、不是每key，实际额度需AI Studio确认，容量不保证。

[版本化参考 JSON](data/M42B1B_PRICING_REFERENCE.json)仅在docs，未被运行时导入。货币USD，snapshot版本2026-11-02-v1；价格正式生效日期官方页未明确，字段null，不能伪造。工具价格只作风险参考；缓存/搜索/Maps/函数/代码/批次全禁。将来启用任何工具须重新计价和审批。

## 当前与未来

当前 ExternalPolicy：enabled=false；requests=0，daily/monthly_micro_usd=0，global/user concurrency=0。没有改变。未来USD最大值、请求总数、有效期、最终模型都为null/PENDING，不授权任何非零花费或调用数。

建议技术上限（非执行许可）：输入8192 tokens、输出总计<=1024（含所有可计费thinking）、concurrency=1、retry=0。仅当可证明provider对thinking的上限语义和总system+user tokens安全界限时采用；byte限制不是精确tokenizer，不能未经证明将UTF8字节数视作token数。没有该证明或明确独立上界/定价则阻断。第一批只人工挑选已批准的合成题，不自动跑36题。

预留microUSD = ceil((inputUpperBound * inputPriceMicroPerMillion + outputUpperBound * outputPriceMicroPerMillion)/1e6)，包含全部system/context/schema计费及thinking。不假设free，按付费上界预留；实际免费也不自动返还请求次数。

规划算例：若8192/1024上界得到验证，3.5每请求预留ceil(8192×0.30 +1024×2.50) = 5018 microUSD（约0.005018 USD）；3.1为3584 microUSD。只是算例，不是预算授权。经批准总请求N时至少需要N×上界；总额与次数均需所有者另批，且不能超过当时价格/账户限制。

## 执行账务需求（尚未接线）

- exact模型、价格版本/核验日期/账户tier、identity、实验批准ID、unique idempotency与payload/grant绑定；价格过期、未知或别名变化均拒绝。
- 原子预留实验总额/次数、UTC日/月、用户限制、并发；与原ConsentStore协调单次消费。批准的实验总额独立于每日重置，不能跨午夜获得额外次数。
- usage由供应商envelope读取，不信模型正文自报；prompt、candidate、thought tokens分别核对，避免漏算/重复计；有cache/tool不支持字段即拒绝并保守结算。
- 只有可信完整usage才能退回差额；timeout/cancel/network/未知usage保留全预留、次数不退；未知/超额触发kill并人工核账；新请求不能用新key绕过实验总额。
- no retries；fallback另批新model/newpreview/newgrant/newreservation。失败也消耗请求许可，避免将401/429算免费探测。
- 当前ledger为易失单进程参考，重启会丢状态，不能承担持续生产成本控制。首次Live前必须实现审查过的实验持久账本/不可重启自动续跑机制；崩溃默认停、人工结算，不恢复旧批准。
- emergency kill每次dispatch前/每次拿连接前检查，关闭inflight不保证Google零计费；撤销专用key作为第二层。Cloud billing alert不是硬cap。

未核实账户quota、价格生效期/未来变更、thinking上限语义；运行时定价未激活。上述任一未知且影响成本即阻断Live。
