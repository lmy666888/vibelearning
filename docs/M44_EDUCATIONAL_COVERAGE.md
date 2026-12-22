# M4.4 Educational Coverage

2026-11-02。以 `intelligence/coverage.ts::educationalCoverage` 的实际投影、原知识/课程/题目/解释/资源代码及本轮测试为依据，不按历史报告估算。测试命令：`npm test -- src/intelligence/coverage.test.ts --silent=false`，日志输出 `M44_CONTENT_INVENTORY`。

## 当前范围

3 个 Web Lab；5 个受支持概念；5 份双语确定性讲解（自动示例核验5，人工教学批准0）；10 个原固定再评估题（每概念 targeted/transfer 各1）；6 个静态视频（英文5，中文1，人工教学批准0）。推荐缺口不是“没有 URL”，而是没有人工认可的教学适合性。

|Concept ID|Subject/Lab|Topic|English title|中文标题|讲解核验|原实践 Lesson|原题数|资源ID|完整度|
|---|---|---|---|---|---|---|---:|---|---|
|`function-translations`|math|`math-functions`|Functions & Graphs|函数与图像|automated_checked|mathFunctions|2|ka-shifts, cn-transformations|部分支持；缺人工教学批准|
|`secant-derivative`|math|`math-derivatives`|Limits & Derivatives|极限与导数|automated_checked|mathDerivatives|2|3b1b-derivative|部分支持；缺人工教学批准|
|`signed-area`|math|`math-integrals`|Integrals & Area|积分与面积|automated_checked|mathIntegrals|2|3b1b-integration|部分支持；缺人工教学批准|
|`charge-direction`|physics|`uniform-electric-field`|Negative charge in an electric field|电场中的负电荷|automated_checked|physics|2|ka-electric-field|部分支持；缺人工教学批准|
|`saved-successor`|cs|`reverse-linked-list`|Reverse linked list|反转链表|automated_checked|cs|2|neetcode-reverse|部分支持；缺人工教学批准|

Fully supported：0（按包含人工教学认可的完整条件）；Partially supported：5；Missing deterministic explanation：0；Missing human-reviewed explanation：5；Missing human-approved resources：5个概念/6条视频；Missing practice：0（原课程实践）；Missing reassessment catalog：0，但全部受真实错误来源门槛限制。上述计数不能代表所有实验/算法均有教学闭环。

## function-translations

- Lab / Subject：`math`；Topic：`math-functions`。
- 标题：Functions & Graphs / 函数与图像（沿用原目录，不重命名）。
- 原学习目标：Explain how b moves the vertex of f(x)=(x−b)² and distinguish horizontal shift from vertical shift. / 解释 b 如何移动 f(x)=(x−b)² 的顶点，区分水平与竖直平移。。
- 本地讲解：`translation-reviewed-v1`，双语；`automated_checked`，人工教学审核仍需完成。
- 支持的别名规则（英/中，有限匹配）：`\b(function transformations?|horizontal shift|vertical shift|shifting functions?|translations?)\b` / `函数.*(变换|平移)|水平平移|竖直平移|图像.*平移`。
- 交互模型：`function-transform-v1`；实践：原 Guided Lesson `mathFunctions`，不新增题目或评分器。
- 再评估：`translation-vertex-v1`（targeted，v1）；`translation-describe-v1`（transfer，v1）。必须先有原规则对应的真实错误证据；新学习者无错误时不能凭提问启动诊断再评估。
- 视频：`ka-shifts`（en；human_review_required；难度未知；时长未验证）；`cn-transformations`（zh-CN；human_review_required；难度未知；时长未验证）。
- 限制：有限概念讲解，不解析任意数学/物理题或任意学生代码；本地事件不是考试成绩或掌握认证。

## secant-derivative

- Lab / Subject：`math`；Topic：`math-derivatives`。
- 标题：Limits & Derivatives / 极限与导数（沿用原目录，不重命名）。
- 原学习目标：Compare finite difference quotients with the analytical derivative of x² at a=1. / 比较 x² 在 a=1 处的有限差商与解析导数。。
- 本地讲解：`secant-reviewed-v1`，双语；`automated_checked`，人工教学审核仍需完成。
- 支持的别名规则（英/中，有限匹配）：`\b(secant|derivative|finite difference|difference quotient)\b` / `割线|导数|差商|有限.*斜率`。
- 交互模型：`differential-v1`；实践：原 Guided Lesson `mathDerivatives`，不新增题目或评分器。
- 再评估：`secant-square-v1`（targeted，v1）；`secant-cube-v1`（transfer，v1）。必须先有原规则对应的真实错误证据；新学习者无错误时不能凭提问启动诊断再评估。
- 视频：`3b1b-derivative`（en；human_review_required；难度未知；时长未验证）。
- 限制：有限概念讲解，不解析任意数学/物理题或任意学生代码；本地事件不是考试成绩或掌握认证。

## signed-area

- Lab / Subject：`math`；Topic：`math-integrals`。
- 标题：Integrals & Area / 积分与面积（沿用原目录，不重命名）。
- 原学习目标：Approximate ∫₀¹x² dx using midpoint rectangles and compare against the analytical reference 1/3. / 使用中点矩形近似 ∫₀¹x² dx，与解析参考值 1/3 对比。。
- 本地讲解：`area-reviewed-v1`，双语；`automated_checked`，人工教学审核仍需完成。
- 支持的别名规则（英/中，有限匹配）：`\b(integral|integration|signed area|geometric area)\b` / `积分|有向面积|几何面积`。
- 交互模型：`quadrature-v1`；实践：原 Guided Lesson `mathIntegrals`，不新增题目或评分器。
- 再评估：`area-negative-v1`（targeted，v1）；`area-cancellation-v1`（transfer，v1）。必须先有原规则对应的真实错误证据；新学习者无错误时不能凭提问启动诊断再评估。
- 视频：`3b1b-integration`（en；human_review_required；难度未知；时长未验证）。
- 限制：有限概念讲解，不解析任意数学/物理题或任意学生代码；本地事件不是考试成绩或掌握认证。

## charge-direction

- Lab / Subject：`physics`；Topic：`uniform-electric-field`。
- 标题：Negative charge in an electric field / 电场中的负电荷（沿用原目录，不重命名）。
- 原学习目标：Predict and observe acceleration direction for a negative charge, then compare two field strengths using the existing verified electric-field model. / 预测并观察负电荷加速度方向，用现有已验证电场模型比较两种电场强度。。
- 本地讲解：`charge-reviewed-v1`，双语；`automated_checked`，人工教学审核仍需完成。
- 支持的别名规则（英/中，有限匹配）：`\b(electric field|negative charge|positive charge|electric force)\b` / `电场|负电荷|正电荷|电场力`。
- 交互模型：`uniform-electric-field`；实践：原 Guided Lesson `physics`，不新增题目或评分器。
- 再评估：`charge-magnitude-v1`（targeted，v1）；`charge-reversed-field-v1`（transfer，v1）。必须先有原规则对应的真实错误证据；新学习者无错误时不能凭提问启动诊断再评估。
- 视频：`ka-electric-field`（en；human_review_required；难度未知；时长未验证）。
- 限制：有限概念讲解，不解析任意数学/物理题或任意学生代码；本地事件不是考试成绩或掌握认证。

## saved-successor

- Lab / Subject：`cs`；Topic：`reverse-linked-list`。
- 标题：Reverse linked list / 反转链表（沿用原目录，不重命名）。
- 原学习目标：Track how links reverse while preserving every node. Then write solve(values) and compare its output on a public sample in browser practice. / 跟踪链接反转，并保留每个节点；随后编写 solve(values)，在浏览器中运行并比较公开样例输出。。
- 本地讲解：`successor-reviewed-v1`，双语；`automated_checked`，人工教学审核仍需完成。
- 支持的别名规则（英/中，有限匹配）：`\b(linked[- ]list|next pointer|nextnode|savednext|successor|reversing a link)\b` / `链表|next\s*指针|保存.*(后继|指针)|后继节点`。
- 交互模型：`reference-linked-list-trace`；实践：原 Guided Lesson `cs`，不新增题目或评分器。
- 再评估：`pointer-middle-v1`（targeted，v1）；`pointer-advance-v1`（transfer，v1）。必须先有原规则对应的真实错误证据；新学习者无错误时不能凭提问启动诊断再评估。
- 视频：`neetcode-reverse`（en；human_review_required；难度未知；时长未验证）。
- 限制：有限概念讲解，不解析任意数学/物理题或任意学生代码；本地事件不是考试成绩或掌握认证。

## 未覆盖与验收范围

- Physics 其余5个实验、CS 树/堆2类参考算法仍能交互，但没有通用助教概念和完整学习闭环映射，不冒充新支持。
- Math 的12函数族是参数模型，不等于12个完整课程；现有主题仍为3个。
- 任意自然语言、树/堆代码解释、通用苏格拉底对话、实时生成、账号/云同步、正式考试、人工认可掌握、iOS均未实现。
- 本轮深度完整链路实测选择 Math derivatives、negative electric charge、saved successor；原 Math functions/integrals 学习流程和专项资源/再评估测试亦保留，不能把分项覆盖写成所有概念均被新长旅程逐个验证。

讲解准确性、模糊声明和资源证据边界见 [内容审查](M44_CONTENT_REVIEW.md)、[资源治理](M44_RESOURCE_GOVERNANCE.md)。
