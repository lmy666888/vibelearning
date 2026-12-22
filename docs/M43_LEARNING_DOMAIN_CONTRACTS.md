# Portable learning-domain contracts v1

2026-11-02。实现platform/domain/contracts.ts、validation.ts、registry.ts、interactions.ts；语言中立结构参考shared/learning-domain.schema.json（JSON Schema2020-12，URN urn:vibelearning:learning-domain:v1）。纯领域模块无React、DOM、Zustand、Storage、fetch或凭据访问。旧platform/contracts保留兼容别名和Web renderer类型，未伪装已完全解耦。

## 结构

|契约|字段/职责|
|---|---|
|Subject|稳定ID、双语metadata、languages、concept/module/path/interaction引用、功能可用性、资源与评估能力、clients|
|Module|subject所有权、topic IDs、双语名称、availability；当前仅原Lab组织分组|
|Topic|旧topic ID、module、concept/objective refs、原prerequisite topic IDs、双语描述|
|Concept|旧concept ID、subject/topic归属、objective refs、可选concept prerequisite IDs|
|LearningObjective|原objectiveKey作为稳定ID、已有双语目标与concept refs|
|LearningActivity|原Lesson ID、topic/concept/objective、interaction及availability|
|LearningPath|可选有序activity IDs，不等于新增先修要求|
|Assessment / Outcome|确定性本地正确性、rubric建议、AI信息分支；formative-only|
|LearningProgress / Session|schemaVersion、scope、状态、来源、assessment引用、时间、可选next；session为derived-in-memory|
|NextActivityRecommendation|ID引用、原反馈原因、evidence IDs、advisory，无URL或可执行命令|

生产投影：3 Subject、3组织Module、5 Topic、5 Concept、5 Objective、5 Activity、3可选Path。module ID如math:module，path如math:existing-lessons为新命名空间，不重命名旧ID。Math path沿原topic/导航顺序排列；原integrals先修仍仅functions，未新增“必须先学derivatives”。Concept prerequisite全部空，不从题名/主题先修推断概念等价。

## 校验

拒绝8类实体各自重复ID、未知版本、额外字段、缺失en/zh-CN必填文本、空白文本、坏引用/所有权、缺失先修、topic/concept环、重复引用、不受支持interaction、远程renderer和不可用能力冒充implemented。实现记录不得引用planned interaction；未来夹具不得以一个flag变成当前课程。严格长度/数量、有限安全整数和时钟上界约束，无任意表达式或插件代码载入。

schema仅表达结构及部分条件约束；跨实体图、clock相对now、来源组合和归属仍由语义validator处理。没有安装独立JSON Schema验证库，因此本次只执行schema本地$ref/闭合字段检查与实际TypeScript decoder用例，未声称第三方schema一致性认证。未来iOS生成模型前须对同一fixture corpus做跨语言一致性验证。

validateCatalog返回深复制冻结数据；registry不会暴露内部可变Map。validateAssessment/decodeProgress只检验数据形状和语义，**不认证作者或签发成绩**。当前Web只读适配必须先经过原M41验证再投影，无法通过解析JSON获得Judge/评分权限。
