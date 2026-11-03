# Learning progress / versioning

2026-11-02。新的LearningProgress是只读、可序列化的领域view model，不是新store，不写localStorage或新数据库。

字段：schemaVersion1、subjectId、conceptId、activityId、state、provenance、assessmentReference、lastInteractionAt（UTC epoch毫秒或null）、nextActivityId（同subject已实现activity或null）。旧Math/Physics/CS workspace、evidence v1、reassessment v1和journey progress v2继续拥有原数据，版本号与新wire命名空间无关。

|状态|含义/来源|是否推断正确或掌握|
|---|---|---|
|not-started|无当前可用原引擎metadata，timestamp/provenance/ref均null|否，不等于用户从未看过|
|activity-opened|local-ui unverified|否|
|resource-opened|local-ui unverified|否，也不表示watched|
|user-reported-completion|user-report unverified|否|
|practice-attempted|原lesson有效metadata引用|可仅表示参与/观察，不断言正确|
|reassessment-completed|原session结束、合法attempt与sourceEvidence|只表示复习结束，可为incorrect|
|verified-mastery|保留概念，当前v1 schema/decoder不接受|无签发机制，不能启用|

实际Web消费：LearningLoop增加data-domain-subject/data-progress-state只读接线；projectLearningProgress由现有events和当前session计算，没有第二份学习状态。当前投影输出not-started/practice-attempted/reassessment-completed，其余开启动作状态仅已有契约/离线序列化测试，不伪称已新增持久化遥测。C0视频完成仍unknown；两种Completed概念不能混为掌握。

decode/serialize验证版本、额外字段、所属concept/activity、来源组合、时间、安全整数、next activity归属和assessment ref。未知版本纯函数拒绝，不写回或删除原字符串。没有自动升级/账户ID/跨设备同步/analytics。过期来源沿用原RETENTION_MS，清除后不能投影有效完成。

未来持久化需单独命名space、显式迁移、旧版本read-only/保全、并发/冲突与删除策略。未来同步需要认证、服务端幂等/事件来源核验、离线合并及时间冲突设计；本次不建这些机制。新客户端必须识别schemaVersion，未知状态不当成功、不静默降级为mastery。
