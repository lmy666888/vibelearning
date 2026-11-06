# M5.1 AI可靠性与离线诊断

## 已核实的两条集成

- 历史FastAPI LLM适配器为OpenAI兼容路径，backend/.env经原配置加载；变量名称包括LLM_API_KEY、LLM_BASE_URL、LLM_MODEL、LLM_TIMEOUT_SECONDS。本轮不读取任何私密值、不改.env、不判断凭据有效性。
- 当前独立dev Gemini网关固定native v1beta REST：`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:countTokens`，以及同一model的`:generateContent`。它不是将OpenAI兼容baseURL直接拼接native方法。用户的旧baseURL配置不能证明此独立网关可用。

M5.0实际失败为网关502/MODEL_UNAVAILABLE，源自上游404；旧日志未区分countTokens或generateContent，所以不能追溯断言是模型不存在、key权限、地区还是某个子请求路径问题。没有成功生成的证据。

## 本轮代码改进

ProviderStageError继承GatewayError，保留公开code/status。内部只携带受限阶段名与HTTP状态，不含上游body、凭据、问题或生成文本。已有私有SQLite attempts.status新增安全格式`provider-countTokens-404`或`provider-generateContent-404`，使下一次另行授权的失败可审查。预算预留/不退款、并发1、10次、8192/512token、20秒总时限、loopback/CSRF/grant/kill、生产关闭全部保持。

新增离线MockTransport测试10例：两个阶段×401/403/404/429/500，验证code、阶段、HTTP状态、停止调用次序、预算不返还、无敏感body泄漏。公开API响应仍只有原detail.code。

本地deterministic progressiveHint最高级对21课使用手工例题与推导，明确“固定教学案例，不等于当前模型答案”。其余课例保留原hint。真实证据仅来自原context/receipts，不根据一次错误诊断误解。HTTP Mock仍明确标“不是Gemini”。

## 未执行

本轮没有新的live审批，因此没有token计数、模型列表或生成请求；未启用AI、搜索、云资源、付费模型或部署。API可达性与模型真实可用性仍未验证。下一次需要单独明确授权后再以一条合成请求区分失败阶段，不能将离线成功当成live成功。
