# 平台模块契约

## 共享身份与数据

`platform/contracts.ts` 提供LabId、Capability、LabDefinition、SimulationAdapter、AssessmentProvider和区分deterministic/ai-rubric的结果类型。TopicId/ConceptId/ActivityId/Evidence/LearningProgress/AssessmentRecord/AssessmentSession直接引用既有类型，不另建数据库或改变字段。

`platform/learning.ts` 复用知识索引与原decoder，learningActivities由原topic.lessonIds生成。无需移动旧import，未来消费者可渐进使用平台入口。当前仅5个既有guided lesson，不伪造其他练习事件。

## Lab

physics/cs/math，titleKey/descriptionKey为既有i18next键或新增platform描述；availability implemented/disabled；topicIds必须真实匹配subject。capabilities为闭集，guided-learning为当前注册基线；若advertise reassessment必须提供已知assessment provider，simulation adapter仅在对应capability/Math Lab匹配时允许。

`lab(unknown)`拒绝未知/URL/原型键；`labFromSearch`为旧路由兼容：没有或未知lab query仍显示Physics，原URL不修改。保留demo/topic/hash，导航只清旧context字段并设置/移除lab，与原行为一致。未来reserved类型不进入availableLabs或学生菜单。

loadLabWorkspace只调用受审本地定义中的函数，不解析remote URL；模块加载失败或缺default function统一workspace_load_failed，原RuntimeBoundary提供恢复界面。helper不是隔离执行器，不能把不可信JS函数作为插件传入。

## SimulationAdapter<P,S,A,O>

必须：validateParameters、initial、transition、snapshot、observe、warnings、reset；可选step/replay/setParameters/checkPrediction/visualization，capability显式检查方法存在，不强制所有引擎有时间。

`loadSimulationAdapter('math')`返回math-function-inspection-v1，参数完全委托既有Math allowlist；状态{parameters,x}，inspect action x∈[-20,20]，observe返回真实value/derivative或null，snapshot复制状态，reset返回新状态不碰store。仅advertise parameter-adjustment，不假装有time-step/replay。Physics虽有原引擎，这个loader明确adapter_unavailable，不伪装成Math模型。

## AssessmentProvider

local-reassessment-v1，mode=deterministic/transport=local。questions引用原M41题库；evaluate验证version/固定选项并返回解释；start/recordAttempt调用原M41 API（来源、phase、bounds、schema保护仍生效）；feedback调用原learningFeedback，包含下一行动。recordAttempt返回saved或memory-only，不把配额失败当已保存。

通用结果union将deterministic outcome与ai-rubric advisory criteria区分，二者trustedExam=false。未来rubric有独立interface/explicit authorization，当前没有实现、注册、UI或网络调用，更没有IELTS评分。

## ResourceProvider

resourceProvider只允许curated-local-v1。现有CuratedResourceProvider结果按原顺序标准化：providerId、provider:videoId canonicalId、原resource语言/概念、canonical fallback、由旧embedURL计算的eligibility、元数据核验/人类review/date/sourceUrls provenance、reason keys。

Embedding eligible只表示可尝试官方URL，不等于视频实时可播放或教学审核通过。旧catalog的playbackVerification/humanReview原样保留，不把某一次历史播放扩展到全目录。youtube-search/bilibili-discovery/educational-index只是未来类型，无可调用实例、搜索、爬取或授权。未来DiscoveredResourceCandidate与已核验本地视频分开，verification=unverified、embedding=not-approved，不能伪装成curated-local来源，须独立审核/验证后才能使用。

## Tutor

TutorQuestion包含用户问题、语言、lab/topic/concept/activity、最多32条原证据元数据、最多8个既有resource ID以及requestedTools；拒绝额外code字段、未知/跨topic/重复引用。接口支持AbortSignal、1–30000ms deadline、明确错误码及清理timer/listener。

runLocalTutor只允许固定local-contract-tutor-v1和local transport，权限只能显式选inspect-context/list-curated-resources；请求权限不能超grant。execute-code/mutate-simulation/network-search/live-ai被拒绝。readonly tools也没有自动执行器。返回kind=simulated/label=Local contract simulation，EN/ZH正文显式模拟，evidenceIds/resourceIds来自当前校验上下文，不生成掌握或教学事实。

此契约没有接入原学生Tutor。未来网络provider、物理完整snapshot projection、tool dispatcher需要另行安全设计；当前现有ContextV1/V2 API不变。withTutorDeadline仅接受受审本地task，不把AI输出、URL、provider名转为代码或权限。deadline/cancel/provider_failure不回显上游敏感错误。

Deadline是协作式AbortSignal取消，不是CPU/RAM沙箱或强制终止同步JavaScript；当前固定模拟provider立即返回，不执行学生代码。未来长任务必须另行证明其取消/资源边界。
