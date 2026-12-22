# M4.2C.0 共享本地学习闭环

2026-11-02。范围仅5个已存在概念，详见[覆盖矩阵](M42C0_CONCEPT_COVERAGE_MATRIX.md)。这是可操作本地流程，既不是新聊天机器人，也不代表Gemini生成。

## 模块化单体与所有权

```mermaid
flowchart TD
 L[Math / Physics / CS原实验] --> A[现有AssistantAccess懒加载]
 A --> S[buildSnapshot白名单 + 既有classify aliases]
 S --> T[createExplanationProvider本地讲解 + 原引擎快照]
 T --> C[LearningLoop共享协调器]
 C --> R[既有资源目录 + rankResources]
 R --> V[既有VideoArea / 显式安全外链]
 C --> P[本地UI事件 -> 原LearningJourney]
 P --> E[原evidence记录真实作答/观察]
 C --> Q[原ReassessmentArea及reassessment引擎]
 E --> Q
 Q --> F[原learningFeedback -> 可解释下一步]
 C -.无权限.-> J[Judge / Gemini / 官方评分 / 掌握度写入]
```

新增learningLoop/coordinator.ts只管理状态转移、限定概念解析和原目录排序；LearningLoop.tsx展示下一个动作并订阅原evidence/reassessment，不创建新全局store。ports.ts只有本地UI事件名。原课程监听匹配lesson的事件，切guided/预测阶段及聚焦，不重置模拟、不调用setup、不替用户作答。

原Assistant已有Lab adapter和snapshot函数；不复制数学/物理/算法引擎。显式概念选择只提供当前topic唯一已覆盖概念的中英文提问提示，不创建第二知识库。低置信度沿用原unsupported/clarification；用户可使用“使用所选概念”重新提问，不虚构跨主题理解。

## 状态与实际动作

|状态|来源/后续|
|---|---|
|Exploring|尚未输入问题；原实验可操作|
|Asking|用户输入问题/选择受支持概念|
|Explaining|用户明确提交，本地异步查找；可取消|
|ResourcesAvailable|已返回reviewed本地讲解，资源来自现有目录|
|WatchingOrNavigating|用户明确load官方iframe或打开原链接；不表示已看|
|ReadyToPractice|用户明确返回；不推断理解|
|Practicing|用户请求原课程；最小化助手但不卸载其内存流程|
|Reassessing|用户打开原再评估；引擎仍要求源错误证据|
|Completed|已选中的原session明确finish且原feedback为repeated_correct|
|NeedsReview|明确finish但证据不足以给出上述短期完成信号；或来源被清除|
|Unavailable|无topic映射/低置信度/取消失败等明确不可用边界|

前3状态由现有Assistant请求生命周期投影，后续由共享reducer协调。Completed仅本地评估流程完成，不是新成绩或永久掌握度。原session是权威，组件通过可选onSessionChange端口追随用户选择，不能假设latest session就是当前选择。

## 生命周期

Lab/topic切换：现有Access key卸载，取消请求、卸载视频、丢弃临时问题；不把旧概念带到新Lab。显式关闭仍清理临时问题；练习最小化仅hidden，不调用close、不丢流程。语言切换取消旧pending；已有结果用相同捕获参数重新作本地讲解，保留concept/loop stage/原session选择，语言按已有useLocale，不新建语言store。

资源外链新标签，不跳转实验页；返回保持挂载的参数、CS草稿与原算法步骤。跨刷新只沿用原workspace/journey/reassessment持久化，闭环暂态和问题不新增持久化；不承诺恢复播放器或“看完”状态。

## 可用性限制

引导实践需要页面挂载原LearningJourney（Math和local demo中的Physics/CS）。不存在时明确说明，不重定向造成状态丢失。没有先前错误来源时，M4.1不发新的诊断再评估session；这是真实限制，不制造错误或改评分规则。其余实验/算法仍可探索，但无本闭环教学映射。
