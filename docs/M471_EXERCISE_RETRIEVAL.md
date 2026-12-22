# M4.7.1 练习发现与来源权威

## 已实现
共享 `shared/exercise-policy.json`、前端 `exercises/discovery.ts`/`ExerciseDiscovery.tsx`、后端 `governance/exercises.py` 与 `/api/learning/exercises/discover`、`/check`。

15个原创差商变式来自x²恒等式2a+h：a∈{−2,−1,0,1,2}，h∈{.5,.1,.01}，非零h。前端与后端独立确定性比较。现有平移和积分数值题保留原Math引擎参考。UI先查当前概念、所选难度、近期真实错误与最近12题，降低重复优先级，最多4项；明确展示选择原因、原创/自动核验、人工审核待完成、容差和重试。当前有界catalog没有一般CAS，也没有自由文本权威评分。

## 六类权威
类型契约区分original-automated-checked、original-human-reviewed、retrieved-unreviewed-candidate、retrieved-verified、ai-generated-unverified、ai-generated-verified。**当前只实例化原创自动核验和一个检索来源候选**。不把枚举类型当成这些能力已全部上线。AI变式通路未激活，没有模型题被宣称评分参考。

## 实际公开核验
2026-11-04公开读取：
- [OpenStax — Defining the Derivative](https://openstax.org/books/calculus-volume-1/pages/3-1-defining-the-derivative)：页面存在，主题包括割线、切线、导数定义与练习。
- [OpenStax Preface](https://openstax.org/books/calculus-volume-1/pages/preface)：许可说明为CC-BY-NC-SA 4.0；本轮保守仅显示书名、主题、语言、日期、许可备注与链接，不复制题文或答案。

URL使用HTTPS、固定host/完整已登记路径、不允许userinfo/port/query/fragment；无服务端任意URL抓取、重定向或浏览器自动加载来源。候选按概念/语言过滤，中文默认无此英文条目，需明确跨语言选择。这个来源**answerVerified=false/humanReview=pending**，不可调用check当成已验证题目。Public metadata检查不等于人工教学批准。

## 未激活
`DisabledExerciseSearch`不发网络，externalEnabled=false。没有授权的外部搜索provider，无保护站点抓取、批量版权复制或虚构题目来源。前端离线题库不依赖后端；后端已准备同一元数据发现和独立数值check API，不是远程阅卷认证。

下一次审批需要具体provider、账户/价格/请求上限、允许目的主机、检索条款/显示许可、URL/DNS/redirect安全设计、候选内容净化与人工review流程。不能靠环境变量或模型自报verified启用外部参考。后续一般符号等价验证需单独审核的CAS或受限表达式语义，数值抽样不能充当证明。
