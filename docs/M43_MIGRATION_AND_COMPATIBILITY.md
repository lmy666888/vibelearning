# Incremental migration / compatibility

2026-11-02。没有重写working Labs；本轮生产改动仅四个既有文件：platform/contracts.ts追加可选primaryInteraction、labs.ts给原3条补元数据、SubjectNavigation读取只读facade、LearningLoop读取领域进度投影。

## 保持不变

原LabId/KnowledgeTopic/Concept/Lesson及所有现有ID、原source records、source scoring、M41限制和反馈、模拟器和Canvas/RAF、CS editor/practice/Judge、旧Tutor/API、i18n资源、route/query/context=v1、存储key/schema、同意/预算、CSP及视频URL/权限。原platform兼容别名仍导出，未要求其他组件批量迁移。无新store或猜测性endpoint。

## 责任边界

旧labs仍是Web registration/renderer权威；新Subject Registry只是该源加knowledge/i18n的不可变data facade，不再维护三份标题/课程表。新module/path是组织投影，不新增教育先修或难度。domain validator不认识五个具体concept，旧学科适配继续拥有自己的内容和评分。资源推荐仍原C0，不被新契约替换。

## 尚未消除的耦合与风险

- 旧platform/contracts仍引用React及封闭的旧概念/lesson类型。新domain不依赖它，Web adapter单向桥接；不是一次彻底平台重写。
- 旧Lab/knowledge/tutor、M41和C0仍是当前受审学科适配。未来新Subject的中央catalog与Web renderer binding要单独迁移，不能只改一个字符串就自动变成课程，也不能声称随意插件可装载。
- 新路径只是原导航/活动顺序；跨学科multi-subject path、规范课程等价、用户个性化路径未实现。
- 原localStorage并非生产身份/可信成绩；跨标签/跨设备/数据库迁移未改变。
- 新JSON schema要在未来客户端生成之前经独立schema工具及跨语言fixture一致性验证；当前实际语义validator为TypeScript实现。

未来增加学科时只向中央注册/适配边界提供受审核内容和renderer，通用图/assessment authority/progress验证不需要加入学科特例。不要为了对齐目录图改写旧引擎。回退应显式移除本阶段薄接线并保全用户dirty文件；禁止git reset/clean。
