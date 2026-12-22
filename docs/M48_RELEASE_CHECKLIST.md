# M4.8 — Release checklist

2026-11-04。此清单不授权部署；全部勾选仍需用户明确launch批准。

- [x] 原M44–46/Git/pending变更与14截图审计保存；M47未确认，不假定完成。
- [x] 11固定依赖单独批准，本地安装且未升级其他现有包（certifi另案）。
- [x] 实际PG17、合成RS256身份、RLS/IDOR/撤销、事务/幂等/冲突与负载验证。
- [x] durable shared budget组件、本地noop analytics/原taxonomy与发布资格实现；外部仍disabled。
- [x] 生产build、前后端测试、科学验证；最终E2E精确结果见TEST_RESULTS。
- [x] 运营/China/成本/移动手工协议与模板准备；未创建资源。
- [x] certifi Critical公告经独立批准升级2026.10.19；OSV复核0已知匹配，TLS验证保持开启。
- [ ] 真实IdP选择、signin/out/callback/JWKS rotation、账户UI、双设备sync E2E。
- [ ] 部署runtime bootstrap、生产role/TLS/备份恢复和完整schema drift验证。
- [ ] 真实provider shared admission接线独立评审；模型价格与真实generation另批。
- [ ] 每个公开学科/题目/资源真实人工审核；当前0批准。
- [ ] 真机iOS/Android/tablet、screenreader、低性能与GPU memory验收。
- [ ] nginx实际syntax/ingress HTTPS/CSP/API cachecontrol/浏览器practice隔离smoke。
- [ ] retention任务、分页export、IdP/备份删除操作与隐私notice审批。
- [ ] 运营support主体、地区/年龄eligibility、预算与incident owner。
- [ ] 如目标含大陆：真实网络与合规/数据流向审查。
- [ ] GitHub CI实际绿色（本轮未push，不作已通过声明）。
- [x] 本地源码commit allowlist+secret pattern/index核对；原截图14张保持不变且未提交，文档证据另commit。
- [ ] 用户另行批准staging/public deployment、外部activation、邀请范围。

M4.8 partially completed。未完成的真实账户旅程、生产数据恢复/部署验证、人工内容与真机gate不能通过把配置flag改true或填写文档来代替。
