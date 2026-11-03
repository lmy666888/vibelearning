# M4.4 Acceptance

2026-11-02—2026-11-03（America/New_York）。**已完成批准范围内的本地实施、回归与文档。不是公开发布、真实AI、安全Judge或原生iOS验收。** 内容人工批准、跨语言Swift一致性、账号/同步和部署均保持后续边界。

## A. 起点和Git保全

- 分支：`feat/release-hardening-scientific-qa`。
- 初始/最终HEAD：`e6d6f354d413245204d1274a8185e754d80c1ff1`；确认前置ad4ab02与e6d6f35都存在于本地。
- 起始无tracked/staged改动，只有14张historical screenshots；四份architecture文档及相关M41/M42A/B1A/B1B-prep/C0/M43现状/契约/验收已读，区别历史计划、Mock、disabled和离线probe。
- 本轮结束：21个tracked modified、33个本轮added-but-untracked，另保留原14截图；索引为空，未commit/push/merge/rebase/reset/amend/部署。不得称working tree clean。
- 609个安全自有文件（含原截图、排除dotenv）建SHA基线，588个不变、21个预期变化，0删除。所有14截图hash不变。真实.env只检查忽略/追踪元数据，未读取值。

## B. 教育与资源结果

实际3 Lab/5概念/5份双语确定性解释/10道原再评估题/6静态视频。讲解automated_checked 5、人工教学批准0；视频human_review_required 6、human_approved 0。5概念均为部分完整覆盖，不以有标题/URL冒充教育完整。缺人工审查、未知难度/时长、未覆盖的其余Physics/CS映射均在矩阵记录。

修正积分适用域泛化和链表原链/当前链表述；不改题目/评分。typed review、11项可追溯队列、三处UI disclosure、共同推荐资格和确定性rank/scope检查已接线。来源historical metadata与真实教学审核分开，不编造citation/reviewer/date。

## C. 产品与架构交付

- Math导数、负电荷、链表三条长链在三浏览器验证：原模型→本地解释→明确资源动作→状态保留→原练习与两道原RA→下一步→刷新恢复。缺人工资源、后端失败、中文、Back/Forward、未知Lab和草稿隐私也验证。
- 单一labMetadata＋纯labContracts，与Web lazy binding分离，legacy facade保留；纯LESSONS不再拉入Zustand。静态/lazy依赖环扫描从0/1变0/0，import traps/生产冷加载验证不eager加载其他Lab。
- 复用现有schema/IDs/原progress，新增ResourceReference与只读SessionSnapshot和严格解码、actual Web projection、iOS-oriented session/golden fixtures。无新writer/存储authority或API。
- 原loop转换表原样移到独立pure stateMachine；Web DOM/焦点/Worker/iframe/history不进入portable DTO。
- iOS首切片建议secant-derivative（评分16/21，高于electric15、CS12），具体native/offline/lifecycle/content/backend/release方案已写；未创建App或新课程。

## D. 18项验收证据

|标准|本轮判断|依据 / 边界|
|---|---|---|
|1 三Lab可用|通过|全量389浏览器回归及原unit/science|
|2 准确概念库存|通过|运行时派生coverage，5概念/全部原ID|
|3 明确教育review|通过|typed状态/validator/队列/UI；无人类审批伪造|
|4 未审资源不称approved|通过|6 pending/human_required；human-only诚实空列表|
|5 推荐确定/可追溯|通过|scope、concept/topic/language、理由、共享资格、测试|
|6 旅程验证并记缺口|通过|新增15浏览器案例+原课程/RA；视频导航Mock与真播放分开|
|7 合理解耦|通过|pure metadata / Web bindings实际分离|
|8 无重复Registry|通过|单一手写metadata，binding只映射loader|
|9 Portable契约验证|通过当前TS范围|strict round trip/forgery/stale/版本/fixture；Swift一致性后续|
|10 IDs/storage兼容|通过|既有ID、progress body/transition table相同，原guards/tests保留|
|11 iOS计划具体|通过设计范围|三候选rubric、native旅程/架构/后端边界/发布清单；不称已可发布|
|12 新科目future-only|通过|原probe继续planned；bundle无probe标识，未知Lab不启用|
|13 Gemini关闭|通过|实读capabilities及禁用测试；无live请求|
|14 Judge边界|通过|原代码SHA+readiness专项，真实sandbox未验证|
|15 无未授权新网络集成|通过|无新transport/search；仅原批准播放器回归|
|16 回归通过|通过|868 Vitest、389 E2E、903 Pytest+1 metadata、179专项、science|
|17 无依赖/部署变更|通过|package/lock/deploy/CSP保持原SHA，无安装/云操作|
|18 无自动commit/push|通过|HEAD相同、index为空、变更全部未提交|

## E. 交付文档导航

- [教育覆盖](M44_EDUCATIONAL_COVERAGE.md)
- [内容审查/工作流](M44_CONTENT_REVIEW.md)
- [资源治理](M44_RESOURCE_GOVERNANCE.md)
- [学习旅程](M44_LEARNING_JOURNEYS.md)
- [Lab登记解耦](M44_LAB_REGISTRY_DECOUPLING.md)
- [Portable Contracts / 未来API边界](M44_PORTABLE_CONTRACTS.md)
- [iOS切片计划](M44_IOS_VERTICAL_SLICE_PLAN.md)
- [未来学科缺口](M44_FUTURE_SUBJECT_GAPS.md)
- [安全审查](M44_SECURITY_REVIEW.md)
- [本轮精确命令/计数/性能/失败记录](M44_TEST_RESULTS.md)
- [开发日志](development/2026-11-03-m44-consolidation.md)

## F. 精确修改文件

- `docs/architecture/CODEBASE_MAP.md`
- `docs/architecture/LAB_MODULE_GUIDE.md`
- `frontend/src/app/SubjectNavigation.tsx`
- `frontend/src/assistant/Assistant.tsx`
- `frontend/src/assistant/core.ts`
- `frontend/src/i18n/locales/en/intelligence.json`
- `frontend/src/i18n/locales/zh-CN/intelligence.json`
- `frontend/src/intelligence/Panel.tsx`
- `frontend/src/intelligence/knowledge.ts`
- `frontend/src/intelligence/resources.ts`
- `frontend/src/learning/progress.ts`
- `frontend/src/learningLoop/LearningLoop.tsx`
- `frontend/src/learningLoop/coordinator.ts`
- `frontend/src/platform/LabWorkspace.tsx`
- `frontend/src/platform/contracts.ts`
- `frontend/src/platform/domain/contracts.ts`
- `frontend/src/platform/labWorkspace.integration.test.tsx`
- `frontend/src/platform/labs.ts`
- `frontend/src/platform/subjects.ts`
- `frontend/src/platform/tutor.ts`
- `shared/learning-domain.schema.json`

## G. 精确新增文件（未暂存）

- `docs/M44_ACCEPTANCE.md`
- `docs/M44_CONTENT_REVIEW.md`
- `docs/M44_EDUCATIONAL_COVERAGE.md`
- `docs/M44_FUTURE_SUBJECT_GAPS.md`
- `docs/M44_IOS_VERTICAL_SLICE_PLAN.md`
- `docs/M44_LAB_REGISTRY_DECOUPLING.md`
- `docs/M44_LEARNING_JOURNEYS.md`
- `docs/M44_PORTABLE_CONTRACTS.md`
- `docs/M44_RESOURCE_GOVERNANCE.md`
- `docs/M44_SECURITY_REVIEW.md`
- `docs/M44_TEST_RESULTS.md`
- `docs/development/2026-11-03-m44-consolidation.md`
- `frontend/e2e/consolidation.spec.ts`
- `frontend/src/assistant/content.ts`
- `frontend/src/assistant/contentReview.test.ts`
- `frontend/src/intelligence/ContentReviewNotice.tsx`
- `frontend/src/intelligence/contentGovernance.test.ts`
- `frontend/src/intelligence/contentReview.ts`
- `frontend/src/intelligence/coverage.test.ts`
- `frontend/src/intelligence/coverage.ts`
- `frontend/src/learning/contracts.ts`
- `frontend/src/learningLoop/rendering.test.tsx`
- `frontend/src/learningLoop/stateMachine.ts`
- `frontend/src/math/core/portability.test.ts`
- `frontend/src/platform/adapters/learningSession.ts`
- `frontend/src/platform/domain/session.test.ts`
- `frontend/src/platform/domain/session.ts`
- `frontend/src/platform/labContracts.ts`
- `frontend/src/platform/labMetadata.test.ts`
- `frontend/src/platform/labMetadata.ts`
- `frontend/src/platform/webWorkspaces.ts`
- `shared/fixtures/m44-derivative-golden.json`
- `shared/fixtures/m44-ios-learning-session.json`

## H. 有意不改与安全复核

后端/AI gateway/预算/Judge/hidden tests/CS全部、原数学函数与积分/物理引擎、reassessment及原题/feedback、VideoArea、CSP/Worker配置、dependencies/deploy与真实env均未改。唯一既有test改动是workspace mock import边界，未削弱断言。未删截图或无关文件。

最终静态模式检查只读本轮安全文本，输出路径/规则而非值；私钥/token形状无真实命中，唯一认证URL为已知恶意元数据拒绝测试的合成fixture，明确不作凭据使用。不读取真实密钥、不推断历史secret audit已完成。最终diff空白与新增文件链接检查通过。自有18049 Mock和18050 preview服务在验证后关闭；不操作用户原有服务。

## I. 下一步优先级（不自动执行）

|顺序|工作|产品价值|安全风险/复杂度|依赖|
|---|---|---|---|---|
|1|人工审查5讲解、6资源及原题歧义，真实记录approval/不合适则修订|高：可信教学的直接缺口|低运行风险，中内容成本|先于对外承诺或native内容冻结|
|2|用同一corpus做独立schema/Swift decoder一致性评审|高：阻止客户端语义漂移|中复杂度；不可错授completion|内容/ID/版本冻结，另批准所需工具|
|3|审批单概念native离线切片（不含AI/账号）|高：验证实际跨端体验|中到高移植与设备成本|1/2、隐私/工具/项目单独授权|
|4|实测优化跨课程evidence触发的闭环rerender/scene成本|中：性能与维护|低到中，须保留来源过期/authority|已有Profiler测量，先小范围方案/回归|
|5|若确需真实用户，独立设计身份/tenant/幂等sync/服务端成绩|高但非本地MVP必需|高安全/实现复杂度|产品范围/数据政策/基础设施单独审批|
|6|真实AI或安全Judge准入|依产品需求决定|高隐私/预算/隔离风险|仍需独立安全审查、真实sandbox及明确启用批准|

0人工批准、无Swift/真机、无生产身份/同步/live AI/Judge是后续发布限制，不是本轮已做能力。任何新部署、安装、课程或iOS实现都等待下一次审批。

M4.4 implementation and verification completed within approved boundaries. Gemini remains disabled. No iOS application or new subject was launched. Awaiting review and approval for the next milestone.
