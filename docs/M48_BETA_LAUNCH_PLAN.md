# M4.8 — Controlled Beta operating plan

2026-11-04。设计与发布准备，没有部署、邀请或采集真实用户。

## Eligibility / stages

先20名明确知情、具备反馈能力的邀请参与者；年龄和使用条款由真实运营主体审查，不能默认面向儿童开放。匿名可完整探索本地Lab；保存跨设备需已邀请的真实身份与独立sync consent。public registration关闭；不把analytics consent作为学习前提。

先staging合成身份/备份/安全/真机，后受控20人，观察7天，再决定扩至50/100；不以增加功能为扩容理由。正式Judge始终禁用，Pyodide只是browser practice。AI/search/analytics保持disabled，任何激活都要另行批准price/provider/数据用途及真实验证。当前没有生产operator IdP登录配置，因此还不能开始邀请。

## Measurement / success definitions

activation、meaningful interaction、practice/loop、D1/D7、self-reported usefulness和supported paired assessment按照M48_ANALYTICS的分母与窗口，明确missing/退出/小样本；无目标成绩造数。先观察真实学习摩擦，再由产品方设可行动阈值。没有随机化不得称因果改善。AI cost/active learner必须费用核对，当前未调用不能声称低成本有效AI。

## Operation

指定实际support负责人/渠道和on-call轮值（当前尚未提供，不能捏造邮箱）。支持仅收requestID、构建、复现步骤、固定error code，避免索要token/代码/完整答案。隐私notice披露数据类别、用途、third parties、保存/删除/备份与联系方法；现有页面说明local状态，新账号激活前必须更新实际notice。

建议观察HTTP错误/latency、pool等待/用量、唯一event/ownership检查、AI reservation/actual/kill、provider failure、客户端WebGL与loop完成断点。故障：跨用户可见/可写、预算绕过、secret泄露、评分权威改变立刻停止写入和邀请；5xx>1%持续5分钟或sync p95>2秒持续10分钟作为候选暂停阈值，需实际基线再确认。保留本地只读/匿名学习与导出路径；不自动删除记录。

## Data lifecycle（待运营批准和任务部署）

候选：inactive learning90天、操作聚合日志14天、撤销token到期+短缓冲、idempotency/tombstone至少超过30天允许离线事件窗口、AI预算留足当前/过去计费窗口。加密备份30天、恢复时重放删除tombstone，RPO24h/RTO4h为目标，尚未演练不能承诺。除事务删除与lazy rate/revocation清理外，定时retention jobs未上线；第三方未连接，无“已从供应商删除”的声明。任何保留期和研究同意需真实主体确认。

预算先以$30–120/月基础设施规划，例外单独审批；外部AI当前$0，未来可提$1/day/$20month hard admission和50/80/100%告警，但不能用alert替代强制限额。日巡检、周成本/反馈复盘、版本回退与每批用户前权限审查应由指定operator执行。
