# M4.5 Analytics Specification

2026-11-03。当前 `ANALYTICS_MODE=disabled`，单例 provider=noop。没有SDK、网络transport、配置开关、cookie或持久统计ID；访问不表示同意。`inspectLocally()`仅DEV显式调用，最多300条内存记录，可stop清空provider；生产调用拒绝。生产不是“已有用户数据看板”。

## 结构与边界

`analytics/events.ts`强类型；privacy.ts闭合字段/枚举、原knowledge ID归属；client.ts验证→去重/限额→冻结副本→隔离异常；session.ts单文档时钟；index.ts生命周期和默认no-op。业务只单向发送元数据，统计没有原state写权限。

所有事件只接受 name/data 精确字段，无额外属性、accessor、symbol或未知名称。拒绝任意URL、raw问题/回复/代码/答案、姓名/邮箱/身份/credentials/storage/history/IP/地理位置。Lab/topic/concept/resource/activity从原目录验证关系；activityId复用原lesson ID。问题仅长度桶≤80/81–500/>500，回复仅supported/unsupported/clarification/failure、延迟<100ms/<1s/≥1s、local_deterministic。不会把DOM文本、参数值或异常消息放入载荷。

|Event|实际触发|允许补充字段 / 语义|
|---|---|---|
|landing_viewed|首页挂载|source枚举；无原URL|
|lab_opened|App进入Lab|labId|
|concept_opened|加载后数学topic；其他Lab打开支持的助手|labId/topicId/conceptId|
|experiment_started|首次明确图像/参数动作，Physics Play，CS Next|同上；不是仅页面打开|
|experiment_interacted|参数变更后的blur/pointerup、图像手势/键盘、Play、Next|action枚举，不记录每次slider move/frame|
|tutor_prompt_submitted|显式本地提问|scope + lengthBucket|
|tutor_response_received|当前未取消的本地请求完成/失败|scope + result/latencyBucket/provider|
|resource_recommended|学习闭环展示候选|scope + 原resourceId；其他旧分析面板未覆盖此计数|
|resource_opened|原VideoArea显式加载/外链|scope + resourceId；不是watch/understanding|
|practice_started|原Guided lesson或loop回现有课程|scope + activityId；表示进入课程，不证明开始答题|
|practice_submitted|原普通练习理解题检查|scope + activityId/result；预测不是此事件，RA逐题尚未接此计数|
|learning_loop_completed|原课程实际完成点击；或原RA finish成功且原feedback repeated_correct|scope + activityId/kind；恢复已有完成不重计，无mastery|
|feedback_submitted|固定选项成功本地保存|destination=local_only；名称不是server ack|
|session_activity_summary|pagehide/卸载|pageOpenSeconds/activeSeconds/completedActivities|

范围不覆盖全部 Physics 参数、所有CS操作和任意内部题型；未来漏斗必须标注受支持主旅程，不能从缺事件推断用户没学。

## 去重、预算与故障

单document client最多300已接受事件；普通事件按安全name+data去重，重复交互同安全载荷5秒一次，提问/回复/作答同安全载荷500ms一次。只在语义动作聚合，不订阅所有点击/移动/时钟。计数与去重仅内存、同文档跨SPA路由保持；reload重新开始；debug重新开始也重置去重。不保存评估/evidence/session标识以供追踪。

同步throw、异步reject均吞掉，不更改课程、原证据、判分或UI结果。不将 track 的返回值用于学习判断。没有自动重试/离线网络队列。

## 保守活跃时间

performance.now单调时钟、30秒idle、最多4小时每文档。初始打开或动画不计活跃；仅明确上述操作调用interact；隐藏结算并暂停，重新可见也必须下一次明确交互才恢复。多个事件在同一时间不会重复累计。摘要单调结算，外链不回传观看时间，隐藏时间不计。

SPA导航保持同一ledger；pagehide终止，BFCache pageshow创建新ledger；refresh不恢复时间，不跨tab合并。pageOpen、active估计与实际完成计数分列。activeSeconds是交互后最多30秒的估计，不能知道凝视、理解、离线思考或外部观看；多tab可重复，非精确学习时长。无idle定时网络或后台计算。

## UTM、漏斗和未来PostHog

只读取一个精确utm_source=douyin/instagram/direct，否则other；缺省direct，重复/超长拒绝归类other。**utm_medium/campaign/content/term/referrer全部忽略**，不保存任意query。Douyin/Instagram仅未来已批准渠道归因，不代表已投放。

未来PostHog映射event name+properties之前，必须另批provider/consent/地区/保留删除/端点和成本。默认SDK可能有多种自动采集，不能仅关click autocapture就认为pageview/replay等关闭；独立核对所有机制，见[官方autocapture说明](https://posthog.com/docs/product-analytics/autocapture)。本轮没有SDK、identify、session replay或网络。匿名会话关联nonce和同意策略尚未实现，不能直接拿当前事件流宣称跨访客漏斗。

|未来指标|分子 / 分母|去重与限制|
|---|---|---|
|Acquisition|各allowlist source landing / 受同意且收到的landing|一个获批临时session首事件；当前无真实外部数据|
|Landing→Lab|同session后续lab_opened / landing sessions|直接深链接单列，不进入landing分母|
|Lab→Interaction|有experiment_interacted / lab_opened的支持活动sessions|同scope首个；自动动画不算|
|Interaction→Practice|后续practice_started / 有明确interaction的sessions|按既有activity归属，课程进入proxy必须标注|
|Practice→Submit|practice_submitted / practice_started|同scope顺序首次；已恢复旧课程另列|
|Submit→Complete|learning_loop_completed / practice_submitted|kind分层普通与source-linked；不等于掌握|
|Engagement|active估计分位数、Lab数、Tutor计数、resource_opened|不把resource_opened当观看；主动外链与推荐分母分列|
|Learning quality|原练习correct/incorrect、合法RA targeted/transfer原结果、自述理解|当前RA逐题指标未接；需原authority数据另审，不用统计重判|
|Sessions per visitor / Retention|目前不可可靠计算|没有persistent visitor ID；本浏览器resume也不是analytics identity；跨设备不能推断|

本地调试按一次开发者显式inspection的事件数组查看顺序。未来服务端去重须独立幂等event ID+session边界和同意，不信任客户端学习完成作正式成绩。

## 合成看板示例（全部虚构，非实测）

100个landing sessions → 70 Lab → 50明确交互 → 30课程进入 → 20提交 → 12普通完成；激活率12/100=12%，提交到完成12/20=60%。另20个direct-deeplink不能混进landing分母。source合成direct60/douyin25/instagram15。active median120s与完成12是不同维度；资源打开8不报告观看率或教学改善。Retention / unique people显示Not measurable。

## 未来反馈API（只有设计）

尚未实现 `POST /api/product-feedback`。拟议v1请求只有understanding/confusing/reuse枚举+经同意的请求幂等键；不含free text、code或question。真正后台须验证大小、速率、认证/匿名滥用策略、TTL/删除和地域，回201+receipt后才能显示server_received。网络错误保持not_sent，本地保存仅local_saved；当前无地址、fetch或虚构receipt。
