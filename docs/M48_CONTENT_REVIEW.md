# M4.8 — Educational publication governance

2026-11-04。没有真实人工review记录；approval总数仍0。

复用 ContentReview（unreviewed / automated_checked / human_review_required / human_approved）与空的真实approval registry。新增publication.ts拒绝伪造approvalId；local-demo可展示明确experimental标签，public-beta必须真实human_approved。不把numeric test、metadata匹配或运行成功变成人工背书。PublicationNotice在三个Lab及首页可见，双语，不改掌握度。

## 当前内容审计

原educationalCoverage/reviewPackage：5 concepts、5组双语解释、10道source-linked reassessment题、6资源；仍为automated/人审待办。对应translation退化k=0、finite-h非精确导数/h=0未定义、signed area与geometric area区别、负电荷a方向/SI换算、链表先保存successor等已记录例子与测试，不据此覆盖整套课程。

扩展7个LearningContext活动：quick-sort/heap-sort/binary-search/bst/hash-table/unit-circle/harmonic-motion。publicationInventory逐项生成pending清单；数字孪生须审核18组件/20路径的physical/logical/pedagogical区分、cache直接映射与write-through简化、非机器遥测、算法复杂度与最坏/平均前提。Math须审核圆坐标/radian与导数/积分域；SHM须审核无阻尼、Hooke模型、质量/单位/能量。

其余5 Physics engine（Lorentz、多区域EM、double slit、Kepler、碰撞）与旧CS tree/heap练习仍由原manifest/模型/测试负责，不能因为没有新Context条目就被认为人工审核完成。全局experimental标签覆盖，公开发布 gate 也要求这些材料的逐项人工审阅。当前新inventory并非全科内容CMS；完整人工清单和版本签名仍阻塞发布。

## 人工交接流程（未执行）

指定有能力的双语学科reviewer；记录content/version/assumptions/worked example/题目答案和误区/适龄/可访问性/video实际观看证据。真实reviewer明确批准、拒绝或提出修改；独立二审关键科学/grade内容。批准记录需可追溯后才由受控代码评审进入registry，不能开放客户端批准接口。内容更改使旧批准待复核。未审核项目保留标签或从Beta导航/推荐排除；不以内部测试AI生成“批准”。
