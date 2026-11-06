# Digital Twin 3.0

源：`computerTwin/physical/assembly.ts`、`PhysicalAssembly.tsx`、`systems/flow.tsx`、`SystemsWorkspace.tsx`和原算法ComputerTwin。

16个独立语义部件：主板、CPU封装／插座／散热器、RAM／DIMM槽、GPU扩展板／封装／VRAM／独立GPU散热器、SSD、固件闪存、PCIe、供电、内存通道、I/O。总77mesh，2个共享geometry；不复制专有模型或增加依赖。

6个双语可读预设：完整装配、爆炸、CPU与散热、GPU与显存、内存与存储、主板与I/O。CPU预设明确抬起散热器；GPU预设移除散热器遮挡，属于教学剖视。爆炸位移并非装配尺寸。

标签投影至DOM，基于射线遮挡检测、视锥／边界检查、错行和引线避免重叠；最多16个标签。被挡锚点不伪装为可见，完整16项键盘列表始终保留。鼠标悬停／键盘focus说明区固定高度，避免指针目标漂移；标签开关为aria-pressed按钮。隐藏组件从原生拾取射线中排除。

系统路径由现有canonical step驱动，source/destination与id不变，静态SVG随步骤更新，无任意粒子或真实带宽声称。数据／指令／地址／控制／分配／缓存／故障7种编码同时有颜色、dash和文字图例。伪代码、PC/R0、memory、explanation、timeline和Tutor投影共享step。软件选中项明确标为逻辑目标，不生成内核／JVM物理芯片；CPU内部逻辑对象可投影到CPU封装。

原5算法继续自己的缓存／调用栈／内存／伪代码权威与逻辑3D。与其共享的CPU/RAM/SSD等物理选择可回到旧namespace；非该算法轨迹的GPU／散热等仅通用硬件检查，不扩展旧算法AI目标。11系统场景可使用独立system namespace全部部件。相机状态是视图，不改变执行快照。

Orbit／zoom／pan、原透明／隔离／全屏／重置等逻辑场景控制保留。渲染按需，空闲不循环；ResizeObserver、events、rAF、controls、geometry/material和renderer均清理。WebGL不可用时保留全部检查文字与按钮。

这不是工程CAD、热仿真、OS执行器、GPU厂商架构或遥测。真实屏幕阅读器与物理手机GPU仍需人工验证。
