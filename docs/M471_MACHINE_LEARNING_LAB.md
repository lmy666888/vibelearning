# M4.7.1 第四个Lab

## 一等注册与路径
`LabId`、纯`labMetadata`、web lazy loader、SubjectNavigation、既有SubjectRegistry一致注册`ml`，中文/英文导航与URL `?demo=local&lab=ml`。新学习内容使用同一语言中立domain contracts、ActivityLearningLoop和原transition函数、LearningContext、ContextTutor、过程记录、视频catalog与学习回顾；没有复制七阶段或旧再评估状态机。

旧legacy Tutor和五课评分接口仍限定自己的课程，ML不伪装成旧课以取得评分能力。ML未广告source-linked reassessment capability。匿名状态只当前浏览器持久化；M48云端同步不悄悄接入新记录。

## 梯度下降
固定回归三个样本(-1,-1),(0,0),(1,1)，loss=(2/3)(w−1)²+b²。选择初始参数、学习率、目标曲面；Play/Pause/Step/Reset，显示参数、解析梯度、更新方向、迭代、最多257项损失历史、二维色带/轨迹和按需三维曲面。显式播放350ms一步；页面隐藏停止，卸载取消计时器；无自动动画。loss增大标diverging并停止，256步限额，不把这条教学停止规则当成一般非凸优化定理。

更改初始值/学习率/目标会重新计算确定性轨迹；不会把任意粒子动画当作梯度下降。bowl/回归凸、saddle/wave非凸，零梯度不一定最优。

## 神经网络与课程边界
2输入、2 tanh隐藏、1 sigmoid输出，BCE，九参数。前向/反向/更新分步，选神经元或权重，检查输入、激活、偏置、梯度和实际变化。详见NEURAL_NETWORK_MODEL。

初始目录覆盖回归、loss、gradient/rate、network、forward/backward、weights、classification与generalization警示，组织为两个真实活动，并非十门完整课程。训练只选中的一个样本；固定XOR对照有重叠点，不是holdout、不证明泛化。没有真实数据训练服务或任意网络编辑器。

未来LLM路径仅规划：分词→嵌入→attention→Transformer→next-token→training/inference→fine-tune→RAG→evaluation/uncertainty。文本明确训练更新权重，普通推理/用户纠错通常不改部署权重。未实现CNN/RNN/Transformer模拟。

## 已验收
三浏览器、320/375/390/430宽度：梯度单步数值、播放暂停、错误纠正、参与回顾与刷新；神经网络三步更新与selection解释；Math跨Lab返回保存状态；WebGL fallback。最终计数见TEST_RESULTS。无真实ML Gemini输出或已核验ML视频播放声明。
