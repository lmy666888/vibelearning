# M6.3 Lesson Player 与交互课

## 结构
- `frontend/src/interactive/engines/`：确定性引擎。`lang.ts`（解析器）、`interp.ts`（支持 let/lambda/调用/对象/class，三种求值策略，逐步轨迹与栈/堆快照）、`gc.ts`（标记–清除、引用计数、分代 minor GC、逃逸分析）、`chains.ts`（时间线依赖链与时序校验）。
- `frontend/src/interactive/primitives/`：纯渲染原语，渲染前按 JSON Schema 子集校验 spec。已实现 EvalTrace、CallStackHeap、Graph（GraphTree）、Timeline；StateMachine、ParamSim、CodeStepper、ConceptMap 等九个在 C1.0 加入，见 [内容工厂](../curriculum/CONTENT_FACTORY.md)。
- `frontend/src/interactive/adapters.ts`：引擎输出 → 原语 spec。组件不自造数据。
- `frontend/src/interactive/player/`：统一 Lesson Player。步骤类型 predict / explore / explain / practice / summary；反馈回答“哪里错 / 为什么 / 下一步试什么”，可无惩罚重试；快捷键 ←/→、空格、R、H。
- `frontend/src/interactive/lessons/`：5 门课。题目答案在模块加载时由引擎计算，并用 `ensureChoice` 断言答案在选项里。

## 接入
- 分类体系新增 `player: "lesson"`；有此字段的条目可以没有 activityId，URL 为 `/interactive/:id`，必须在课程注册表中存在。
- 学习时长：`/interactive/:id`（player 课程）计入，activityId 为课程 id。
- 进度：`localStorage` `vibelearning.lesson-progress.v1`，有界、逐条校验。账号同步在 M6.5。

## 诚实性约束
- 工业革命时间线是简化教学模型，`verified:false`，页面写明尚未经历史学者审核。
- 小结只报告“答对几题、几题一次答对”，不宣称掌握。
- GC 课：根只包括栈帧变量（不含临时值）；`gc()` 是显式检查点。构造函数参数总是立即求值。
