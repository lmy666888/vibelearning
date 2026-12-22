# M4.9 Computer Digital Twin 2.0

## 物理与逻辑

在已有算法数字孪生中选择 Physical hardware view；逻辑架构按钮可返回原18组件与原数据流。物理视图为本地程序化通用装配，不依赖外部模型、纹理、新依赖或品牌资源。主板、CPU插座／封装／散热器、DIMM插槽与模块、GPU板／封装／显存、PCIe、SSD、固件闪存、供电、I/O、内存通道共15个有语义的可选部件。鳍片、风扇圆柱、内存芯片、GPU接点与电容帮助区分形态，不再只是等大小方盒。

提供外观、爆炸、主板、CPU、GPU、内存六种预设，加原逻辑视图共七视图。OrbitControls支持旋转、缩放、平移与键盘；列表提供等价检查。软件内核不绘制为芯片。GPU是通用独显，不复制NVIDIA专有die布局、不声称背书或精确尺寸；显存与主机RAM分开。比例为教学示意，不是工程尺度认证，冷却不进行热计算。

## 性能与降级

组件共享2种几何体，有限mesh，像素比最高1.5；按需单个rAF，暂停空闲不动画。相机／选择／ResizeObserver触发渲染。卸载移除事件、观察器与controls，去重释放geometry/material，dispose renderer、释放WebGLcontext。WebGL不可用时保留全部组件说明。由浏览器实际检查空闲drawCount与mesh/geometry数量，见M49_TEST_RESULTS；这不是长期GPU内存泄漏认证。

代码：`computerTwin/physical/assembly.ts`、`PhysicalAssembly.tsx`、`ComputerTwin.tsx`；验收：`e2e/m49-physical.spec.ts`。原逻辑算法引擎未修改。
