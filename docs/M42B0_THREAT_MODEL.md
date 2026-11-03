# M4.2B.0 Threat Model

日期：2026-11-02。范围是新增本地安全基础与旧AI网络出口，非生产渗透测试。

资产：API密钥、问题、学习证据、CS草稿、评分记录、后端计算资源、quota/billing、会话/用户身份、资源完整性。

对手：匿名或已认证恶意用户、跨站浏览器攻击者、prompt-injection作者、恶意资源供应商、可读前端bundle者、被攻陷/误配Provider。可信边界：浏览器→FastAPI；匿名会话→真实身份；request→grant；policy→adapter；provider output→课程/评分；单进程→共享基础设施。仓库中受审代码不是不受信任远程插件。

下表控制标记：I=实际实现/测试，D=仅设计，P=生产基础设施待建。

|威胁|入口/边界|影响|预防|检测与测试|剩余风险|
|---|---|---|---|---|---|
|Key提取|bundle/凭据→客户端|配额盗用|I 无新key/SDK；旧真实传输硬拒绝|safe-copy、无env内容读取、legacy_transport测试|旧运行中进程未自动重启；主机安全P|
|未授权AI|API→adapter|费用/外传|I Provider固定disabled；零policy|registry/API有效grant仍503测试|本地恶意修改代码不在本轮沙箱内|
|Consent重放|grant→执行|重复费用|I 锁下single-use消费|consent_exact/API二次请求拒绝|多进程共享消费P|
|载荷替换|浏览器→grant|意外问题/上下文外传|I digest绑定载荷/provider/model|substitution/digest mutation测试|未来跨语言canonical协议D|
|跨身份grant|匿名会话→另一会话|越权|I 服务端session绑定|cross-user/identity测试|真实用户/tenant认证P|
|CSRF|其他站→有Cookie路由|冒名操作|I 必须明确允许Origin、Strict Cookie|missing/evil Origin测试|生产CSRF token/HTTPS P|
|CORS误配/DNS rebinding|Host/Origin/peer→loopback|公开入口|I 原无wildcard；新Host/peer校验|boundary/forged forwarded tests|反向代理信任配置P，不以CORS单独认证|
|Flood|匿名请求→CPU/内存|DoS|I body12KiB、128session/grant、签发8/min、256audit|flood/body/cap测试|loopback其余路由无完整生产速率隔离P|
|并发预算绕过|检查→预留|超费|I 同锁日/月/并发预留参考实现|64竞争5额度测试|跨进程原子账本P；当前硬拒绝|
|Token耗尽|问题/响应→资源|延迟/费用|I payload8KiB、模型limits、output12KiB|malformed/token/oversize测试|真实tokenizer/响应流transport D|
|自动重试放大|超时→重试|额外费用|I descriptor0retry；未知用量保留预留|idempotency/cancel accounting测试|真实provider用量调和P|
|Prompt injection|问题→模型指令|执行/泄密|I 文本仅数据、无tools、无活transport|inert injection/unknown tools测试|未来模型教学语义注入D|
|Unsafe tools|输出→执行权限|代码/系统破坏|I Output extra forbid，无dispatcher|tools/verdict/score拒绝|未来Provider不能自授权，需host policy审查|
|SSRF|provider/model/URL→网络|内网访问|I 固定ID/model/destination；无HTTP|URL/provider选择拒绝测试|未来transport域名/重定向/IP策略D|
|伪资源URL|输出→视频|钓鱼/恶意iframe|I 只接受当前主题原resource IDs|forged URL/cross-topic资源测试|原资源供应商自身可变化|
|HTML/XSS|问题/输出→DOM|脚本执行|I React文本；不接受HTML授权|原XSS回归、output schema测试|未来Markdown渲染需独立评审|
|跨Lab泄漏|路由→pending snapshot|错误上下文|I 原取消/序列号；预览按question/topic/locale重建|原隔离/新preview E2E|同机恶意脚本P|
|CS代码外传|editor→context|隐私泄漏|I allowlist，只algorithm/step/count|CS marker不进payload的unit/E2E|学生自行在question输入的内容需明确披露|
|存储损坏|storage→consent/evidence|误授权/进度损坏|I consent不持久化/不读storage；原schema门|原storage/reassessment回归|多标签与云同步P|
|Stale结果|异步digest/response→新问题|错误同意|I unmount sequence/key；原请求取消|stale digest/language/Lab测试|未来网络取消不能假定零费用|
|伪权威评分|output→assessment/Judge|错误掌握/可信Verdict|I extra fields拒绝，无写证据工具|schema verdict/隔离回归|教学准确率仍未真实评估|
|环境误启用|env/key→provider|自动外传|I 无env激活路径；旧_request硬拒绝|unexpected env+AsyncClient spy测试|已有旧进程需受控重启；不自动部署|
|Provider误配/攻陷|descriptor/response→gateway|越权/原始错误泄漏|I 固定registry+safe errors+strict output|invalid model/error normalization测试|真实上游安全/供应链审查P|

检测局限：单元与ASGI是离线验证；Mock不证明真实Google安全性。没有网络抓包级全主机保证，没有生产身份、分布式竞态、DoS或真实外部模型测试。API无审计读endpoint，metadata只在本地内存；生产审计访问控制P。
