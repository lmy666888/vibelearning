# M4.6 Performance and Resource Observations

2026-11-03。本机 Darwin/ARM64，生产 Vite preview loopback 18062、Chromium 156.0.8078.4。单次受控浏览器样本，未做 CPU/网络降速；不能当作真实手机 FPS、用户 p95 或无泄漏证明。

## 实际构建

`npm run build` 通过。Vite minified/gzip：

|chunk|minified kB|gzip kB|
|---|---:|---:|
|Scene（含 Three.js/OrbitControls）|563.67|140.28|
|ComputerTwin UI|25.17|10.45|
|ComputerTwin CSS|5.04|1.67|
|原公共 index|306.07|93.30|
|原 i18n|428.42|148.65|
|原 Monaco|2718.70|699.37|

renderer 小于提案的 500 KiB gzip 预算；其 minified 原始 chunk 仍超过 Vite 500 kB warning，告警保留，未提高阈值。Monaco 原有大 chunk 亦保留。Three 的 registry 原始发布文件 gzip 427,910 bytes 与实际打包 140.28 kB 不是同一个指标。

Twin 冷路由本次 JS decoded 合计 **1,513,013 bytes**，实际 transfer **460,325 bytes**（含响应开销）；这是完整所选路由，不只是 renderer，也不是全站所有功能总量。额外类型包的 Rapier/WASM 未导入场景；完整 license 文本单独提供。

## 实际 UI / 绘制样本

命令：`node scripts/benchmark_computer_twin.mjs /tmp/m46-twin-performance-release.json`（project root）。脚本仅允许 loopback、阻止外部请求，产物与截图在 /tmp。

- 导航到 WebGL 首次可观察几何状态：**850.24 ms**，包含浏览器加载/控制开销，不是纯 renderer 构造时间。
- 30 次 slider seek：p50 **2.02 ms**、p95 **8.56 ms**，包含 Playwright 输入/读取开销。
- 40 次轮询 `renderer.render` CPU 提交耗时：p50 **0.10 ms**、p95 **0.20 ms**；25 ms 轮询可能重复采同一帧，**不是 GPU frame time 或 FPS**。
- 暂停且 settle 后：待执行 rAF **0**；活跃几何 **3**；该快照 draw calls **68**。
- 本地确定性解释点击至可见：**9.58 ms**，不是 Gemini/网络生成延迟。HTTP Mock 端到端成功另有 E2E，未做网络延迟统计。
- 390×844 仿真：scrollWidth=390，sceneWidth=340；已人工查看截图并减少窄屏标签。不是实体 iPhone/Android 或辅助技术验收。

## 资源往返

12 次 SPA 首页→CS→Twin→首页，每 4 次 CDP 强制 GC；没有在中途调用 detached-node inspector 以免引入保留效应。

|位置|used JS heap bytes|DOM nodes|JS listeners|rAF|canvas|
|---|---:|---:|---:|---:|---:|
|首次退出 Twin|7,024,512|314|199|0|0|
|4 次后|7,936,760|318|201|0|0|
|8 次后|8,293,668|318|201|0|0|
|12 次后|8,607,796|318|201|0|0|

DOM/listener 在首次预热后稳定；JS heap 仍增长，尚未做 retainer 归因。模块、历史与延迟初始化可能参与，但不能断言原因或“无泄漏”。GPU 显存不等于 renderer 几何计数；dispose/forceContextLoss 与共享几何单测是有限证据，不是驱动级证明。

## 纯模型样本

Vitest 本次 20 次 n=16 固定末 pivot 有序最坏输入：303 steps、1,051,926 bytes；生成均值 **10.62 ms**、最大 **13.68 ms**。这是 Node/JS 本地样本，非浏览器帧时间，无性能 SLA。输入/trace/depth/byte 上限拒绝无界工作。

检索使用固定小目录和有界 TTL 缓存，没有 live search latency；原资源暖查询诊断仍有单测输出，不替代真实网络实测。长期内存、低端 GPU、真实移动设备、地区网络与公网生产资源消耗需后续独立验证。

生产 Chromium 独立 controls 检查另外验证了 raycast、爆炸/透明/隔离、键盘旋转、相机 reset、全屏进退，卸载后持有的原 WebGL context `isContextLost()===true`、canvas=0。该强引用只用于独立最终释放断言，不用于上述 heap 测量。
