# M4.6 3D Data Flow

2026-11-03。`engine.ts::emit` 为每一步生成 semantic flows，`Scene.tsx` 只消费事件，不随机生成数据。

每个事件有 id、source、destination、category、connectionId、stepId、durationMs、reason；内存访问带 logicalAddress。category 为 instruction/read/write/control/storage/display，对应固定图例。流必须引用登记过的方向。初始化显示 SSD→storage controller→memory controller→RAM；比较/交换采用缓存与主存路径；CPU 到显示的连线明确属于教学逻辑路径。

3D 用复用 cylinder 几何表示路径，sphere 表示有向脉冲。轨迹端点来自组件位置，explode 后一起更新；没有外部模型、贴图或 shader 下载。最多 32 条可视流，当前模型事件少于该池上限。暂停/减少动态效果时固定显示脉冲；播放只插值位置，不改变参考快照。

hover/raycast 可选择硬件或路径；下方提供等价的键盘按钮。检查面板显示方向、操作原因、逻辑地址和原 step，并可进入结构化学习流程或上下文助教。组件固有角色说明与当前事件应分开阅读：存在一条物理连接不代表本步有传输。

生命周期覆盖 WebGL 初始化失败、context lost、相机控制、ResizeObserver、事件/rAF/geometry/material/renderer 的释放。单测证明共享几何和材质只 dispose 一次；浏览器测试证明相机操作改变真实 Canvas 图像。不能由这些有限检查推断任何设备上都没有 GPU 驱动泄漏。最终浏览器/性能实测见测试与性能报告。
