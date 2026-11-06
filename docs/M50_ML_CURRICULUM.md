# 八个新增ML教学模块

所有活动位于 `machineLearning/advanced/`，有实际控制、计算结果、七阶段、预测／练习、局部进度恢复、中英说明、上下文和阅读匹配。原梯度下降及小神经网络仍保留。

| ID | 计算和可检查内容 | 重要边界 |
|---|---|---|
| ml-tokenization | 字符／词／固定greedy子词、ID表、unknown | 64字符，不是商业BPE或Gemini ID |
| ml-embeddings | 5×2手工表、查询、点积／距离／cosine | 非真实训练向量，零范数明确 |
| ml-attention | 2tokens×2dim Q/K/V、缩放、softmax、mask、输出 | 权重不是完整因果解释 |
| ml-transformers | 位置、单头attention、残差、LN、FFN、二次残差／LN | 固定encoder-style postnorm块；与decoder/cross-attention区分 |
| ml-inference | 固定4logits、温度、seed、至多4步、窗口／EOS | 不训练权重，非商业LLM |
| ml-rag | 3真实来源本地摘要、lexical排名、Top1/2、证据／上下文／引用／拒答 | 外部生成禁用，只输出有来源摘录；人工审核待完成 |
| ml-cnn | 3×3输入、2×2kernel、stride1/2、pad0/1、通道、翻核、featuremap、globalmax | 1或2个相同通道、1输出，无bias，CNN互相关与数学卷积区分 |
| ml-evaluation | 合成8行3split、阈值、混淆矩阵、P/R/F1、Brier、ECE、重复ID泄漏／标签漂移 | 不实际训练；泛化／过拟合只是有限示例，无真实基准质量 |

独立TS参考覆盖softmax有限差分、attention闭式、Transformer标量复算、CNN patch、token固定例、距离、Brier。Python再实现可重建的数值模型；token原文和RAG查询不外发，后端明确标记不能复算，不信任客户端派生输出。

教学建议链：token→embedding→attention→transformer→inference→RAG；CNN和evaluation独立分支。不是先修掌握强制判断。浏览器专项27项曾通过，最终回归见测试报告，不能把中间次数相加当最终总数。
