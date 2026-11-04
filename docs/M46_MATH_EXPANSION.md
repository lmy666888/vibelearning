# M4.6 Math Expansion

2026-11-03。新增小模块为单位圆 / sin-cos 投影，而非一次宣称所有候选数学课程完成。

`visualModules/models.ts::unitCircle` 复用原 `math/core/functions.ts::valueAt` 的 sin/cos 与原默认参数，不重写原函数/导数/积分。角度输入限制 ±2π rad，UI 为 0–360°；x=cosθ、y=sinθ，显示投影、符号和 x²+y²。原三个 Math 主题、参数、课程、原题和科学算法不变。

MathLab 的显式扩展按钮才 lazy 加载该模块。活动包括 0/90/180/270° 引导、180° 横坐标符号的本地练习、当前参数的通用 context、本地解释、显式 HTTP Mock、过程 review 和严格语言资源空态。所有练习只为 formative-local，不授予旧课程完成或 reassessment 资格。

正确性测试覆盖 25 个角度恒等式、特殊角、越界；Chromium UI 验证 90° 的 y=1、练习与上下文。实际跨浏览器最终结果见 TEST_RESULTS。资源没有新造条目，口语/教学质量审核未完成。

未实现新课程：vectors/matrix/probability 等。原 limit/derivative/integral 能力继续保留，但不将其历史能力重复算作本轮新增。本模块不是完整三角课程，尚无独立长期进度或 source-linked reassessment 题库。
