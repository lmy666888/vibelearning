# M4.8 — Mobile and memory findings

2026-11-04。只做桌面自动化/浏览器viewport模拟；没有实体iPhone/Android/tablet、真实screen-reader或低性能设备证据，相关gate未完成。

## 复现

原 scripts/benchmark_browser_memory.mjs：production preview loopback18082，每组24次离开返回，GC后heap/DOM/listeners/schedulers/workers。Math预热后4.74→4.97MiB，Physics5.00→5.46，CS Monaco13.36→14.76，cross12.70→14.18；后3点DOM/listeners稳定，调度器/worker均0。最终detached报告Math0/Physics3/CS1/cross1；不能直接当作持续泄漏率。

新增profile_m48_memory.mjs：64次Twin及64次mixed，各8次取样，最后才查询detached避免inspector保留；拒绝所有非loopback网络。Twin heap7.21→8.09MiB，后32→64为8.01→8.09；mixed7.09→8.85，后40→64为8.75→8.85。DOM/listeners分别稳定318/188、327/190，workers0，最终detached0；每次WebGL创建与显式context-loss调用一致（64/64、16/16）。这不是GPU驱动显存测量，也不是绝对无泄漏证明；最终稳定构建复测结果以TEST_RESULTS补记为准。

初次扩展probe在累加步骤到末尾后因Next禁用超时；修正probe每次Reset execution再Next，未改应用绕过正常禁用。原Physics resize pending修复已审核：pointer capture替代window临时监听器，避免拖动中离开后全局handler保留；该修复在M48之前已存在，不能归为本轮首次发现。

## Three.js 源码核查

Scene.tsx按需render，reduced-motion停脉冲，hidden不持续画帧，DPR≤1.5；dispose共享几何/材料去重、controls/ResizeObserver/listener取消、renderer.dispose+forceContextLoss。无远程3D资产。trace≤4096steps/16input/2MiB，lazy模块与Monaco代码缓存不是无限trace history。

## 真机手工验收协议（待执行）

记录device/OS/browser/viewport/网络/电量模式与构建SHA。中文英文分别完成：首页→三个Lab→原课程→Twin旋转/捏合/键盘等价操作→WebGL fallback→视频fallback→Mock consent取消→存储拒绝与返回恢复。Safari VoiceOver、Android TalkBack、桌面键盘独立测试焦点顺序/label/status/无trap；reduced motion、后台前台、低内存页重载、tablet横竖屏各30分钟。记录失败步骤/录屏与heap/context统计，不用模拟器冒充真机。若OOM、循环监听器增加、无法退出或核心对照丢失则停止公开Beta。

## 最终稳定构建复测

修复审核提示条位置、完成build后再次执行64+64循环：Twin 7.22→8.11MiB，最后32→64为8.02→8.11；mixed7.10→8.86，40→64为8.77→8.86。两组最终detached0，WebGL create/loss64/64与16/16，worker0。原始聚合证据位于docs/m48-evidence/m48-memory-final.json。观测仍只支持受测重复导航下趋缓，不是生产leak-free声明。
