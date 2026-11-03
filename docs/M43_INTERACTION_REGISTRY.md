# Interaction registry

2026-11-02。领域interaction定义与renderer执行分开，元数据不能装载网络插件。

|ID|生产状态|实现来源|
|---|---|---|
|numeric-simulation|implemented|原Math functions/calculus/积分可视化|
|algorithm-visualization|implemented|原CS trace/步进/指针渲染|
|scientific-experiment|implemented|原Physics runtime/Canvas六实验|
|guided-practice|implemented|原LearningJourney（5概念范围）|
|reassessment|implemented|原M4.1固定题与来源证据验证|
|argument-mapping|planned|无renderer|
|scenario-decision|planned|无renderer|
|guided-reflection|planned|无renderer|

契约还允许supported-unavailable与experimental，测试验证这两种状态只能使用none renderer并不得作为implemented学科可执行能力。没有为了凑状态新增假实验。

LabDefinition.primaryInteraction只补充既有学科类型。Subject.interactionIds声明能力，原Web binding仍是代码审查过的本地import；领域“existing-web”是类型标识，不是自动实例化机制。数学、物理、算法引擎未迁移/复制，clock/RAF/Canvas/状态修改仍由原Lab拥有。

Philosophy fixture使用planned scenario-decision；Psychology fixture的scientific-experiment也在该离线catalog内planned，不能因Physics已有实现而认为心理测量引擎已具备。未来native renderer需单独设计和验证，不复用iframe权限作为授权。
