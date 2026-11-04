# M4.7.1 数学扩展

## 已实现的有界模型
旧function/calculus engine及函数族不变，新增纯core `math/multivariable/core.ts`：
- bowl：s(x²+y²)，梯度(2sx,2sy)，严格凸，原点唯一全局最小。
- saddle：s(x²−y²)，梯度(2sx,−2sy)，原点鞍点。
- wave：s sin(x)cos(y)，梯度(s cos(x)cos(y),−s sin(x)sin(y))，周期极值/鞍点，不声称全局凸。
- regression（ML共享）：s[(2/3)(w−1)²+b²]，梯度s(4/3(w−1),2b)，对应固定三个y=x样本均方误差。

s∈[.25,4]，Math可选点[-3,3]；core迭代参数边界[-50,50]、最多256步。切平面f(a)+∇f(a)·(x−a)，方向导数使用单位化方向；零方向拒绝。偏导公式与独立中央差分在受测样本对比，不当作任意符号证明。

## 可视化与互动
`SurfaceWorkspace`和懒加载`Surface3D`：旋转、缩放、曲面点击选点、等价键盘数值输入、x/y截线、局部切平面、输入平面梯度箭头、二次曲面驻点、离散插值等高线投影；`Contours`提供始终可用二维等高线色带与路径。竖直显示尺度0.22明确说明，像素不是证明。WebGL失败仍有数值、二维图和所有学习操作。

目前3D在模型/选择变化时重建有限网格，使用显式geometry/material/controls/observer/listener/frame/context清理；持续大规模优化/GPU显存不是本轮保证。performance实际采样见TEST_RESULTS。

## 基础课程
`Foundations.tsx`实现2D向量点积、2×2矩阵线性变换、行列式；2–16个[-100,100]有限数据的均值/总体方差/样本方差；两次独立Bernoulli的精确0/1/2成功概率。小型数值题确定性评分，结果仅本地形成性反馈。旧单位圆/三角与原函数族继续使用原入口。

## 结构与规划
`platform/extensionCurriculum.ts`将新增topics/concepts/objectives/activities投影到同一个LearningCatalog与SubjectRegistry。旧5课和再评估枚举不扩成新的评分权威。新增模型状态各自有界versioned storage，未知版本保留只读，可显式重置自己的namespace。

高级目录仅planned：数论、复分析、Fourier、优化拓展。Riemann Hypothesis明确未解决；Fermat’s Last Theorem明确已证明及Wiles/Taylor历史。Gaussian elimination、Gaussian integral transforms和Gauss’s law分别列出，含糊的Gaussian transform需定义后再实施。本轮未实现高级定理证明或全学科课程。
