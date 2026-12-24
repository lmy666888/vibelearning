# 文案规范

适用于所有用户能看到的文字，中英文都算。写给第一次来的人看：没学过这门课，也不知道网站是怎么做的。

## 五条规则

1. **说用户在做什么，不说系统在做什么。** 写“先猜猜看”，不写“独立前测”。
2. **一句话只说一件事。** 标题不超过 14 个汉字，说明不超过两行，按钮用动词开头。
3. **数字要能读。** 一般保留 3 位有效数字，带单位，用 `formatValue()` 统一处理。不显示原始数据和很长的小数。
4. **输入框要有名称和单位。** 写“先验概率 P(A)”，不写“a”。范围写在输入框下面，出错时说明怎么改。
5. **说实话。** 不说“已掌握”，不把规则生成的回答说成 AI 回答，讲解没有人工审核就写“尚未人工审核”。

## 换个说法

| 不要写 | 改成 | English |
|---|---|---|
| 前测、独立前测 | 先猜猜看 | Take a guess |
| 迁移练习、迁移再练习 | 换个题再试试 | Try it with a new one |
| 再评估、再测 | 再考考自己 | Check yourself |
| 解释当前状态、询问当前快照 | 刚才发生了什么？ | What just happened? |
| 学习证据、使用证据 | 不显示，只在开发者页面出现 | — |
| 快照、检查点 | 不显示；需要时写“这时的画面” | this moment |
| 确定性、本地确定性教学 | 不显示 | — |
| 形成性 | 不显示；需要时写“不计分” | not graded |
| 不变量（用在导航或标题里） | 说出具体内容，例如“每个数都不大于它下面的数” | say what stays true |
| Pro 专业学习、基础教育 · 预留 | 每个单元的难度：入门、进阶、挑战 | Easy, Medium, Hard |
| 教学模型声明、未经校准 | 放进“关于这些内容” | About this content |
| 资源、跨语言资源 | 视频、阅读；“也看看英文内容” | videos, reading |
| 重置本课程进度 | 重新学这个单元 | Start this unit again |
| 活动、activity | 单元 | unit |
| JSON、payload、fnv1a、Gemini、内部编号 | 不显示 | — |

## 固定用语

| 位置 | 中文 | English |
|---|---|---|
| 步骤名 | 先了解一下、先猜猜看、看它怎么运行、动手试试、为什么会这样、练一练、写代码、做实验、再考考自己、小结 | First look, Take a guess, Watch it run, Try it, Why it works, Practice, Write the code, Experiment, Check yourself, What you learned |
| 答对 / 答错 | 答对了 / 还差一点 | Correct / Not quite |
| 回答的来源 | 来自本课讲解、根据当前页面状态计算、AI 生成 | From this lesson, Worked out from this page, Written by AI |
| 未审核 | 讲解由 AI 编写，尚未人工审核 | Written by AI and not yet checked by a person |

答错时分两句：先说这个选项为什么不对，再说接下来看哪里。不写“错误”，不扣分。

## 目录里的说明

每个科目、主题和单元都有一句大白话，存放在 `shared/catalog-copy.json` 和单元数据的 `oneLiner` 里。科目和主题说明“这里讲什么”，单元说明“学完能做什么”。

- 好：“数据结构：怎样摆放数据，让查找和修改更快”
- 不好：“数据结构 → 结构与不变量 · 4/5”

## 怎样检查

违禁术语清单在 `frontend/scripts/ux/terms.json`。有些词在某些课里就是要学的内容，例如贝叶斯课里的“证据”、数据库课里的“快照”，这些课写在 `allow` 里。

- `node scripts/ux/copy.mjs` 检查源代码里的文字，在 CI 中运行。**新界面必须是 0 处；旧界面的数量只能减少**，基线在 [copy-baseline.json](copy-baseline.json)。
- 审查工具打开每个页面，检查真正显示出来的文字。
