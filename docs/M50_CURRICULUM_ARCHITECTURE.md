# 课程层次与兼容性

`shared/pro-curriculum.json`（version=1）是有限声明；`curriculum/catalog.ts` 将既有活动目录投影为 AcademicLesson/Module，不复制活动或生成另一套成绩。

Tier→Lab→AcademicCourse→Module→Lesson→InteractiveActivity→UnifiedJourney→ActivityRecords。每个已实现活动恰好一个placement；稳定URL／activityId保持。lesson ID为 `pro:lesson:<activityId>`，模块ID为 `<academic-course>:core`。这是初始core模块划分，不宣称已实现多个完整学期。

AcademicCourse包含本科／研究生、难度、先修与相关course ID、requiredMath、学习成果、local-lessons-only-no-credit完成规则。planned academic routes仅为折叠文字路线图，不伪装为可运行卡片。

原Math三课继续 original-math-v1；其余继续 local-formative-course-v1。原localStorage envelope和旧再测检查点不重写。新增4Math、8ML使用各自version1有界状态；未知／损坏存档只读，不自动删除。

typed conceptEdges支持先修、相关、数学基础、建议下一步。ConceptLinks合并旧联系和新增联系，链接仍使用原课程URL。跳转不推断掌握，不触发批量课程推进。

扩展约束：先增加有界可验证模型、课程、policy profiles和中英文本，再注册placement；不能仅靠路线图记录标记实现。未来多模块／多活动课例需单独设计当前一活动一lesson映射的迁移。

容量边界：现有course progress envelope最多64活动、每活动24 receipts；supplemental activity process最多80 events／64KiB，truncated标记保留。当前47活动在边界内；未来扩大课程量必须评估版本化容量／留存迁移，不能把目录扩展等同于无限学习历史。旧Math三课继续原证据owner；新教学metadata以已读到的同活动process记录为依据，缺少桥接记录时明确unknown，不猜测历史成绩。
