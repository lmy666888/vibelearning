# M4.4 Portable Contracts

2026-11-02。复用 `platform/domain/contracts.ts`、原strict validators和 `shared/learning-domain.schema.json`，不引入第二套schema/依赖。没有iOS App或新生产API。

## 可复用与Web边界

|领域|本轮实际基础|仍属特定客户端/权威所有者|
|---|---|---|
|Subject/Concept/Objective/Activity|原schemaVersion1目录与严格归属/先修/interaction校验|Web title i18n投影仍来自subjects；不能据此宣称native内容包已签发|
|Review / ResourceReference|新增语言中立review state和ID-only resource reference；与host当前登记逐字段比较|URL导航、iframe、人工审核记录不由载荷自报授权|
|Progress / AssessmentReference|原progress和assessment DTO、source-linked adapter复用|原M41 store/判分/来源校验仍拥有写入权；客户端不是考试authority|
|SessionSnapshot|新增contentVersion1/capturedAt/可选resourceIds，继承原derived-in-memory Session|不含引擎state、DOM、question、代码、Zustand/localStorage或新writer|
|Learning loop|原转换表原样抽到无依赖stateMachine.ts，coordinator兼容导出|UI Hook、焦点、DOM事件、video navigation、请求取消不进wire；阶段标签本身不认证完成|
|Math/Physics/CS|原deterministic实现和golden reference可用于移植验证|TS不直接变成Swift，Canvas/SVG、Worker和Boris时钟需各自native实现/验证|

## 新增而非重复的内容

- LearningResourceReference：schemaVersion、resource ID、subject/concept、语言、sourceVersion、明确reviewStatus、historical-metadata-record/unverified。无URL/任意tools/grade。
- LearningSessionSnapshot：复用原Session/Progress，增加contentVersion1、capturedAt、最多8个资源ID。输入可省略resourceIds，decoder归一为[]；不改旧持久化格式。30天/未来5分钟的wire边界限制是快照校验，不执行旧store迁移。
- Subject/Concept/Activity/Progress/AssessmentReference已有定义，未重复创建summary schema。现有完整数据即可按显式读取投影summary。
- existing schema只增加 ResourceReference、SessionSnapshot 两个闭合$defs和oneOf分支；复用原Progress $ref，旧defs保留。

## 校验与可信边界

`domain/session.ts` 是无React/DOM/store/network的strict decoder。拒绝额外字段、版本、坏ID、跨学科资源、非法时间、畸形JSON/大文档、载荷自报authority。**语法校验不等于作者认证**：SessionVerification 必须由host用当前原引擎数据独立重建 currentProgress 和合法assessment records；不能把载荷里的claims直接回填到verification。

已完成progress必须等于当前原投影，引用当前存在且验证过的原评估记录；清除/过期来源、伪造结果、失效reference都不能通过。host上下文本身也不构成服务端身份；未来正式成绩必须由服务器重新判定。本轮Web实际使用 learningSession adapter 从原events/session只读产生快照，并用于闭环的data-session-schema接线；无新学习存储或成绩权威。

资源reference必须匹配host登记的ID/scope/review/版本/语言；不能把pending改human_approved。已有3b1b数字开头资源ID被保留，没有为了新校验器改名。无资源或坏optional引用时，Web adapter返回snapshot=null但保留原progress，绝不重置实验/进度。

## 一致性样例与限制

- `shared/fixtures/m44-ios-learning-session.json`：明确synthetic的Math derivatives未开始会话和pending视频reference；不是伪造学习历史。
- `shared/fixtures/m44-derivative-golden.json`：6个独立解析期望，涵盖h正/负/0、cubic transfer、shift/scale、absolute cusp；既有引擎逐项比对。这是未来Swift移植的输入，不是新增课程。
- 原M43 Philosophy/Psychology探针仍离线、不可用；旧assessment authority限制保留。
- 测试包含round trip、键顺序、缺可选字段、未知/缺字段、版本、坏ID、stale refs、source删除、forge progress、资源注入、catalog interaction/ownership和原schema结构/$ref。**独立JSON Schema工具、Swift/Codable运行时一致性未执行**，当前未安装相应依赖/工具；TS语义校验不冒充跨语言认证。

## 未来iOS API边界（设计，未实现/未授权）

|操作|未来职责|权威/安全要求|
|---|---|---|
|catalog/content读取|版本化离线manifest、内容hash、review范围、locale、availability|签名/完整性、兼容版本协商、缓存失效，不把客户端包字段当审批|
|resource retrieval|只返回经治理的引用/允许导航元数据|无动态搜索默认权限；服务端scope与review策略，显式外部导航|
|session create/resume|受认证的subject/activity会话或离线本地hint|身份/租户边界、ownership、有限TTL、删除/恢复，不相信客户端source|
|progress sync|本地练习事件的幂等上传与合并|user/tenant从认证session派生，唯一event/idempotency key、版本、冲突与源删除规则，不盲信Completed|
|assessment submission|对原题版本独立判分/校验|服务器拥有真实成绩；item/version/来源/重试/回放检查，离线结果明确practice-only|
|assistant requests|如未来单独批准，走服务端AI gateway|secret仅服务端、逐请求最小context和consent、预算/取消/幂等/限流；CS source仍排除|

账户/认证/授权/tenant、device identity、重试幂等、离线冲突、版本协商、export/delete、日志隐私和多进程预算一致性均为未来前置条件。现有loopback cookie/CSRF Mock identity不能直接复用为生产iOS账户。没有在本轮创建上述endpoint或同步服务。
