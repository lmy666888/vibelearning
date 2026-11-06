# 性能与内存观测

本轮冻结代码的生产构建成功；实际分块清单见TEST_RESULTS。8ML和4Math视图均lazy加载，Three/Pyodide/Monaco未新增依赖。现存Monaco大块警告保留，没有提高阈值隐藏。

## 最终合成长会话采样

- Chromium本地开发服务器、拦截非loopback网络；8轮系统→物理装配反复挂载／卸载→attention参数修改。
- 总时长 147.174 秒，24次物理挂载／卸载；轮间强制GC后采样，非正常用户GC时序。
- JSHeapUsedSize：首轮 14345780 bytes，末轮 14269404 bytes。
- DOM Nodes：842→842；event listeners：210→210；documents：1→1。
- 采样未观察到持续增长趋势。不能据约2.5分钟合成数据证明数小时无泄漏、GPU内存无泄漏或低端手机表现。

物理场景77mesh、2geometry，截图时renderCPU耗时为亚毫秒级本机观测；这不是GPU时间、FPS保证或跨设备基准。按需rAF，空闲drawCount不增长，由原physical E2E继续检查；resize/locale/selection/camera触发一次渲染。

科学动画、12-zone负载、Canvas/DPR及算法bounded-trace原回归在全量浏览器中检查，科学容差不变。并发测试负载下的毫秒结果不冒充生产P95。

建议后续：生产bundle分层预算、真实低端设备、长期GPU/heap profile、真实学习会话观察；不得因此启用未批准analytics。
