# M4.9 — Machine Learning curriculum

2026-11-04。ML Lab在本轮前已经存在；本轮接入同一个课程目录、七阶段Journey、真实快照/预测/探索/练习、总结、完成和恢复，不声称从零实现原模型。

## 两门真实课程

| 活动 | 已有真实功能 | 新Journey预测 | 新练习 | 探索/恢复 |
|---|---|---|---|---|
| ml-gradient-descent | 原3点线性回归损失(2/3)(w−1)²+b²、解析梯度、η、迭代、路径/损失历史、play/step/pause；另外3种比较目标 | 下一支持步骤的首参数；模型停止时明确保持当前点 | 当前梯度第二分量 | 真正Step改变iteration/参数；原workspace恢复，摘要用真实Context |
| ml-neural-network | 原2→2→1、tanh/sigmoid、9个参数、forward/BCE/backward/SGD、神经元/连接检查 | 当前真实网络输出概率 | ∂L/∂bo=p−target | 实际前向→反向→更新；原weights/phase/updates持久化；可检查节点并本地提问 |

所有更新仍由原network/core模型负责。新Bridge不运行另一份训练器；隐藏课程模型时暂停播放，不继续后台训练。解释使用当前参数/梯度/选中神经元和连接的有界Context。原neural独立有限差分检查保留并在完整Vitest运行；不声称新端到端测试代替数学独立参考。

课程完成要求真预测正确、变化后的模型探索及practice正确，不因展示loss曲线或点击视频就授予掌握/泛化。XOR对照不是独立测试集；单样本更新不保证总体泛化。没有模拟Gemini/GPT内部，也没有远程训练或真实模型费用。

## 明确不可用的后续课程

`plannedMLCourses`提供结构化ID/name/lab/availability=planned/model=null：CNNs、Transformers、Attention、Embeddings、Tokenization、RAG、LLM inference、Model evaluation。目录显示不可用，无可执行链接，也不进入Context或模型加载白名单。旧futureMLPath说明保留，不冒充真实课程。

## Gate E验证

TypeScript通过；三浏览器 **9 passed / 0 failed**：两门课各完整预测→真实训练步骤→核验练习→本地解释→总结→完成→刷新恢复；另验证8个planned卡片不可启动。新神经网络案例实际完成forward/backward/update，检查Updates1和真实权重变化，而非静态课件。

同阶段完整Vitest **1204 passed**。没有Gemini/explain/submit/plan-action外部请求。ML暂无eligible视频，继续使用共享目录与诚实空态；不自动回落其他语言。最终全量数字、Mock验证和限制见统一验收文档。
