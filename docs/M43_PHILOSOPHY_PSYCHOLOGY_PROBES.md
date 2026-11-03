# Offline extensibility probes

2026-11-02。shared/fixtures/m43-subject-probes.json只被测试导入，生产subjects/nav不引用。两个夹具public=false、syntheticOnly=true、reviewedCourse=false，subject/Web/iOS/path/activity均planned，无renderer、URL、真实数据或评分执行。

## Philosophy — trolley-problem / ethical-reasoning

表达subject/module/topic/concept/objective、scenario-decision、可选路径和rubric型argument结构反馈。元数据同时保留consequentialist与deontological分析可能性；不判定哪种立场普遍正确，不对道德选择生成correct/incorrect。资源required-unavailable、resourceIds空，humanReviewRequired=true，confidence未校准、限制双语。不是完整课程或经过教师审核的题目。

## Psychology — stroop-effect / cognitive-interference

表达科学实验类型、认知干扰目标、measurement metadata及研究限制。measured=false、participantData=false、unit=none，无反应时、参与者、统计结果或人口推断；不能诊断心理/人格。实验活动planned，不能因现有Physics支持科学实验就声称Stroop已实现。评估仍rubric advisory，所有结果是假定契约载荷，不是真人测量。

## 本次证明与未证明

实际测试：两个catalog通过同一个无学科白名单validator；registry.available为空；rubric通过但authority必须advisory，humanReviewRequired不能false，不能添加correct或mastery。不需要改既有Math/Physics/CS评分逻辑即可表达两类元数据。

证明的是表达/校验可扩展，不是教学适合性、有效伦理评分、实验效应复现、native实现或生产路由可插拔。未来内容/资源/研究伦理和测量设计都需单独审查。IELTS只在长期架构说明中提及，未开始开发。
