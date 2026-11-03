# M4.2B.1a API and Consent Contract

日期：2026-11-02。复用`backend/app/api/routes/assistant.py`，所有响应no-store。

|POST endpoint|请求|成功响应/语义|
|---|---|---|
|`/api/assistant/mock-session`|空JSON；明确Origin；专用runtime|复用/签发原assistant Cookie与CSRF nonce；不执行|
|`/api/assistant/mock-preview`|payload, csrfToken|精确payload、canonical、digest、固定Mock provider/目标、excluded、60秒、mockOnly=true/externalEnabled=false|
|`/api/assistant/mock-grant`|payload, csrfToken, digest, decision=`approve-mock-once`|grant随机nonce，绑定身份+摘要+provider/model，TTL60秒|
|`/api/assistant/mock-explain`|payload, csrfToken, grant, idempotencyKey|kind=mock、requestId、syntheticUsage=true、经原Output验证的result|

旧`local-session/consent-preview/consent-grant/explain`保留兼容，Gemini仍拒绝；没有把旧演示替换为真实AI。

## 规范化字段

```json
{"version":1,"provider":"local-development-mock","model":"synthetic-v1","question":"explicit question","labId":"math","topicId":"math-derivatives","conceptIds":["secant-derivative"],"locale":"en","parameters":{"a":1,"h":0.01}}
```

字段顺序示例不是摘要协议：服务端以原`canonical()`排序key/紧凑UTF-8 JSON并SHA-256；前端显示服务端返回的canonical字符串，后续提交服务端payload，不用客户端自算digest授权。客户端也验证canonical和payload等价且与原白名单快照相符，防错误/伪造响应替换。payload最多8KiB；body12KiB；问题2000字符；flat参数严格类型、范围与ID归属，未知字段拒绝。provider/model只允许原Gemini配对或Mock配对，不能混搭/传URL。

CSRF nonce与Cookie分离，存在原session_csrf映射中，不进provider payload或audit。不是把csrf布尔值当consent。Bootstrap依赖固定回环、允许Host/Origin与JSON；后续新状态操作必须同时有有效Cookie和匹配CSRF。

## 同意与幂等

原ConsentStore在锁下验证nonce、expiry、session、digest、provider/model并消费。16并发消费者仅1成功；HTTP并发复用同grant最多1次provider调用。MockAdmission先原子准入，再消费grant；失败不执行。每session/key只执行一次，无缓存回答，重复409。新key不能复活已消费grant；同一问题的新请求仍需新明确同意。

grant/CSRF只保存在前端组件内存，不进storage。问题/允许参数/语言/Lab改变即卸载旧流程。预览客户端60秒失效；grant服务端60秒到期；服务器不把前端checkbox当身份或授权。用户直接构造自身合法批准请求不等于技术上证明“人已阅读”，生产交互与审计仍待设计。

取消前不发送execute则provider不调用；已入站断线尽力取消任务。开始执行后不能承诺服务端回滚，即使UI不再展示。取消/超时grant不会恢复；自动重试为0。错误只返回固定code，无原始异常/请求内容。
