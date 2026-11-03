# M4.3 Platform Architecture / prerequisite audit

2026-11-02。先审计和验证M4.2C.0，再开始M4.3业务修改。基线/tmp/m43-baseline.json包含525个非敏感源/测试/文档/配置文件，未读真实dotenv。

## Gate — PASS within existing reviewed coverage

已检查实际LearningLoop、Assistant、Journey、VideoArea、ReassessmentArea、原knowledge/resources/evidence/reassessment/learningFeedback、platform registry/adapters、routing/i18n、后端AI/assistant安全门及测试。

修改业务代码之前执行：Vitest763通过；三浏览器learning-loop/assistant/reassessment/mock-gateway共69通过、0失败；安全副本Pytest903通过、27跳过、1排除。真实服务capabilities外部AI=false、请求/日/月/并发0、Judge execution=false。不是沿用历史报告。

|M4.2C.0前置项|源码与当前验证|结论|
|---|---|---|
|Math/Physics/CS闭环|LearningLoop + 三Lab快照adapter；6旅程×3浏览器|通过，5概念范围|
|资源推荐|rankResources只用原catalog、概念/topic/语言排序|通过：来源metadata核验6，教学人工审核0；未冒充完整人工审核|
|视频导航|原VideoArea安全外链/iframe显式动作、unknown completion|通过导航/返回，非所有视频可播声明|
|实践接线|原Journey监听同lesson本地事件，不自动setup/评分|通过，后端故障仍可用|
|权威再评估|原M4.1 sourceEvidence/固定题/原store|通过，本地自学权威而非可信考试；无源错误则不可start|
|下一步|原learningFeedback与真实attempts|通过，不由视频/聊天产生mastery|

C0允许使用既有可信来源元数据并诚实显示缺失审核、允许无源证据时不可用；上述限制不冒充完整视频教学审核或全实验覆盖。没有在本轮修补C0并混入M4.3。当前8项前置功能在原有范围真实存在且通过，允许继续。

## Audit findings

可复用：单一labs注册表、knowledge投影、原活动和M41评估、tutor/resource适配、C0协调器、localStorage领域store、全局i18n。学科专属：Math函数/数值算法、Physics Runtime/Canvas、CS trace/editor/practice，继续原实现。

耦合：旧platform/contracts.ts直接引用React、Lesson/KnowledgeTopic封闭联合及M41具体类型；knowledge将5概念封闭编码；Journey依赖DOM/UI；evidence是浏览器本地记录，不是远端身份/成绩。现有Lab注册与knowledge内容分别管理不同责任，不能再造第二份课程。

迁移策略：在platform/domain增加无React/DOM/存储/网络的JSON友好契约、严格验证、交互能力表；生产subject facade从原labs+knowledge+原i18n投影。旧ID、旧storage版本与评分保持。Web导航实际消费subject facade；C0用只读进度投影消费新contract。不把新JSON decoder当认证或评分引擎。语言中立schema供未来客户端评审，不造iOS/API。

```mermaid
flowchart TD
 L[原labs / knowledge / i18n] --> W[Web subject projection]
 W --> D[Portable domain contracts + validation]
 W --> N[现有Web导航]
 E[原Journey / evidence / reassessment] --> P[Read-only progress adapter]
 P --> D
 P --> C[现有LearningLoop UI]
 N --> R[原Lab renderer / engines]
 D -.仅离线fixtures.-> F[Philosophy / Psychology probes]
 D -.未来契约消费者.-> I[iOS 尚未实现]
 C -.无权限.-> G[Gemini / Judge / official mastery]
```

新契约不自动取得provider/执行权限。公共Web只保留三个原学科，未来夹具不导入production。详见其余M43契约/迁移/安全/验收文档；实际完成状态和测试以最终验收为准。
