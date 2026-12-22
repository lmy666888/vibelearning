# M6 设计调研：可借鉴的交互模式

> 范围：只记录交互模式与教学设计，**不复制任何代码或素材**。模拟引擎全部自研。
> 核实状态：PhET 与 Digital（hneemann）的 license 已于 2026-12-15 在线核对；其余产品基于已有知识，标注“未在线核实”。

## License 结论（影响能否引入代码）

| 产品 | License | 结论 |
|---|---|---|
| PhET HTML5 | 仿真专属代码 GPLv3，公共库 MIT，仿真可执行文件 CC BY 4.0；PhET-iO 不开源；名称/Logo 是商标（已在线核实，来源：phet.colorado.edu/en/licensing/html） | 只借鉴模式。不使用名称或 Logo |
| Digital (hneemann) | GPL-3.0（已在线核实） | 只借鉴模式 |
| Logisim-evolution、Falstad | GPL（未在线核实） | 只借鉴模式 |
| CircuitVerse | 据称 MIT（**未在线核实**） | 暂不引入代码。若后续需要，先核对仓库 LICENSE |
| ChemCollective、Labster | 专有或有限制的条款（未在线核实） | 只借鉴模式 |

如后续确需引入第三方库，先确认兼容性，再在 `frontend/public/licenses/` 记录出处。

## 模式 → 落地

**PhET Interactive Simulations**
- 隐性引导：靠控件约束和默认值引导探索，而不是靠大段文字 → Lab Bench 只暴露少量高效控件，参数范围在 `ApparatusSpec` 里声明。
- 可直接拖拽的对象和实时测量工具 → 仪表（pH 计、逻辑分析仪）是可拖拽的 `InstrumentSpec`，读数来自 `observe(state)`。
- Predict–Observe–Explain → Lesson Player 和实验的第一步都是“预测”，产生 `prediction_made` 事件。
- PhET-iO 把交互做成事件流 → 我们的事件 v3 只记录有界的结构化事件，不记录鼠标轨迹。

**Brilliant**（未在线核实）
- 先动手后讲解；每节课是一串小交互题 → Lesson Player 的步骤固定为：预测 → 操作 → 反馈 → 讲解 → 变式 → 小结。
- 即时反馈说明哪里错、下一步试什么 → 反馈组件有三个固定字段 `what / why / tryNext`。
- streak 和 2 分钟快速练习 → Dashboard 上的 Streak 卡片和“快速复习”入口。断签时给友好提示，不惩罚。

**Khan Academy / Duolingo**（未在线核实）
- 掌握度分级、技能树 → 主题页用 `ConceptMap` 展示前置边；用 BKT 概率分档显示“熟悉程度”，但**不称为“已掌握”**。
- 间隔复习和每日目标 → 调度器加遗忘半衰期，生成 `/review` 队列；每日目标完成环。

**CircuitVerse / Logisim-evolution / Digital**
- 拖拽元件、连线、子电路封装 → 数字逻辑工作台：元件面板 → 画布 → “封装为子电路”。
- 事件驱动的门级仿真 → 自研优先队列事件调度器，传播延迟作为边权。
- 真值表自动验证和测试向量 → 每关的 `RubricCheck` 就是测试向量表。
- 时序波形 → 逻辑分析仪视图，用来观察进位链的延迟。

**Falstad Circuit Simulator**（未在线核实）
- 用流动的点表示电流，大小对应速度，方向对应流向；示波器 → 模拟电路实验沿用这种表达。在 reduced-motion 下改成静态箭头加数值。

**ChemCollective / PhET 滴定 / Beer's Law Lab**（未在线核实）
- 虚拟玻璃器皿、倾倒和混合 → 滴定管旋钮支持连续滴加和逐滴两种模式，锥形瓶可以摇动。
- 实时 pH 曲线和指示剂变色 → pH 由电荷平衡数值求解，指示剂颜色按 pH 平滑插值，并配一个文字标签作为颜色之外的第二提示。

**Labster**（未在线核实）
- 实验叙事、实验记录本、安全错误提示 → Lab Bench 内置实验记录本：假设 → 步骤 → 自动数据表 → 自动作图 → 结论；`safetyRules` 违规时给出解释性错误（`LabError`），不直接判错。

## 不借鉴的部分
- 不做积分商城或排行榜（会让人为了奖励而学，偏离学习本身）。
- 不复制任何产品的视觉风格、图标或文案。
