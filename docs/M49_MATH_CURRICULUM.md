# M4.9 — Mathematics curriculum

2026-11-04。真实可选课程7门：原函数/变换、导数/切线/极限、积分，加上已有单位圆、曲面、向量矩阵、概率统计。没有把未来高等数学目录变成已实现课程。

| ID | 课程/模型 | Journey/评估所有者 | 预测与练习 | 恢复 |
|---|---|---|---|---|
| math-functions | 原函数族/变换/CartesianGraph | 原Math Journey/progress/evidence | 原预测、观察、NumericPractice与理解检查 | 原workspace及旧进度 |
| math-derivatives | 原有限差商/解析导数/极限视图 | 原owner不变 | 原合法h范围、真实斜率、数值重试、理解检查 | 同上 |
| math-integrals | 原midpoint/其他求积与有向面积 | 原owner不变 | 原数值/理解检查 | 同上 |
| unit-circle | 原cos/sin坐标与SVG投影 | 新版本化formative适配，共用UnifiedJourney | 当前x、当前y的数值预测/练习 | 新有界visual setup；未知值保留 |
| math-surfaces | 原bowl/saddle/wave、3D/等高线/切平面 | 同一UnifiedJourney | 当前∂x、当前∂y | 原surfaces workspace |
| math-vectors | 原点积和2×2线性映射 | 同上 | 点积、变换第一坐标 | 原foundations workspace |
| math-probability | 原有限样本与两次Bernoulli | 同上 | 均值、总体方差 | 原foundations workspace |

新增course显式链接包含topic；原Math三课通过兼容路由直接加载原MathLab和七阶段，不在旁边制造另一套评分。课程目录的已完成指示读取其原progress，而不是伪造新完成记录。旧三课的模型、科学阈值、题目、再评估权限不变。旧Math reset现在只清理选择的lesson与该活动补充过程记录，不删除其他课程。

扩展课程在真实参数变化后才允许记录探索；使用原公式确定性检查有限小数。曲面继续使用原数值边界、解析偏导和本地3D/fallback；向量/统计不执行任意表达式。原函数图键盘/指针/缩放与Stage4/5图像仍由原组件负责。

Gate D实际浏览器：m49-math + m471-journey 三浏览器 **21 passed / 3 skipped / 0 failed**，涵盖四门扩展完整七阶段、参数变化、完成/刷新/模型恢复、原导数兼容入口以及原导数中英全七阶段。3 skipped为需要显式Mock backend的旧测试，本Gate未开启；不当作通过。首次WebKit曲面案例发现模型首次加载清空已输入答案的竞态，已改为按题目/快照key保存draft，并在模型未就绪时禁用输入；复验通过，未放宽数学判定。

同阶段完整Vitest **1204 passed**。最终各科/性能/全量结果另见M49_TEST_RESULTS。视频仍用原目录：Math原4条保持，扩展主题没有核验资料时显示诚实空态；不把AI解释视为数学证明或学习掌握。
