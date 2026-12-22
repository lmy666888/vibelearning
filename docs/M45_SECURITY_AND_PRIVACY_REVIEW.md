# M4.5 Security and Privacy Review

2026-11-03。范围为本轮本地代码、测试、构建产物和静态配置；不声称全Git历史secret audit、生产安全认证或真沙箱验证。

## 已检查边界

- 后端安全副本不含真实.env/.env.*，不继承LLM凭据；原仓库只读Git忽略/追踪元数据。`backend/.env`、`.env.save`仍ignored，未读取值。
- 实读自有loopback `/api/assistant/capabilities` externalEnabled=false、productionIdentityReady=false；`/api/v2/cs/capabilities` executionEnabled=false、status=disabled、readiness.ready=false。
- 禁用Gemini、Mock-only transport、consent/grant、Judge0/result_unverified、hidden cases、CSP/Worker privileges与依赖全保留。原CS练习仅既有受限iframe+Worker，不提升为生产隔离。
- 本轮analytics没有fetch、XHR、sendBeacon、SDK或第三方script；production provider固定noop，DEV显式inspection没有URL/env自动启用入口。内存事件上限300，外部provider未实现。
- 严格payload allowlist在任何provider前执行；scope/ID归属、字段枚举、未知/敏感字段/accessor/symbol拒绝。元数据快照冻结，异步/同步provider错误隔离，学习结果不依赖统计返回值。
- resume仅一个用户选择的精确入口，无身份/跨页历史/时间；反馈只五个闭合字段的最后一条本地记录，无自由文本/联系信息，无后台回执。未知storage不覆盖；已有课程、证据及草稿format保持。
- `VideoArea`只加安全ID事件，不改变原canonical URL、sandbox、allow、referrer、rel或显式加载行为；资源待人工审核标签不提升。
- 对候选文件和dist JS做常见私钥/token/credentialURL模式扫描，不输出匹配值；本轮无命中。M44基线有一个已审查合成恶意URL测试fixture，未作真实secret使用。模式扫描不证明不存在所有形式敏感数据。
- 14原截图SHA不变，未纳入提交。测试/trace/截图/日志输出在/tmp，不提交。

## 运行/数据风险

本地storage可被使用者修改，不是身份或可信考试成绩。保守activeTime不代表理解；普通完成和RA完成分kind，不因刷新/读取完成记录新计completion。SDK未来默认可能采集额外信息，必须另批同意、retention、IP处理、地域、删除和预算后接入；本次访问不代表consent。

既有 `services/telemetry.ts` 的受限同源错误报告保留，是原功能，不是新增第三方统计；第三方官方视频仍在显式用户动作后联网，不能把“analytics disabled”宣传成整站永不联网。旧显式Mock/preview测试面与legacy入口仍存在，公开部署需单独路由/功能门槛评审；没有把开发server或Mock暴露公网。

## Release gate

|状态|结论|依据/剩余条件|
|---|---|---|
|Safe for local testing|是，在原loopback/禁用边界内|现有和新增回归、静态扫描、原权限保持|
|Controlled external usability candidate|源码候选，尚未实际开展或部署|需主持/范围/知情说明、人工内容审核、真机、公开host和CSP审查、反馈接收方式审批|
|Ready for public deployment|否|真实HTTPS/CDN/header、地区可达性、发布入口、隐私/数据政策、监控/回滚和运行成本未验收|

无公开部署、云资源、账号登录、真实模型调用、生产Judge、主机网络改动或依赖安装。只有两次授权的本地提交，不push/merge/rewrite。
