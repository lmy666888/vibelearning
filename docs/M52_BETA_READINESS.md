# M5.2 — Future HTTPS Invite-Only Beta (Planning Only)

本文件不批准任何hosting、billing、资源购买或公网部署。当前未部署，不能称为Production Ready。先完成真实Google＋专用持久本地PostgreSQL验收，再评审本清单。

## G. Readiness checklist

| Area | Current evidence / gap | Required before beta |
|---|---|---|
|Hosting|仅源码、loopback和临时测试服务|选一个受控HTTPS frontend/BFF origin；单后端进程起步，保留同源`/api`代理；不引入新消息总线|
|Domain / TLS|HTTP loopback可测；公网未测|Owner拥有的域名、有效证书、HTTPS redirect、防缓存认证响应；真实浏览器验证Secure/__Host创建和删除|
|Google client|受信Discovery+Mock验证|独立beta Web client或明确审核过的client配置；精确公开callback；Owner审核Audience/Testing/发布状态|
|OAuth audience|basic identity scopes存在Testing例外|不能用Google test-user列表代替应用邀请；Workspace管理员仍可能阻断；实际受邀/未受邀测试必须执行|
|PostgreSQL|Repository/RLS/临时迁移/限权方案已测|独立持久DB；网络私有化与TLS；runtime无super/BYPASSRLS/DDL；不能连接学术库|
|Migrations|显式runner003；无自动降级|备份、checksum/版本审批、维护窗口、migration role与runtime分离；停止流量后执行；应用回滚与schema恢复分开|
|Backups / recovery|没有生产备份或恢复receipt|明确RPO/RTO和加密保留；数据库与稳定tenant/session key均需恢复方案；隔离环境演练restore，不把“有备份”当可恢复|
|Connection pool|每进程上限8，bounded queue/timeout|按workers×pool核算DB连接；预留migration/运维连接；先单worker，测后再扩展|
|Secrets|本地0600配置方案；公网未配置|受控secret store、最小访问、rotation、丢失处理；禁止前端bundle/env公开secret；日志不记录值|
|Invitation admin|本地CLI、原子接受/撤销、active-session阻断已测|Owner维护流程；权限分离；明确过期/重新邀请策略；真实邀请和撤销都需授权|
|Rate limiting|PG owner计数、body/event/session限制|登录起始endpoint抗滥用仍待增强；不要为通过验收放宽限流；429/503有清晰UX|
|CSRF / CORS|exact Origin+session-bound proof；无wildcard|统一公开origin；只信任实际proxy；不允许任意forwarded headers或`*`credentials配置|
|Session|8h opaque revocable DB session；HTTPS属性单元测试|真实HTTPS跨站callback、logout、过期、轮换与撤销验证；共享设备cache治理|
|Learning state|四活动v2、revision/generation、幂等投影|真实持久库与两设备restore；release revision发布纪律；不能把其余43local-only活动宣传为已同步|
|Privacy|最小化字段；邮箱hash不是匿名化|可理解的privacy notice、保留期/同意、设备cache说明、安全metadata保留、导出/删除/备份删除传播政策|
|Export / deletion|临时库与Mock浏览器已测|独立测试账号和授权；不要删除真实Owner数据进行演示；保留generation/tombstone边界|
|Logging / monitoring|结构化日志排除headers/query/body|反向代理也禁止记录callback query/Authorization/cookies；告警仅安全错误码/计数；外部error tracking另审批|
|Load / reliability|本地bounded实现；无生产load/soak|DB故障、重启、证书、网络、池耗尽、磁盘空间和长期断网恢复演练；服务指标与runbook|
|AI / Judge / analytics|本阶段不激活|保持独立kill switches与授权；Beta身份激活不自动授权真实AI、外部搜索、Analytics或官方Judge|
|Public access|当前没有公网URL|Owner单独批准；邀请门槛保留，匿名页面可探索但不得获得认证数据；不以开放DB端口替代BFF|
|Rollback|可关闭M52，保留匿名学习和数据|停止账号写流量/禁用功能优先；不drop表，不强推，不自动down；恢复另行审批|

Google公开限制依据：[OAuth app state overview](https://developers.google.com/identity/protocols/oauth2/production-readiness/overview)。这里没有检查Owner实际Google项目、组织策略或billing状态。

## Cost and free-tier planning

本阶段没有购买/开通任何云资源，因此**没有因本次激活工作新增云服务收费项**；这不表示现有学术Azure或其他既有订阅免费，也不包含本机电力、磁盘与折旧。

未来邀请制小规模beta可先以**每月USD25–75作为待审批规划预算**，不是供应商报价或账单上限。假设：一份小型后端compute、一份小型持久PostgreSQL、少量磁盘/备份/日志与低流量，无GPU/付费AI/运行Judge；地域、HA、备份保留、出口和供应商均尚未确定，实际可能超过此范围。选供应商后必须按官方价格和账户资格重新测算，再审批。

逐项核算：frontend hosting/CDN、BFF运行时、DB计算与连接数、数据/索引/WAL增长、备份与恢复、storage IOPS、network egress、IPv4/负载均衡/NAT、日志/监控、域名、secret store、税与support。避免为了小beta预设收费NAT或复杂多VPC，但不能为省钱开放数据库或关闭RLS。

免费层只作为评估项：额度可能需要账户验证，可能有休眠/暂停/自动删除、容量/连接数/带宽/备份/保留期限制；不能把free-tier介绍当成该账户已享有额度、可恢复性或SLA。先验证export/restore、低流量成本和停止服务后的数据保留，再决定能否用于真实同学数据。

## Approval gates

1. 真实本地Google/持久PG验收完成并Owner复核。
2. 选定host/域名/DB/地区与明确预算，检查官方价格和账户资格。
3. 隐私、邀请、日志、备份恢复与迁移计划获批。
4. 创建资源/购买服务/配置生产secret/真实beta邀请/公网部署分别批准。
5. 公网验收后才可标记deployed；本文件没有执行任何这些步骤。
