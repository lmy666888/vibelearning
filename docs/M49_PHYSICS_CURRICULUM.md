# M4.9 — Physics curriculum

2026-11-04。七种实际模型均可在Physics课程目录独立选择，并具有真正七阶段。

| Course ID | 权威模型 | 预测 | 当前实践 | 单位/假设 |
|---|---|---|---|---|
| uniform-electric-field | 原解析电场engine | ay=qEy/m | Ey加倍后的ay | C、kg、N/C、m/s²；无其他力 |
| lorentz-force-2d | 原Boris/Cayley | 初始磁力Fy=−qvxBz，nN | 包含E与v×B的初始加速度大小 | 非相对论静态场，正质量、原时间步/回旋角限制 |
| multi-zone-em | 原分段场/边界感知积分 | 当前点覆盖的启用场区域数 | 局部电磁场下ay | 区域重叠叠加，矩形下界含、上界不含；无感应求解 |
| double-slit-interference | 原Fraunhofer强度与固定seed检测 | 零光程差的中央归一化强度 | 近轴λL/d条纹间距，mm | 相干单色、有限缝宽、原远场有效性限制；不是新波引擎 |
| kepler-orbital-mechanics | 原Kepler方程/解析二体轨道 | 近心点a(1−e)，AU | 原模型周期，儒略年 | 牛顿二体、无相对论/第三体；引擎SI，Context AU/年归一化 |
| momentum-collisions | 原连续碰撞时刻/冲量 | 初始总px | 事件后vxA（无碰撞则保持） | 孤立二体、原几何/恢复系数，支持原1D/2D模型 |
| harmonic-motion | 原harmonic() | 当前位移对应a=−kx/m | T=2π√(m/k) | 无阻尼/驱动，x(0)=A,v(0)=0；kg/N/m/m/s |

## 交互和证据

课程显示各自公式、目标与假设。探索直接使用原实验参数、预设、播放、可视化和经过验证的observables；改变预设也是实际参数变化，不以点击课程步骤生成科学证据。独立题目从实际模型取值，不调用AI评分。

原匀强电场Journey不再出现在不相关实验下。新course入口隐藏该旧Journey，避免同时出现两门课；旧默认电场URL的原课程和记录保持。课程ModelSnapshot与当前参数/查询绑定，大小量在Context边界按nC、mg、AU、年等明确归一化，原engine参数与数值容差未改。

SHM新增有界模型设置持久化，未知版本保留，课程重置不重置其他活动或当前模型设置。完成要求真实正确预测、模型变化探索及正确practice；可刷新恢复并重访探索。

## 科学来源与模型局限

本轮只使用原engine。磁力叉积方向参考[OpenStax磁场与力](https://openstax.org/books/university-physics-volume-2/pages/11-2-magnetic-fields-and-lines)；双缝的叠加/有限缝宽与小角条纹近似参考[双缝衍射](https://openstax.org/books/university-physics-volume-3/pages/4-3-double-slit-diffraction)及[干涉数学](https://openstax.org/books/university-physics-volume-3/pages/3-2-mathematics-of-interference)；周期/半长轴关系参考[Kepler定律](https://openstax.org/books/university-physics-volume-1/pages/13-5-keplers-laws-of-planetary-motion)；碰撞守恒依据[孤立系统动量守恒](https://openstax.org/books/college-physics/pages/8-3-conservation-of-momentum)。这些资料是教学依据，不是新增视频条目或人工教学批准。

原6个科学引擎的独立参考验证在最终回归执行，不更改阈值。新physics.test使用独立叉积、场叠加/半开边界、λL/d、Kepler周期及一维碰撞公式检查课程数值投影。2D碰撞仍由既有科学reference suite覆盖，不把一维公式冒充二维通式。

## 实际Gate C验收

- TypeScript通过，课程/进度/旧Journey/记录专项34 passed。
- 七课程完整流程+目录测试在三浏览器共24 passed / 0 failed（23.8秒），涵盖错误后纠正、参数变更、练习、分析、资源或空态、合法完成、刷新、重访。
- 新科学Context及原Gateway相关后端40 passed。最初测试用Python严格模型直接传list而失败，已改为与HTTP一致的JSON验证；未放宽严格tuple/请求校验。
- EN电场可取得原目录资源；其余新Physics/SHM及中文仍诚实空态。不通过伪造URL、自动跨语言或审批来补齐资源。

最终全集回归结果与后续改动以M49_TEST_RESULTS/M49_ACCEPTANCE为准。
