# M4.7.1 小型网络数学模型

## 固定结构
x=(x0,x1)，z0=w00x0+w01x1+b0，z1=w10x0+w11x1+b1；hᵢ=tanh(zᵢ)。logit=v0h0+v1h1+bo，p=sigmoid(logit)，target∈{0,1}。

Loss二元交叉熵用稳定式 `max(logit,0) − target·logit + log1p(exp(−abs(logit)))`，不对饱和p直接取log(0)。sigmoid分别处理正负logit避免溢出。

反向：δ=p−target；∂L/∂vᵢ=δhᵢ；∂L/∂bo=δ；δzᵢ=δvᵢ(1−hᵢ²)；∂L/∂wᵢⱼ=δzᵢxⱼ；∂L/∂bᵢ=δzᵢ。更新θ←θ−η∂L/∂θ。

恰好九参数，权重/偏置[-20,20]，输入[-2,2]，η[.001,1]，最多256次更新；结构额外字段/NaN/Infinity/超界更新拒绝，没有可执行代码或任意网络尺寸。

## 所有权与解释
`machineLearning/network.ts`是纯函数，前端负责模型与视觉；`governance/model_reference.py`独立重算服务端参考，不信任客户端自报loss/gradient。LearningContext只传9参数原值、输入、目标、阶段、迭代与所选target，分别限定5神经元和6有向连接。CS硬件ID不能用于ML，ML ID不能用于CS。

`NetworkView`用固定图显示连接方向，backward反向与梯度，表列九个当前参数/偏导；数值属于当前显示权重。`MLLab`将一次更新前后参数明确展示，刷新保留当前参数与阶段；当前选择仅临时UI状态。

## 科学验证
- 零参数：p=.5、loss=ln2、∂L/∂bo=−.5（target=1）。
- TS与Python分别对全部9偏导进行独立中央差分对照（TS 7位近似、Python绝对误差1e−8）。
- 小步更新确实降低受测单样本损失，测试输入/结构边界、饱和值有限性、不可变旧参数。

这些是固定结构解析公式的实现核对，不是所有浮点极端或学习有效性证明。单点训练和固定XOR对照不构成泛化评估，不暗示商用LLM每次聊天更改权重。
