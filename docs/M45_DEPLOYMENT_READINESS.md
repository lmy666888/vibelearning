# M4.5 Deployment Readiness — Design Only

2026-11-03。无部署、账户登录、购买、域名注册、配置修改或基础设施操作。费用为规划区间，未核实时价/免费额度/账户限制，不是报价。

## A. Static-first global Web demo（优先候选）

Vite production dist → 静态host/CDN → 自定义域名/HTTPS。仅 Math 本地引擎/课程/助教主旅程；不公开Mock Gateway、生产Judge、LLM凭据或transport。Physics/CS参考探索保留；CS浏览器练习的后端比较和本地HTTP安全边界不因静态部署变成可公开能力，公开版本需审查入口及可用性披露。

当前路由主要为根路径query/deep links；必须验证任意刷新返回index、静态assets路径、404/安全头、HTTPS、缓存immutable hash assets+短TTL index、回滚、CSP/Worker/官方视频策略。原`context=v1`仍兼容但不能在发布时宣传成可用live AI；明确的发布功能门槛另审。当前dev proxy和preview并非生产服务，[Vite官方文档](https://vite.dev/guide/static-deploy.html)说明dist部署与preview的用途区别。

不需要为主旅程公开后端；同源health GET失败不会阻断本地学习，但状态文案/公开路线可见性仍需真实用户评审。API资源应fail closed；不把8000/5174代理、Mock cookies或开发服务器暴露公网。既有浏览器Python资产较大，不能为方便演示放宽CSP/执行权限。

## B. Minimal production backend（future only）

HTTPS Web/API边界 → 认证session → 每用户/租户authorization → 有界rate/budget/concurrency → 幂等学习事件ingestion → managed PostgreSQL。可信评估独立验证，不以客户端analytics completion作成绩。monitoring仅允许安全元数据；不记录prompt/code/key；错误和请求体默认脱敏。单进程Mock identity和内存预算账本不能直接升级生产。

需要数据库迁移与约束、幂等唯一键、重试冲突、ownership、保留删除/导出、备份加密、恢复演练、监控报警和费用硬预算；真实模型、Judge仍另批。没有在本轮创建任何API/数据库/部署配置。

## C. Mainland China reachability（单独验收）

没有大陆网络观测点，本次未测试大陆三网、城市/移动运营商、DNS/TLS、CDN节点、视频/未来统计端点。不能把海外hosting直接认定不可达，也不能声称本次美国/本机播放能代表大陆可用。

发布前从获批真实大陆网络分地区测试首页、hashed assets、刷新、图像交互、官方视频和fallback，记录时间/运营商/成功率与延迟；禁止采集精确位置。既有Bilibili只有函数平移资源，不能伪造一个导数国内替代URL或偷偷代理/下载YouTube。无法播放时仍能做本地解释与原练习，外链不是可达性保证。

大陆host/CDN的备案及主体等前置要求需按实际服务、主体、内容和数据流核验。[Alibaba Cloud中国服务清单](https://www.alibabacloud.com/help/en/china-gateway-program/latest/alibaba-cloud-go-china-checklist)区分区域与ICP备案；不能把一台中国VM当合规完成。具体许可、个人信息处理、跨境和数据驻留需发布范围的合规评审，未作结论。未来统计端点也要独立reachability与隐私审查，未因不使用LLM自动解决。

## 分阶段审批与预算（USD/月，规划假设）

假设每人每月4次访问，静态壳+所选Lab按约0.5MB/次保守预算（不含第三方视频和可选Python下载），不按注册人数等同并发。日志14–30天、无live LLM/Judge、不含人工审核或开发成本；超过免费额度和未知流量风险留余量。

|试用人数|估算访问/静态传输|A静态+DNS/TLS/域名摊销|B未来API+DB+备份/日志增量|发布门槛|
|---|---|---|---|---|
|10|40 /约20MB|$0–15|$25–100|人工内容review、隐私披露、真机/安全头、回滚；小范围有主持可用性研究|
|100|400 /约200MB|$0–25|$30–150|真实网络/流量测试、错误监测、资源fallback、同意/删除流程|
|1000|4000 /约2GB|$5–60|$50–300|实测峰值并发、配额/带宽账单报警、DB恢复和授权审计、容量回滚计划|

A区间包含host/CDN/egress和域名按年摊销，免费域名/套餐未保证；HTTPS是否收费取决实际provider。B区间包括计算/DB存储/备份/logs/egress余量，不含意外公网IPv4、NAT固定费、跨区流量、WAF、短信、付款、商用视频许可、税/中国区域合规服务；任何选型需另列这些可能费用。若引入NAT/独立数据库实例/真实执行集群，以上轻量区间作废重新估。未引用实时provider单价。

## 本轮结论

Safe for local testing；可作为受控外部研究的候选源码，但尚未批准公开部署。public-ready=false：未完成真实host/HTTPS/CSP、移动真机、大陆网络、教育人工审核、公开入口/练习安全策略、用户反馈接收和生产运行成本确认。下一步只能先提交这些独立审批项，不能把本设计当执行授权。
