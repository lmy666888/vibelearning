# 实践与原再评估接线

2026-11-02。评分源完全保留：原LearningJourney::check/record、evidence、reassessment.ts、reassessmentItems.ts、learningFeedback.ts。没有修改原正确答案、限次、会话验证、来源校验或Judge readiness。

## 实践端口

用户按“前往现有课程/继续练习”后，按rule.lesson发本地事件；原课程切guided的prediction阶段，不调用其setup重置实验。助手最小化保留loop状态；原模拟、编辑器与算法步骤继续挂载。返回学习助手继续看到同一个concept。

Math沿用变换、割线h、积分比较的原课程活动；Physics沿用负电荷方向预测/模拟记录；CS沿用保存后继预测及原算法步进。无第二套活动评分，无新Judge或代码执行。学习者仍可在课程活动阶段主动使用已有setup按钮，该按钮原本就会重置参数，不能把用户主动setup造成变化归咎于资源返回。

实践请求后，只有原引擎新记录的当前lesson事件才点亮“继续再评估”；记录交互不等于正确或掌握。为兼容旧助手保留直接“打开现有再评估”，但它不能绕过原start/sourceEvidence验证。仅练习开关/视频/助手回答都不会生成sourceEvidence。

## 再评估与建议

5概念共10道原固定双语题（每概念targeted和transfer）。M4.1要求真实先前错误/诊断来源；正确初学者或无来源的用户会看到明确提示，无法凭空start。这是partial journey，不能宣称所有新用户都可做诊断再评估。

ReassessmentArea可选onSessionChange将当前所选session ID交给协调器，原score/state API不变。反馈调用原learningFeedback(session, events)，只用合法sourceEvidence和真实attempts。单次正确是early positive signal；不同题最新正确且用户finish才显示流程Completed；混合/不足结果NeedsReview。不新增mastery score。

清除原证据、版本错误/存储冲突仍按原引擎拒绝。Completed后的来源失效不保持完成提示。原始evidence事件和课程完成判据不会被再评估或资源点击改写。

推荐下一步沿用原ra_next_{review,transfer,practice,return}文案/规则；不凭视频或聊天猜测学生困难。不自动跳到新concept；下一概念沿用原课程明确导航，跨页面按原workspace持久化处理。
