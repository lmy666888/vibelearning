# M4.6 Algorithm Coverage

2026-11-03。新增参考算法位于 `computerTwin/engine.ts`，原 `cs/algorithms` 的链表/树遍历/min-heap 与原题目 ID 未改。

|算法|实际参考策略|可观察状态|边界与教学复杂度|
|---|---|---|---|
|Quick Sort|固定末元素 pivot，Lomuto 分区，递归|pivot、compare、swap、partition、frame push/pop、数组/内存/缓存/流|平均 O(n log n)，最坏 O(n²)；有序/重复输入会退化|
|Heap Sort|bottom-up max-heap，反复根末交换与 sift-down|比较、交换、写入、数组与伪代码行|建堆 O(n)，最坏排序 O(n log n)|
|Binary Search|闭区间迭代，取 floor 中点|mid 活动索引、读取、比较、结果|必须先排序；返回任一匹配索引，查找 O(log n)|
|BST|未平衡插入，重复键共用节点；沿有序边搜索|node key/left/right 索引表、插入、比较、搜索结果|单次 O(h)，最坏高度 n；不是平衡树|
|Hash Table|17 slots，负键归一化取模，linear probing，重复键复用|槽位表、collision、插入、搜索结果|期望 O(1)，最坏 O(n)；固定小容量教学模型|

共同具备冻结 trace、单步/跳转/速度控制、伪代码行、输入验证、双语操作与复杂度说明、下一步预测、本地上下文 Tutor、Mock HTTP、过程回顾和资源空态。所有模型只执行静态参考代码，不执行学生输入代码。

Quick Sort 是最完整的空间化演示。BST 显示当前父子引用树与节点表，Hash 显示槽位/探测高亮，HeapSort 显示当前 heapSize 的树与数组。它们是有界参考结构，不是成熟编辑器或无限规模动画。复杂度展示包括 n log₂n / n² 理论增长曲线及累计实际模型操作数，不是实际 n-sweep 实验或真实 CPU profiling。上述呈现差异不可宣传为各算法相同的视觉完成度。

自动化包括 seeded 小数组对照原生 numeric sort、空/单元素/重复/负值/逆序、搜索存在/不存在、负键碰撞、flow 来源、source line 与播放确定性。当前没有 MergeSort/BFS/DFS 等 P1，未在 P0 未充分教学验收前开始扩张。
