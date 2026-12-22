# M4.9 — Unified learning platform acceptance

日期：2026-11-04。本里程碑为本地教学模型与课程整合，不授权公开发布、真实Judge或真实AI。最终测试与提交证据见M49_TEST_RESULTS；本文件不把卡片、Mock或历史数字当作实际完成。

## A. Baseline and preservation

开始分支 `feat/release-hardening-scientific-qa`；开始HEAD `15e4d81d4f7a3a9cc4b9f479b86228ae5969e409`，原实现父提交 `d4228cd58f89ef5a3b6d5256397fe59158625a97`、前序记录 `91ff96c2a83bc259aa1408da472c158898c9061b`。已检查实际历史／工作区。开始时847个非凭据tracked文件建立SHA256基线，14张未跟踪历史PNG另建哈希；截图保留，不入提交。原科学、数学、算法和网络数值引擎、依赖锁文件不变；PhysicsLab修改限UI课程接线。无reset/rebase/amend/forcepush/push/deploy。

## B–G. Actual curriculum

|Lab|实际课程|七阶段所有者|真实模型|
|---|---|---|---|
|Physics|7|共享扩展Journey|原六科学引擎+解析SHM|
|Math|7|原Math三课委托原Journey；其余共享扩展Journey|函数／导数／积分、单位圆、曲面、向量、有限统计|
|CS|19|共享扩展Journey|原算法3+Twin算法5+新有限系统场景11|
|ML|2|共享扩展Journey|原梯度下降与2→2→1网络|
|合计|35|32共享扩展课+3原Math课|24原有互动模型+11新系统场景|

八门未来ML课程有结构化不可用卡片，没有URL或假引擎。统一课程声明投影到原platform领域目录，保留原五主题topic/lesson ID、评估owner和旧URL。课程可由 `/?demo=local&lab=<lab>&course=<id>` 启动；目录显示类别、目标、先修、可用与本地完成状态。

每个新扩展课均有目标→概念→预测→实际探索→练习→解释总结→合法完成。继续要求明确；错误重试、返回探索、自由模式、恢复、选中重置可用。需要正确预测、实际模型变化和正确练习；点击步骤不能冒充完成。数值由原模型／公式求得，AI不评分。完成仅为本地形成性参与，无掌握或正式考试认证。

Physics分别接线7模型，旧非电场实验不会自动启动匀强电场课。Math三门旧课程保留数值练习与原证据。ML保留真实forward/backward/update、梯度和有限差分测试；不模拟商用LLM内部。CS最小堆区别于Twin最大堆排序；参考轨迹区别于学生Python执行。

## H. Digital Twin 2.0

新增本地程序化物理装配，区别主板、插座、CPU封装、散热鳍片／风扇、RAM与插槽、GPU PCB／封装／VRAM／散热、SSD、固件、供电、PCIe、内存通道和I/O。六物理相机预设加原逻辑视图。组件可选、可检查；爆炸视图分离CPU散热器，选择GPU封装／VRAM会隐藏其示意散热罩以检查。通用教学比例，不声称工程精确、专有die布局或厂商背书。WebGL失败保留说明与键盘列表。

## I–J. Systems, timeline and tutor

11场景：computer-hardware、system-call、virtual-memory、process-threads、boot-sequence、cpp-call、cpp-allocation、java-method、java-allocation、garbage-collection、cpu-gpu-transfer。明确缓存命中／存储未命中、缓冲区拒绝、TLB／页表、缺页／写保护、进程隔离／线程栈、UEFI交接、RAII与引用、JVM区域和GC资格。

所有步骤带稳定scenario/step ID、source/destination、operation、memory、registers、software layer、假设、highlight和flow。新系统共用一个播放组件／有界时间线；原算法保留原store和controls，通过只读canonical适配投影同一契约。没有第二轨迹计算authority，没有随机装饰数据流。

ContextTutor读取真实当前教学快照，本地确定性回答可用；HTTP Mock显式预览和一次同意。旧快照答案显示过时状态。真实Gemini未激活、未测试，不声称真实模型已集成。视频沿用原12条目录，语言／审核／发布规则不变；没有合适资源则显示空态。

## K. Persistence

新课程progress v1按ID隔离，64课／24 receipts／256KiB；系统模型逐课保存有限输入与时间线，恢复暂停。原workspace、学习证据、草稿、语言保留。补充过程记录sessions明确32→64以覆盖35活动，其余80events／64KiB限制保持。选中重置不删别课，不删模型参数或Python草稿。未知schema只读保留。新课程证据没有接入M48账户云同步或原五主题可信重评，这不是跨设备学习平台交付。

## L. Performance/security

懒加载、共享有限geometry、按需单帧、显式dispose、页面隐藏暂停。无新依赖、外部资产、API调用、基础设施或部署。所有输入有限，Context ID和输出严格校验；系统教学模型无执行能力。实际性能观测和限制见M49_PERFORMANCE，不保证无长期GPU泄漏。

## M–P. Verification, commits, limits, next

完整命令、实际通过／失败／跳过、隔离运行方式和本地提交见M49_TEST_RESULTS。初期发现并修复VideoArea挂载竞态、课程答案加载竞态、CS平板高度和长快照移动溢出，未放宽科学容差或原断言。

产品状态：完整本地互动课程MVP，仍需人工教学审核和真实设备验收；不是生产OS仿真器、可信在线Judge或启用真实Gemini的SaaS。下一步优先讨论内容审核／中文资源、真实设备和内存性能、经单独审批的AI／账户进度整合；不要自动激活这些服务。

```mermaid
flowchart LR
  URL[Lab / course URL] --> Catalog[Existing domain catalog + typed CourseDefinition]
  Catalog --> Journey[Shared extended seven stages / original Math adapter]
  Journey --> Bridge[Bounded CourseSnapshot bridge]
  Bridge --> Science[Original Physics / Math engines]
  Bridge --> Algorithms[Original CS / Twin engines]
  Bridge --> ML[Original gradient / NN models]
  Bridge --> Systems[Finite OS / runtime scenario engine]
  Systems --> Timeline[Canonical timeline snapshot]
  Algorithms --> Timeline
  Timeline --> Views[Logical view / lazy physical assembly]
  Bridge --> Context[Validated LearningContext]
  Journey --> Local[Course progress + activity records]
  Local --> Analysis[Shared advisory analysis]
  Context --> Tutor[Local deterministic Tutor]
  Context --> Consent[Explicit preview / one-time grant]
  Consent --> Gateway[FastAPI local HTTP Mock]
  Context --> Resources[Existing curated provider + locale / review policy]
  Resources --> Video[Consent-controlled player or honest empty state]
  Gateway -. disabled .-> Gemini[Live Gemini]
```

## Evidence index

|Claim|Primary code / tests|
|---|---|
|Stable typed declarations and35 actual courses|`learning/courses/contracts.ts:4`, `catalog.ts`, `platform/subjects.ts::projectExistingCatalog`|
|Seven-stage gates, captured answers, focus, selected reset|`UnifiedJourney.tsx::UnifiedJourney`, `progress.ts::requirements/createCourseProgress`, `journey.test.tsx`|
|Actual science parameters and independent formulas|`PhysicsSnapshot.tsx::physicsSnapshot`, `physics.test.ts`, `scripts/validate_science.py`|
|Original CS traces, empty-input questions|`CSSnapshot.tsx::AlgorithmCourseSnapshot/twinCourseItems`, `cs.test.ts`, unchanged CS/Twin engines|
|Canonical timeline and scenario invariants|`computerTwin/timeline.ts::canonicalAlgorithmStep`, `systems/engine.ts::simulate`, `systems/engine.test.ts`|
|Physical assembly and cleanup|`physical/assembly.ts::parts/cameras`, `PhysicalAssembly.tsx`, `e2e/m49-physical.spec.ts`, `scripts/profile_m49_assembly.mjs`|
|Closed Context + Mock boundary|`learningContext/context.ts::validateContext/validateAnswer/explainContext`, `backend/app/governance/learning_context.py::LearningContext.references/validate_answer`, `test_m49_context.py`|
|All new courses and shared analysis / locale / resume|`e2e/m49-physics.spec.ts`, `m49-math.spec.ts`, `m49-ml.spec.ts`, `m49-cs.spec.ts`, `m49-systems.spec.ts`, `m49-cross-lab.spec.ts`|

Paths above are frontend/src-relative unless backend/scripts/e2e is named. Detailed original engine/source ownership remains in the gate audit and each curriculum document. Hash audit confirms48 original numerical/model/dependency files unchanged;14 historical screenshots unchanged. Source diffs are reviewed separately from documentation and committed with explicit path allowlists.

## Local delivery commit

Implementation: `5f34271aaff97f32b1dafb2f6f030ace96a0eb84` on `feat/release-hardening-scientific-qa`; exact successful working-tree source verified against committed blobs. Documentation follows in a separate local-only commit. Final results:1224 Vitest passed,1050 Pytest passed /27 skipped,659 browser passed /31 skipped /0 failed,704 scientific metric samples passed. No push, merge or deploy.
