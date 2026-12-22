# M4.2B.0 AI Gateway Architecture

审查日期：2026-11-02。实现前差异记录：M4.2A的5概念共享助手为纯本地，未接后端；旧Physics AI API有实际httpx传输，AI_ENABLED默认true，环境配置可使旧适配器工作。既有vl_ai_session是服务端签名的匿名会话，不是账号、租户或生产认证。旧quota支持日预算，但不完整支持月预算、用户级并发或新请求绑定同意。这些不能标记为已具备生产安全条件。

本轮在既有governance模块中增加可复用安全基础，不另建聊天/评分系统。旧API合约和MockTransport测试保留；实际网络传输增加代码硬阻断。新Gemini skeleton没有http客户端，不读取环境或凭据；新路由只提供本地能力、会话与同意演示，执行永远PROVIDER_DISABLED。

后续各节与实际验收结果在实现完成后补齐。

## 实际模块和架构

```mermaid
flowchart TD
  UI[Existing Universal Assistant / five local concepts] --> LOCAL[Existing deterministic provider / Math Physics engines]
  UI --> PREVIEW[Lazy external preview / opt-in demo / immutable snapshot]
  PREVIEW --> MEM[Browser memory only / no fetch / no server grant]
  ASGI[Offline integration tests] --> SESSION[Loopback + Host + explicit Origin + server local session]
  SESSION --> VALID[Strict ExternalPayload / shared security allowlist]
  VALID --> CONSENT[60s identity-payload-provider-model grant / atomic single-use]
  CONSENT --> DENY[Disabled Gemini Adapter / PROVIDER_DISABLED]
  DENY --> AUDIT[Bounded metadata audit / no prompts]
  BUDGET[Zero-default policy / offline atomic reference ledger] -. future reviewed execution wiring .-> DENY
  OLD[Existing v1/v2 AI endpoints / existing governance] --> GUARD[Legacy transport code kill switch]
  GUARD --> MOCK[Explicit in-process MockTransport tests only]
  DENY -. no transport .-> GOOGLE[Gemini: never called]
```

当前前端不会调用后端consent endpoints；它演示的是“将发送哪些字段”，不伪装已通过server identity验证。实际后端grant流程通过ASGI验证，provider执行仍固定拒绝。HTTP入口和预算参考ledger均属于现有模块化单体governance；没有新微服务或第二套聊天/课程引擎。

## 实现状态

|类别|状态|
|---|---|
|已实现/已测试|旧网络出口硬门、disabled registry/adapter、strict sanitizer/output、local-only会话与grant、bounded metadata audit、前端演示和本地fallback|
|已实现但只用于离线参考测试|日/月预算、用户/全局速率并发、原子预留与幂等/结算ledger；未接真实执行|
|设计未实现|真实transport、真实usage/费用核对、未来network TutorProvider结果接线、SSRF DNS/IP策略、生产取消/重试调和|
|生产基础设施缺失|认证/tenant/CSRF token、HTTPS session/可信代理、共享持久化grant/budget、审计访问/加密/运维|
|需批准|账户/凭据访问、任何真实请求/费用、依赖、搜索/tools、部署与M4.2B.1/2|
|需供应商复核|受众/地区条款、Free资格、模型访问、价格/保留/删除政策|

现有知识/resources/assessment仍唯一权威。shared/assistant-policy.json只投影安全允许的ID、参数名、固定provider/model；前端测试对比原registry防漂移，不存另一份讲解或评分规则。
