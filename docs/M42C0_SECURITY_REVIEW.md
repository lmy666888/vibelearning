# M4.2C.0 安全审阅

2026-11-02。本轮是前端本地编排；后端业务、shared policy、所有真实AI安全门、CSP、Judge readiness、package/lockfile均不改。

|边界|证据|
|---|---|
|Gemini/legacy封禁|原DisabledGeminiAdapter、旧_request code kill switch；本次完整Pytest含B0/B1A/Prep tripwire|
|外部AI预算0|ExternalPolicy原文件hash未变；无新provider/HTTP/SDK/凭据配置|
|源代码保护|原buildSnapshot只读CS algorithmId/stepIndex/nodeCount；从不读editor文本；CS sentinel E2E检查草稿/无POST|
|资源/搜索|原catalog有限6条；对象身份+topic/concept/source审核；无搜索/抓取/第三方排名请求|
|视频权限|原iframe sandbox/allow/referrer/CSP保留；onNavigate只是本地通知|
|导航|canonicalURL原验证，明确点击，noopener noreferrer新标签；不是自动导航|
|学习权限|协调器不调用evidence.record、reassessment.submit或trusted评分；原UI事件不携带答案或参数控制命令|
|存储|没有新store或问题持久化；只在明确实践/再评估动作时加载原证据|
|卸载/竞态|原serial/AbortController保留，Lab/topic key隔离；语言只重算本地捕获结果|

本地UI事件属于同源页面导航，不是安全授权凭证；恶意同源脚本本可操作浏览器本地状态，本轮不承诺抗XSS的高利害考试认证。原引擎才拥有本地正确性验证，不能把它称为服务器认证的成绩。

网络观察：新闭环没有fetch/transport；正常Lab原App仍可能GET本地health、编辑器原capabilities。阻断后端时这些GET失败不影响local loop；不得将它们误报为AI或草稿外发。明确视频动作允许走既有网络路径。主E2E原URL用路由拦截，无网页抓取；真实视频opt-in独立记录。

本轮未读实际.env/凭据，不更改环境变量文件，不安装依赖，不登录账户，不提交/push/merge/reset/clean/stash，不部署。安全文件SHA与当前验证结果见验收。没有整机抓包，不能对其他用户进程出网作保证。

残余风险：6条资源教学人工审核仍pending；第三方可用性/隐私；原localStorage不是生产身份；真实AI、数据处理/年龄条款和云Judge审批仍保持原阻断。本里程碑不解除任何Prep门槛。
