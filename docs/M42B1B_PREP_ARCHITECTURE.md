# M4.2B.1b-Prep 架构与前置审计

日期：2026-11-02。仅准备；所有未来设计均未激活。验收入口：[Acceptance](M42B1B_ACCEPTANCE.md)。

## 真实状态及证据

|边界|代码证据|本次审查结论|
|---|---|---|
|本地助手|frontend/src/assistant/Assistant.tsx、core.ts；三个 Lab 的 snapshot/contextVersion|默认确定性本地解释，状态改变使旧捕获失效；不自动外发|
|浏览器 Mock|MockGateway.tsx、mockGatewayClient.ts|prepare → server preview → 未默认勾选的同意 → grant → 独立 execute；5 秒浏览器超时；结果明确 MOCK|
|API|backend/app/api/routes/assistant.py|mock-session/preview/grant/explain；服务端 session、CSRF、Origin/Host/peer 检查、12 KiB 入站限制|
|独立启动边界|backend/app/mock_dev.py、governance/mock_gateway.py|显式 app.state 授权、单 worker、127.0.0.1、禁止代理头、清理继承的 AI/LLM/GEMINI/JUDGE 环境变量；不是公开身份服务|
|输入|governance/assistant_contract.py::ExternalPayload|5 个 topic 的既有 allowlist、单 concept、有限标量、8 KiB canonical；不含编辑器代码、历史、用户 ID|
|同意|governance/consent.py::ConsentStore|原有单实现；identity/digest/provider/model 绑定、60 秒、单次消费、锁、容量128；无原始问题存储|
|Mock 资源治理|external_budget.py::MockAdmission|单 session 20 次、用户并发1/全局2、有界去重；独立于真实预算|
|输出|assistant_contract.py::validate_output|严格 schema；按 topic 约束 concept/resource ID；禁止额外 tools/verdict/score 字段；文本仍不可信|
|真实 Gemini|external_provider.py::DisabledGeminiAdapter|execute 无条件 PROVIDER_DISABLED；没有 HTTP/SDK 或密钥读取|
|旧出口|services/ai/provider.py::_request|仅允许显式 httpx.MockTransport 离线测试；真实网络路径拒绝，环境变量不能解除|
|真实预算|external_budget.py::ExternalPolicy、ExternalBudgetLedger|enabled=false，请求/日/月/并发全0；锁与保守预留仅为单进程参考，未接入真实 transport|
|审计|governance/assistant_audit.py|有界内存元数据；没有原始 payload/digest/凭据；不是持久生产审计|

审阅了 M42B1A 的架构、验收、身份边界、未来激活门槛文档，并交叉检查上述源代码和 test_assistant_gateway.py、test_mock_gateway.py。未以旧报告测试数替代本次执行。

## 未来集成（尚未实现）

```mermaid
flowchart LR
  L[Math / Physics / CS allowlisted snapshot] --> U[React Assistant]
  U --> M[现有 loopback Mock Gateway]
  M --> C[原 ConsentStore + canonical digest]
  C --> D[Deterministic Mock]
  U -.另一次审批及重新预览.-> G[未来隔离测试 Gateway]
  G -.原 ConsentStore.-> A[原子授权 / 预算 / 单次 grant]
  A -.待实现及安全审查.-> T[固定 Gemini REST transport]
  T -.未启用.-> V[结构验证 + 可信 usage 元数据]
  V -.不可信解释文本.-> U
  V -.禁止.-> J[Judge / grading / mastery evidence]
```

复用现有请求、错误 envelope 与同意存储，不创建平行 ConsentStore。未来实施需跨 ledger reserve 与 grant.consume 协调：先校验 session/CSRF/规范 payload/定价，原子预留并 consume；消费失败关闭预留的 inflight，但保留去重/计数和保守费用。崩溃或结果未知绝不能释放为免费重试。第一次隔离会话单进程、单用户；重启即中止该实验，先人工核账，禁止自动恢复预算。

## 合约迁移门槛

现有模型 Literal / shared policy 仅允许被禁用的 gemini-2.5-flash-lite（Mock 为 synthetic-v1）。本轮不修改它。推荐3.5不等于现有合约兼容，新增模型需要未来独立审查，同步前后端、预览展示、digest、provider descriptor、schema、测试和价格版本。旧 grant 不能跨版本/模型复用，切换模型必须新预览/新同意。备用不自动切换。

未来 provider 只生成 explanation、suggestedConcepts、followUpQuestion、resourceIds、limitations；provider/model/usage 由可信后端从固定配置与供应商 envelope 填入，不能相信模型 JSON 自报。保留现有 Output 上限（explanation6000字、followup500、usage8192/1024、总12000 bytes），不得增加 grading/evidence/actions 权限。

## 已就绪与未完成

已就绪：本地助手、Mock E2E、严格投影、原有同意/CSRF、输出拒绝、真实出口关闭。未完成：真实 transport、DNS pin/TLS 审核、真实usage适配、供应商安全拒绝映射、可持久的实验预算、密钥注入、审批机制、真实模型评测。生产还缺身份/年龄地域治理、共享原子预算、数据权利流程、运维与机构合规审查。不能称“Gemini ready to enable”。

本轮仅新增文档、非激活研究 JSON、离线测试；不改业务代码、CSP、Judge、语言和学习状态。保全方式见验收日志。
