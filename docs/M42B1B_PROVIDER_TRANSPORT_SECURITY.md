# 未来 Provider Transport 安全规格（未实现）

2026-11-02。仅设计，不提供可运行 HTTP transport；当前 DisabledGeminiAdapter 原样保留。

## 固定目的地与请求

拟首次 Live 仅允许 `POST https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent`。主机精确匹配、443、HTTPS、系统可信 CA、证书和 hostname 验证；不接受 userinfo/自定义端口、重定向、模型生成URL、用户baseURL、代理或 endpoint参数。备用需单独批准/新 consent，不能自动换路由。使用原生 REST 以明确处理usage和结构输出；保留旧 OpenAI-compatible 出口关闭，不复用其自由baseURL。

依据：[公开 REST generateContent](https://aistudio.google.com/api-reference/generate-content)，核验2026-11-02。固定path本身不等于已验证传输实现。

拟仅 systemInstruction + 单个合成 user contents，candidateCount=1、maxOutputTokens<=1024、JSON MIME/审定schema；无历史、多模态、cache、stream、continuation、tools、functionCalling、grounding、codeExecution或文件。模型只产生展示字段；可信 usage/provider/model 由后端补充。system template使用版本和hash锁定，用户问题及context通过JSON序列化传入，不能拼接为系统权限。模型名仍待批准，当前schema不接受它。

## SSRF / DNS / TLS

启动时和每次连接前解析固定主机；拒绝 loopback/private/link-local/metadata/unspecified/multicast/reserved、IPv4-mapped私网及混合答案；只接受公网地址。不是仅调用一次 getaddrinfo 后再让客户端重解析。未来需经审查的 transport 将本次验证IP绑定到实际socket、连接后peer IP核对、SNI和证书仍验证官方主机；连接池/重连重新应用策略。不能安全绑定就拒绝执行。固定DNS本身不能抵御TOCTOU；这部分当前未实现、未验证。独立egress限制属后续审批，不在本轮改主机防火墙。

禁止 HTTP_PROXY/HTTPS_PROXY/ALL_PROXY/NO_PROXY、客户端 trust_env、任意CA/SSLKEYLOGFILE注入；不发送浏览器cookie、csrf、consent grant、账户标识或代理头给Google。API key只进认证header，不放URL query，禁止HTTP wire debug、HAR和APM body捕获。

## 边界与生命周期（拟议上限）

|项目|值|
|---|---|
|浏览器API envelope|<=12288 bytes，现有|
|canonical context/question|<=8192 bytes，现有；首次总prompt还需更小|
|system+user总UTF8文本|<=8192 bytes，未来额外收紧；计token上界证明未完成时阻断|
|发送HTTP JSON|<=16384 bytes，包括schema，先序列化测长|
|供应商envelope|<=65536解压后bytes；流式读取只为截断计长，不向UI流式响应|
|内部Output|<=12000 bytes；现有各字段限制保留|
|连接/写入/读取超时|3s / 3s / 10s|
|总截止时间|15s（包括DNS/TLS/读取/校验）；不能相加变无限|
|并发|未来隔离实验1；当前真实并发0|
|重试/自动fallback|0 / 禁止|

拒绝压缩或同时对压缩与解压设限，Content-Length不能取代逐块计长；拒绝非JSON/非UTF8/NaN/重复JSON key/多candidate/未知part/functionCall/可执行blob。finishReason非正常结束（含安全拒绝、截断、continuation）不给可用解释，不接续。结构schema只提供语法约束，不能证明物理事实。外层usage严格数值/模型核对；usage缺失或超限保留全预留并停会话，不伪造零。

取消前尚未dispatch可终止；dispatch后取消关闭socket/任务但不保证供应商停止或免收费，保留预留和请求计数，不重试。使用单次grant和新idempotency key；cancel不允许再次使用旧grant/key。浏览器超时不是供应商结算证明。

## 错误归一化

|来源|拟内部稳定错误|UI/账务|
|---|---|---|
|401/403|PROVIDER_PERMISSION_DENIED|不回显正文；停止、检查密钥/权限|
|404|PROVIDER_MODEL_UNAVAILABLE|模型或端点；不fallback|
|429|PROVIDER_RATE_LIMIT|停止，不自动重试；配额未知|
|5xx/DNS/TLS|PROVIDER_FAILURE|不回显URL/body/密钥|
|deadline|PROVIDER_TIMEOUT|保留未知费用|
|取消|CANCELLED|同上|
|安全拒绝/无candidate|PROVIDER_CONTENT_BLOCKED|无教学结果，不修改证据|
|schema/usage/超长|INVALID_PROVIDER_OUTPUT|拒绝结果；未知usage停会话|

当前 normalize_error 仅已有有限码，本表为未来设计；不得宣称映射已实现。只记录请求随机ID、批准实验ID、固定model/version、状态码类别、耗时、可信token/cost、结果；不记录prompt/key/raw response/grant/cookie/digest。

## 威胁与控制

|攻击|现有控制|Live缺口/检验|
|---|---|---|
|prompt injection要求提权|question只是数据、无工具、strict输出|模型可说错话；36题审阅，不称防注入完美|
|URL/HTML注入|resource ID白名单、React文本|文本中的伪造URL也不得自动链接/访问或称已核验|
|评分/掌握度伪造|schema禁score/verdict，UI无写证据动作|解释文本自称AC/已掌握是critical人工失败|
|重放/换payload/跨session|原grant绑定与60sTTL、去重|真实预算与grant原子协调尚未接线|
|SSRF/DNS重绑/代理|无真实transport|需离线DNS/peer/TLS/redirect测试及独立审查|
|巨大/畸形响应|内部schema上限|需要未来wire层长度、重复key与总截止测试|
|凭据泄漏|当前路径不读密钥|新增launcher/日志/trace防漏审核，不能只凭gitignore|

公开生产仍禁止；本机匿名session并非年龄认证、用户账户或生产授权。
