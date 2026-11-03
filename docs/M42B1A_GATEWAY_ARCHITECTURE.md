# M4.2B.1a Secure End-to-End Mock Gateway

日期：2026-11-02。仅本地开发集成；不启用Gemini或M4.2B.1b。

## 前置审查

检查实际工作树与M42B0_ACCEPTANCE：已有assistant router为`/api/assistant`，旧preview/grant/explain仅演示Gemini拒绝；原前端只计算本地摘要，没有HTTP。原ConsentStore已有加锁single-use消费；ExternalPolicy全零，参考ledger未接真实Provider；旧OpenAI-compatible真实HTTP出口硬禁用。

现有assistant会话是服务端保存的随机opaque Cookie，不是生产账号，也不同于旧Physics AI的签名匿名Cookie。它可安全绑定本地请求，故复用原sessions/ConsentStore，增加同一session下的CSRF nonce，不另建身份或同意系统。原ConsentStore逐字节保留。原共享知识/resources/reassessment与Judge门保持权威。

## 实际信任边界

```mermaid
flowchart TD
  LAB[Math / Physics / CS allowlisted snapshot] --> LOCAL[Existing local explanation default]
  LAB --> UI[Lazy Development Mock UI]
  UI -->|explicit prepare only| SESSION[Fixed-loopback FastAPI session + CSRF]
  SESSION --> PREVIEW[Strict payload / server canonical JSON + digest]
  PREVIEW --> REVIEW[Browser displays exact server fields / unchecked opt-in]
  REVIEW -->|explicit approve| GRANT[Existing session-bound 60s ConsentStore]
  GRANT -->|separate execute| GATE[Mock runtime policy / rate limits / atomic consume]
  GATE --> MOCK[In-process fixed synthetic provider]
  MOCK --> VALIDATE[Existing Output validator / known concepts and resources]
  VALIDATE --> RESULT[MOCK-labeled informational result]
  GATE --> AUDIT[Bounded metadata only]
  GEMINI[Disabled Gemini / legacy HTTP kill switch] --> DENY[PROVIDER_DISABLED]
```

没有新增聊天引擎/评分系统。新Mock provider注册在原provider_registry的显式开发分支；默认registry仍只有disabled Gemini，原select_provider不能意外选择Mock。host runtime才能准入Mock，provider descriptor不能给自己加tools或改目标。外部预算没有接Mock或上调。

## 前端状态机

```mermaid
stateDiagram-v2
 [*] --> Idle
 Idle --> Preparing: explicit prepare
 Preparing --> Preview: server validates
 Preview --> Approving: opt in + approve
 Approving --> Approved: session-bound grant
 Approved --> Executing: separate execute
 Executing --> Result: validated MOCK
 Preparing --> Failed: unavailable/denied
 Approving --> Failed: invalid/expired
 Executing --> Failed: timeout/output failure
 Preview --> Canceled: deny
 Approved --> Canceled: cancel
 Executing --> Canceled: abort UI
 Canceled --> Preparing: new explicit request
 Result --> Preparing: new explicit request
```

打开助手/打开Mock UI都不请求网关。按question/topic/locale与允许参数的版本key卸载旧Mock流程；各Lab只提供小型版本信号，不额外调用原快照读取器。CS草稿不读取；参数变更后旧approval失效。跨Lab/语言/关闭会中止fetch并拒绝旧序列结果。旧本地解释、资源、视频和再评估仍独立可用。

## 已实现与限制

实现本地入口、CSRF、规范化预览、逐次同意、独立Mock准入/幂等/限流、取消/超时、输出校验与metadata审计。没有真实HTTP Provider、SDK、账号系统、共享事务、生产CSRF部署、付费计量或联网资源发现。进程内class是受审本地代码，不是恶意插件隔离沙箱。公开部署仍禁止。
