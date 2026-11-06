# 实际视觉审查

日期2026-11-05。保留7张baseline（6物理＋1逻辑），再捕获8张final（含移动端），历史14张截图保留不覆盖。实际最终截图路径位于 `docs/m50-visual/`，未使用营销图或生成图片冒充运行结果。

| 视图 | 当前实际可见标签（遮挡／重叠时省略；完整列表另在下方） |
|---|---|
| exterior | CPU cooler, RAM modules, GPU cooler, SSD storage, Power delivery, Memory channels |
| exploded | CPU socket, CPU package, CPU cooler, RAM modules, GPU package, Device VRAM, SSD storage |
| motherboard | Motherboard, CPU cooler, RAM modules, DIMM sockets, GPU cooler, SSD storage, Firmware flash, Power delivery, Rear I/O interfaces, Memory channels |
| cpu | CPU package, CPU cooler, RAM modules, GPU cooler, SSD storage, Power delivery, Memory channels |
| gpu | CPU cooler, RAM modules, GPU package, Device VRAM, SSD storage, Power delivery |
| memory | Motherboard, CPU cooler, RAM modules, GPU cooler, SSD storage |

审查发现并修正：初始GPU预设仍被冷却器遮挡，CPU剖视抬高后曾切掉顶部；最终GPU露出package/VRAM，CPU重新取景同时容纳封装与冷却器。说明悬停曾使目标移位，固定高度后再测通过。新增leader线减少被略去的可见标签。

已实际查看final GPU、CPU、exploded、mobile；其他预设也实际捕获并列出DOM投影标签，不能将未逐像素人工检查的预设称为人工视觉金标。截图是本地Chromium headless程序化QA，不是跨GPU视觉一致性认证；没有未经审查地建立像素金图或放宽容差。

公开概念参考：[NVIDIA CUDA介绍](https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/introduction.html)、[CUDA内存边界](https://docs.nvidia.com/cuda/cuda-programming-guide/02-basics/understanding-memory.html)、[Linux页表](https://docs.kernel.org/mm/page_tables.html)。只用于硬件／软件与地址／内存概念，不据此认证过程模型尺寸、散热布局或NVIDIA背书。

Bayes展示已改为真实先验／后验概率条，避免无关点图；解析结果仍保留在数值表述中。新Math/ML为小模型，不以美观取代数值核验。
