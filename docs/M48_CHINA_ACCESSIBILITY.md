# M4.8 — Mainland China accessibility / unverified

2026-11-04。没有大陆网络测量、真实设备或本地hosting资源，不能宣称大陆可用。

|面向|当前事实/风险|审批后验证|
|---|---|---|
|domain/DNS/CDN|本地无正式domain，海外CDN不保证大陆命中/稳定|多省/多运营商解析、TLS、冷/热缓存、p50/p95和失败率|
|backend/PG|未部署，无跨境时延实测；PG不能暴露公网|same-origin API、跨境timeout、账户/同步冲突、数据流向|
|Gemini|disabled；官方地区列表未列中国大陆，不假定境外proxy可合法/稳定绕过|受支持地区/条款/用户资格与替代provider另审，不自动启用|
|YouTube|本轮无大陆播放证据，不作为中文课程必需依赖|合法官方播放/外链可达性；失败仍保留本地讲解与练习|
|Bilibili|仅已登记官方外链，无通用合法search/嵌入接口|实际App/浏览器外链、地区/版权/嵌入限制，按官方合同集成|
|analytics/identity|全部外部未激活，跨境第三方可达性未知|审批后测endpoint，不在不可达时静默收集或跨区转发|
|资源/3D/编辑器|本地托管Three/Monaco/Pyodide核心，减少外部依赖|低网速首次大资产、失败重试/缓存、移动内存|

中文默认只推荐中文，有缺口就空列表；明确选择后才跨语言。本地学习不是对整个网站离线/PWA承诺。

中国内地hosting/CDN、备案、可能适用的数据/教育/生成式AI和跨境要求须按真实主体/用户年龄/业务模式审查；不是读一页文档即可认证。阿里云[ICP备案说明](https://help.aliyun.com/zh/icp-filing/basic-icp-service/product-overview/what-is-an-icp-filing)指出内地服务器提供网站服务需相应备案；不据此替代具体法律判断。Google[可用地区列表](https://ai.google.dev/gemini-api/docs/available-regions)是资格信息，非延迟保证。没有创建内地资源、代理或规避方案。

验收协议：在经授权的大陆移动/联通/电信网络记录build/地区/时间，首页与3Lab、身份、同步、资源fallback各完成一轮；只记录聚合时延与错误code，不收用户IP/学习内容。与境外对照隔日复测。若任一核心本地活动/账户数据无法可靠恢复，不能对该区域承诺Beta；可先限定受支持地区，中文locale不等于大陆服务承诺。
