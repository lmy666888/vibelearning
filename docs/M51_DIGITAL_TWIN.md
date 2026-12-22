# M5.1 Digital Twin 3.1审查

## 布局与同步

SystemsWorkspace用可复用SynchronizedWorkspace：播放在前、桌面模型左/解释右，当前步骤/主要说明/寄存器/内存优先于次要数据流。手机/宽≤900或高≤650使用焦点/面板模式；模型DOM保留但隐藏，不另起clock。

算法Twin沿用既有数据屏幕、3D、时间线和AI面板；播放移出mobile tabs，桌面scene/timeline并排。数组/完整代码屏幕可在下方或Screen页查看；当前步骤/寄存器/逻辑内存同步显示在时间线。尚非可拖拽IDE布局。

物理视图首次请求时lazy加载，之后隐藏保留；逻辑renderer同样保留。步骤、速度、选择、preset、labels和相机随模式切换保留。Restore view按当前preset重置；算法外层Reset camera也传入物理实例。到最后一步明确说明Play从首步重新开始、Reset暂停回首步。原单一canonical trace及storeclock负责所有逻辑状态。

## 三维交互协议

三个renderer统一使用cameraInteraction。普通wheel不阻止默认；Control＋wheel必须先聚焦本地canvas且无Meta/Alt，事件必须cancelable。按deltaMode归一化并限制单手势幅度和min/max距离。无全局wheel或touch拦截。为浏览器辅助缩放，移开canvas焦点后仍可使用原生快捷手势；OS把pinch合成为Ctrl事件时不能从JS可靠识别，需人工验证并可用按钮替代。

默认touch-action为pan-y pinch-zoom，普通触摸不会启动OrbitControls；显式开启Touch orbit/pinch后仅当前canvas使用none，一指旋转、双指局部缩放，关闭恢复默认。可见Zoom in/out、Restore view均为原生按钮。物理预设集中在可展开Camera presets；完整16组件键盘清单、射线候选可见性过滤、遮挡标签与引线沿用原实现。

## 自动证据与限制

见UX_DEFECT_REPRODUCTION与m51-visual前后截图。实际浏览器测试检查五系统×八视口、三renderer普通滚动/相机不变、聚焦Control缩放与边界、pixel/line/page delta、不可取消事件、按钮、重置、触控opt-in、WebGL失败替代。合成事件不等于真实触控板/手机/读屏核验。真实CPU/GPU微架构、遥测与芯片工程尺寸均不在本轮声明内。
