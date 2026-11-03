# M4.2B.1b-Live 正式审批清单

2026-11-02，状态：**NOT APPROVED / BLOCKED**。Prep完成不授予执行权限；下面待办需新的明确指令及实现审查。此前批准Pyodide/Mock并非Gemini授权。

## 必须由用户/负责人另批

- [ ] 指定 exact模型（建议gemini-3.5-flash-lite），不得自动备用。
- [ ] 指定合成dataset版本/hash、允许题ID/locale/参数、操作者和有效期。
- [ ] **明确最大请求数**（当前null）。
- [ ] **明确USD总最大额**（当前null），失败/timeout计入；免费也不能省略。
- [ ] 确认账户实际模型资格、quota、数据处理模式和地区；不批准自动billing或云资源。
- [ ] 确认成年隔离测试及条款适用性；真实学生/未成年人/公开产品需法律和机构审核。
- [ ] 批准server-only受限key注入与测试后撤销/轮换，不能将key发到聊天。
- [ ] 单独批准实施和审查受限Live transport；不把本文当功能开关。

## 实施/安全核验尚未完成

- [ ] 固定host/path/model、HTTPS、无redirect/proxy、DNS/IP绑定与peer/SNI验证。
- [ ] 精确REST JSON Schema子集、thinking上限与总prompt token安全界限。
- [ ] wire长度/解压限额、截止/取消、finishReason、modelVersion、usage与错误映射。
- [ ] 原ConsentStore与真实预算/单次grant原子协调，持久实验次数/费用及重启中止。
- [ ] 价格版本/过期拒绝、未知费用保留、total request count、kill switch。
- [ ] 凭据日志/trace/错误/浏览器artifact防漏review；模拟供应商异常测试。
- [ ] 保留旧AI出口封禁、Mock、安全状态与Judge契约；完整回归。
- [ ] 独立review者签名/日期/实现SHA（未来）；仅当前Prep代码和文档审查不替代。

## 当前已确认

- [x] Gemini硬禁用、真实预算0，没有Live transport。
- [x] 保留原同意存储、白名单、输出schema，未拓宽context。
- [x] 官方模型/定价/隐私资料、受限实验方案和36题已备齐。
- [x] 本轮不读实际凭据、不发Gemini、不部署、不执行Git变更操作。

公开生产额外门槛：真实身份/年龄地域策略、跨worker原子账务、DPA/数据权利/审计、运维和可用性。这些不能由loopback匿名cookie满足。任何批准缺失则保持disabled，不自动请求非零默认值。
