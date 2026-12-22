# Subject Registry

2026-11-02。生产登记唯一来源仍为platform/labs.ts，不增加一份手写subject表。三个Lab只补充primaryInteraction元数据（可选字段，旧调用兼容）。platform/subjects.ts从labs、knowledgeTopics、原i18n生成不可变catalog并创建domain Subject Registry；Web导航实际消费该facade，renderer仍来自原LabWorkspace。

|Subject ID|概念|Web primary interaction|实际覆盖|
|---|---|---|---|
|math|function-translations / secant-derivative / signed-area|numeric-simulation|3/3 Math主题|
|physics|charge-direction|scientific-experiment|1/6 Physics实验的教学闭环；其余原模拟保留|
|cs|saved-successor|algorithm-visualization|1/3 CS算法的教学闭环；原算法/编辑器保留|

每条Subject包含schemaVersion1、id、en/zh-CN名称描述、支持语言、concept/module/path IDs、interaction IDs、availability、资源/评估模式、Web和iOS状态。标题/描述来自原翻译，不增写教育内容；资源curated-local不代表视频已完成人工教学审核（6条metadata checked、human review0）。

registry提供get(id)/available()，只读、未知ID拒绝。available要求subject和Web均implemented；离线planned夹具available为空，不导入生产。定义本身不导入renderer、SDK、网络地址，不获取执行权限。旧labFromSearch/labHref、路由顺序、query/context=v1、懒加载组件身份、capability checks保持。

新增未来学科：在经过内容/引擎审查后提供完整模块catalog、localized metadata和明确Web binding；领域validator无三学科白名单，无须改其图验证/进度/权限逻辑。当前旧LabId/KnowledgeTopic/Concept封闭联合、C0/M41学科专属适配仍需在未来中央Web迁移边界处理；不能声称今天任意新学科已经可插入旧Tutor/路由。没有为未来课程加入空白公开入口。
