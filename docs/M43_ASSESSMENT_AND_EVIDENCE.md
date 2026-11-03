# Assessment / evidence authority

2026-11-02。新契约不修改M4.1题目、正确选项、限制、来源链接、store、反馈规则或trusted考试边界。

|分支|来源/审阅与置信限制|权限|
|---|---|---|
|deterministic|原local-reassessment-v1，session/attempt/item/version+原source evidence IDs；原题authored_formula_checked|仅local-practice正确/错误；trustedExam=false，masteryAuthority=false|
|rubric|criteria双语反馈、rubric provenance、reviewStatus、humanReviewRequired=true、confidence=not-calibrated、limitations|advisory；即使reviewed也不是确定性正确性或掌握度|
|ai-formative|local-reviewed-tutor/mock/disabled-ai-gateway来源标识、limitations和not-calibrated|informational；无correct/outcome/官方分数|

EvidenceProvenance区分local-engine/local-ui/user-report/rubric/ai-formative。UI/用户报告trust=unverified；rubric=advisory；AI=informational；原引擎=local-practice-only。原始LearningEvidence及storage版本完全不变。模型/Mock、视频事件不能变成local-engine记录，也不能通过额外字段写官方成绩。

实际Web适配projectExistingAssessment先调用原validateSession（含原题答案一致性）、sourceEvidence，再作只读序列化；伪造attempt outcome、被清除来源或空attempt均返回null。新schema声明本身不是签名/身份认证；恶意同源代码/本地存储能被用户篡改，当前产品并非可信考试。未来真正可信成绩应由后端重新核验身份、题目、提交和来源，不接受客户端authority字面量。

projectLearningProgress只消费原metadata，不记录问题/草稿、原始答案、stdout、心理数据。未结束的练习不冒充reassessment-completed；结束复习可以答错，completed只表示活动结束；C0仍沿原feedback显示NeedsReview/Completed，绝不被新进度覆盖。

LearningOutcome usage=formative-only；任何verified-mastery当前v1 decoder都拒绝，没有可用签发者。没有新的AI评分、伦理立场正误、心理诊断或IELTS评分实现。
