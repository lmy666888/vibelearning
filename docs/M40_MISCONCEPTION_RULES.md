# M4.0 确定性误解规则

本地规则，不调用大模型。每个假设展示真实证据 ID、活动来源、题干/选项解释和纠正目标。没有置信度数字，没有能力、人格、心理或永久知识缺陷判断。

|规则|必须使用的现有真实错误|结论与纠正目标|
|---|---|---|
|translation-sign|mathFunctions prediction：将 (x−2)² 的顶点选为 (−2,0)|可能混淆水平位移符号；对照 f(x−b) 与 f(x)+b。现有题不能证明垂直/水平全面混淆，必须保留该限制。|
|finite-secant-exact|mathDerivatives comprehension：h=.01 时选 Exactly 2 for this finite h|可能把有限割线斜率 2.01 当成解析导数 2；减小 h 对比极限与有限值。预测题选 0 不触发此结论。|
|signed-vs-geometric|mathIntegrals comprehension：交换积分上下限仍选 It stays positive|可能混淆定向积分与非负面积；比较交换界限后的符号。预测题选 1 不触发。|
|negative-charge-field|physics prediction：q=−2nC,m=1mg,Ey=200 时选沿场 +.4|可能遗漏 q 符号；a=qE/m=−.4，负电荷力与电场反向。|
|successor-before-reversal|cs prediction：反转 next 前选择保存 prev|可能混淆已反转前缀和原后继；应保存 nextNode。程序测试失败不能单独推出此结论。|

算法先校验证据和保留期，再按 lesson/source 限定，去重按时序分析。单次错误是 possible，也可能是手误/猜测；后续同检查点答对改为 corrected，保留早期错题与纠正证据，不称为当前未掌握。只有正确记录、无证据、活动观察或普通代码错误时显示 insufficient。再次产生证据后旧诊断提示过时，需显式重新分析；开面板不会自动诊断。

资源推荐是补充材料，不保证看完即掌握，也没有视频完成追踪。人类教学质量审核全部 pending。
