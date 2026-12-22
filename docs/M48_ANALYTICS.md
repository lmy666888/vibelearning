# M4.8 — Consent and measurement

2026-11-04。没有外部analytics SDK或传输；前置consent实现沿用原未提交文件，未另建事件系统。

## 实现

analytics/events.ts/privacy.ts 原14类typed closed schema不变；拒绝额外字段，topic/concept/activity/resource必须已注册。betaConsent 为唯一同意owner；默认unset，deny/withdraw清除tab内session/prepared数据，重新同意旋转ID。production provider仍noop；本轮新增 posthog.ts 是disabled离线envelope准备，不含api_key/endpoint/fetch/env开关。capture不发送，preview也必须同意；不因点击“同意”启用收集。

measurement.ts 离线使用同一taxonomy，单session≤300、总≤10000条、offset≤4h；按时序计算 landing→lab→meaningful interaction→practice start→submit→loop complete，每session每stage一次。分母为进入同一已同意观察session的landing数，空分母null，不发明人数。原UTM只接受单个有限source，去除raw query/referrer/campaign。active clock保守扣除hidden/idle；不是学习成效。

## 指标定义（尚未采集真实用户）

|指标|分母/窗口/限制|
|---|---|
|activation|有first meaningful interaction的合格consented landing session /同批landing，单session≤4h|
|practice completion|submit或合法loop completion /该activity practice_started，单session；两者分开报告|
|return D1/D7|有完整1/7天随访窗口的consented learner cohort；第1/7天有有效学习事件人数/eligible cohort，不以page-open算回访|
|tutor/video usage|explicit action session /活动session，click不算掌握|
|feedback usefulness|收到的合法反馈数与受邀反馈人数分别报告；自选偏差不得忽略|
|AI cost/active learner|供应商核对后实际/估计费用分列 /有meaningful learning的authenticated learner；当前外呼0，不给有效使用结论|

当前只有tab session，无跨设备持久分析身份，所以D1/D7与acquisition attribution在真实用户中未实现。未来ID/保留期与分析activation需独立知情同意；learning-sync consent也不能默认为analytics consent。外部撤回删除未连接，不承诺第三方已完成删除。

## 小型教学研究（设计）

20–100邀请者独立研究同意；existing supported concept和assessment版本，基线→互动活动→即时等价题→可选7天随访。保留源证据关系，记录缺失/退出/重复测量/题目难度。pairedChange仅描述已匹配二元前后结果，不做AI自由文本评分、不推断mastery或因果；非随机pilot不得声称教学效果提升。报告样本/分母/置信不确定性、语言与初始知识差异，再决定是否正式随机研究。

[PostHog数据控制官方文档](https://posthog.com/docs/privacy/data-collection)说明可管理采集与退出；本实现更严格地没有网络adapter，不把cookieless请求当作无需同意。
