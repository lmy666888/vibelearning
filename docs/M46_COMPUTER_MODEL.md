# M4.6 Computer Model

2026-11-03。实现：`frontend/src/computerTwin/hardware.ts`、`engine.ts`，共享 ID 白名单：`shared/learning-context-policy.json`。

18 个稳定组件区分 case、motherboard、CPU/core、PC/IR/registers、L1/L2/L3、memory controller、RAM、storage controller、SSD、firmware、input、display controller/display。机箱为容纳几何；固件没有冒充 RAM；排序不是每次访问 SSD。单核、主存数组、教学寄存器是明确简化，不支持真实 OS、硬件监控或 ISA 性能分析。

20 条定向连接标注 physical/logical/pedagogical。cache 模型为直接映射，2 cells/line，L1/L2/L3 容量分别为 2/4/8 lines；先查 L1，逐层未命中访问 RAM，写穿透到 RAM。命中状态完整存在不可变快照，不根据动画或浏览器时钟猜测。此模型不是某款处理器的精确 inclusive/coherence/cache latency 实现。

逻辑 `cell[i]` 是数组索引地址。对象与栈帧 ID 不是真实内存地址。PC 对应伪代码行，IR 对应教学操作名，R0/R1 是当前操作数，不能当作机器执行的测量记录。递归栈显示 frame ID 和 lo/hi，参考数组与学生 Python 代码完全分离。

输入最多 16 个 [-999,999] 整数，最多 4096 步，递归深度不超过 16，序列化 trace 2 MiB 上限。超限拒绝，不能截断为成功。原 3 个参考算法和正式 Judge 安全门槛不变。

已做拓扑、方向、完整步骤归属、冻结、确定性、缓存命中与栈清空等单测；真实硬件行为未验证，也不在该模型能力范围内。复杂硬件、多个 CPU core、真实 instruction fetch/cache coherence/OS 调度尚未实现。
