# Physics / CS 视频资源覆盖与候选队列

核验日期：2026-11-04。统计对象是同一个 `frontend/src/intelligence/resources.ts`，不是搜索服务结果。**全目录12条 = 原有6条 + 本轮6条**；原 Math4条未改。Physics/CS共8条（原电场/链表2条 + 新CS6条），其中中文0条。每个条目均未获人工教学批准，public-beta eligible = 0。

## 活动 × 概念 × 语言覆盖

下表“1”表示当前本地 demo 可推荐的元数据匹配条目，不是人工教学批准，也不是实际播放成功。课程候选与硬件补充候选分开计数；UI仍统一最多四条。全部播放器状态为 not_tested；允许的行为为用户点击后官方 YouTube iframe或可信外链，不自动播放。

| Lab | Activity | Concept | Locale | 数量 | Review | 资料/核验来源 | Playback eligibility |
|---|---|---|---|---:|---|---|---|
| physics | uniform-electric-field | charge-direction | en | 1 | human_review_required | ka-electric-field（历史primary metadata；本轮搜索索引标题再核对） | local-demo click-to-load / external；真实播放未测 |
| physics | uniform-electric-field | charge-direction | zh-CN | 0 | 未有eligible条目 | 缺口；未编造ID | 无 |
| physics | harmonic-motion | restoring-force | en | 0 | 未有eligible条目 | 缺口；未编造ID | 无 |
| physics | harmonic-motion | restoring-force | zh-CN | 0 | 未有eligible条目 | 缺口；未编造ID | 无 |
| cs | reverse-linked-list | saved-successor | en | 1 | human_review_required | neetcode-reverse（原有元数据记录） | local-demo click-to-load / external；真实播放未测 |
| cs | reverse-linked-list | saved-successor | zh-CN | 0 | 未有eligible条目 | 缺口；未编造ID | 无 |
| cs | quick-sort | partition-recursion | en | 1 | human_review_required | mit-quicksort | local-demo click-to-load / external；真实播放未测 |
| cs | quick-sort | partition-recursion | zh-CN | 0 | 未有eligible条目 | 缺口；未编造ID | 无 |
| cs | heap-sort | heap-order | en | 1 | human_review_required | mit-heap-sort | local-demo click-to-load / external；真实播放未测 |
| cs | heap-sort | heap-order | zh-CN | 0 | 未有eligible条目 | 缺口；未编造ID | 无 |
| cs | binary-search | search-invariant | en | 1 | human_review_required | mit-binary-search | local-demo click-to-load / external；真实播放未测 |
| cs | binary-search | search-invariant | zh-CN | 0 | 未有eligible条目 | 缺口；未编造ID | 无 |
| cs | bst | bst-order | en | 1 | human_review_required | mit-bst | local-demo click-to-load / external；真实播放未测 |
| cs | bst | bst-order | zh-CN | 0 | 未有eligible条目 | 缺口；未编造ID | 无 |
| cs | hash-table | hash-collisions | en | 1 | human_review_required | mit-hashing | local-demo click-to-load / external；真实播放未测 |
| cs | hash-table | hash-collisions | zh-CN | 0 | 未有eligible条目 | 缺口；未编造ID | 无 |

| 补充范围 | 选择条件 / 意图 | en | zh-CN | 已覆盖与缺口 |
|---|---|---:|---:|---|
| 五种 Twin算法 | 实际选中 cpu/core/registers/l1/l2/l3/memory-controller/ram，或实际连接任一端点匹配 | +1 | 0 | mit-caches：缓存命中、RAM访问；并非完整CPU课程 |
| Twin SSD/固件/存储 | 已有真实组件/连接选择 | 0 | 0 | 保留存储vs内存的概念复习意图；暂无专用视频 |
| Twin 指令执行/栈/堆 | 现有PC、IR、递归栈等教学抽象 | 0专用 | 0 | 不把缓存资料称作完整栈/堆或指令课程；待资料核验 |

### 已有但尚未接入该预测-视频流程的 Physics 引擎

| 已实现模拟 | 本轮共享 Context 概念绑定 | en / zh-CN视频数量 | 原因 |
|---|---|---|---|
| lorentz-force-2d | 无新增绑定 | 0 / 0 | 没有本轮可核验的固定预测题/资源；保留原科学模型、既有AI课合约 |
| multi-zone-em | 同上 | 0 / 0 | 不把原可配置场景当作已经完成的教学测评 |
| double-slit-interference | 同上 | 0 / 0 | 已有波光学实验，但未虚构频率/波长题或新实验 |
| kepler-orbital-mechanics | 同上 | 0 / 0 | 需要独立问题设计与资源映射 |
| momentum-collisions | 同上 | 0 / 0 | 需要独立问题设计与资源映射 |

## 本轮公开一级来源核验

实际 GET 六个 MIT OCW 课程页均 HTTP 200，页中含精确 YouTube embed ID；对应 publisher English caption 的 GET 也均 HTTP 200。检查了标题/导航标题、原课程英文转录材料和概念相关性。语言依据不是视频标题：使用发布方标为 `srclang=en` 的课程转录；未收听完整音轨，未验证地区可播性。二分查找资料为效率课程中的相关部分，哈希资料包含 linear probing / load factor；不捏造章节时间戳。长课程片段仍需人工教学适配。

仅在内存阅读公开转录文本核对概念；不把字幕全文、视频或音频复制入仓库，不下载/rehost版权媒体。网络核验日志元数据位于 `/tmp/physics-cs-video-public-metadata.json`，下列来源可独立复查。

### mit-quicksort

- YouTube ID：`vK_q-C-kXhs`；[canonical](https://www.youtube.com/watch?v=vK_q-C-kXhs)。
- [发布方课程页](https://ocw.mit.edu/courses/6-046j-introduction-to-algorithms-sma-5503-fall-2005/resources/lecture-4-quicksort-randomized-algorithms/)：HTTP 200，精确嵌入 ID 匹配。
- [发布方 English captions](https://ocw.mit.edu/courses/6-046j-introduction-to-algorithms-sma-5503-fall-2005/ae595d22ac305c81b15ef9f4a8fe50ef_vK_q-C-kXhs.vtt)：HTTP 200；SHA-256 `4150aea57ed9806a75abbb6292e60c4aedab92a3cf6fc3b27d8cd30732600fe0`。
- review=`human_review_required`，humanReview=`pending`，instructionalReview=`metadata_topic_match`，playback=`not_tested`。不存在虚构审批人、评分或热度。

### mit-heap-sort

- YouTube ID：`B7hVxCmfPtM`；[canonical](https://www.youtube.com/watch?v=B7hVxCmfPtM)。
- [发布方课程页](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-4-heaps-and-heap-sort/)：HTTP 200，精确嵌入 ID 匹配。
- [发布方 English captions](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/4f81dd26f998521081cc5276aeddfc4d_B7hVxCmfPtM.vtt)：HTTP 200；SHA-256 `56d6e0ef2c1de230261b85fb29acc59da88d1421a749b0a8023f554824705944`。
- review=`human_review_required`，humanReview=`pending`，instructionalReview=`metadata_topic_match`，playback=`not_tested`。不存在虚构审批人、评分或热度。

### mit-bst

- YouTube ID：`9Jry5-82I68`；[canonical](https://www.youtube.com/watch?v=9Jry5-82I68)。
- [发布方课程页](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-5-binary-search-trees-bst-sort/)：HTTP 200，精确嵌入 ID 匹配。
- [发布方 English captions](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/ddc95d983ff2538c8a3f2b176023cf89_9Jry5-82I68.vtt)：HTTP 200；SHA-256 `2dad318301a3601d57ce2a9321cc0957a951199ad1c27625c36d9eece60ea5de`。
- review=`human_review_required`，humanReview=`pending`，instructionalReview=`metadata_topic_match`，playback=`not_tested`。不存在虚构审批人、评分或热度。

### mit-caches

- YouTube ID：`TV6AtNbmLBE`；[canonical](https://www.youtube.com/watch?v=TV6AtNbmLBE)。
- [发布方课程页](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c14/c14s2/c14s2v6/)：HTTP 200，精确嵌入 ID 匹配。
- [发布方 English captions](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/59ad4a33930c59e7b970bba1a00f4864_TV6AtNbmLBE.vtt)：HTTP 200；SHA-256 `2378bcfb6e9c5e8f454749640bcf9c453a72f861d89c48ead8be3b83a2160286`。
- review=`human_review_required`，humanReview=`pending`，instructionalReview=`metadata_topic_match`，playback=`not_tested`。不存在虚构审批人、评分或热度。

### mit-binary-search

- YouTube ID：`7lQXYl_L28w`；[canonical](https://www.youtube.com/watch?v=7lQXYl_L28w)。
- [发布方课程页](https://ocw.mit.edu/courses/6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/resources/lecture-11-understanding-program-efficiency-part-2/)：HTTP 200，精确嵌入 ID 匹配。
- [发布方 English captions](https://ocw.mit.edu/courses/6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/aa2f1860d51a521b8a91c8e39b3330a8_7lQXYl_L28w.vtt)：HTTP 200；SHA-256 `7d5dc8f6c0a6b333c895ecf5d78edd9f70d8df1e7546399b77e51811ac612525`。
- review=`human_review_required`，humanReview=`pending`，instructionalReview=`metadata_topic_match`，playback=`not_tested`。不存在虚构审批人、评分或热度。

### mit-hashing

- YouTube ID：`rvdJDijO2Ro`；[canonical](https://www.youtube.com/watch?v=rvdJDijO2Ro)。
- [发布方课程页](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-10-open-addressing-cryptographic-hashing/)：HTTP 200，精确嵌入 ID 匹配。
- [发布方 English captions](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/447689ac8fec5e338ad018d2bd1148e3_rvdJDijO2Ro.vtt)：HTTP 200；SHA-256 `caf4dc5bd0463d1450dc9e070f0f9400825fc6baa8e8b5fb96913e7590303da7`。
- review=`human_review_required`，humanReview=`pending`，instructionalReview=`metadata_topic_match`，playback=`not_tested`。不存在虚构审批人、评分或热度。

## 候选队列与解除阻塞

| 队列 | 所需材料 | 当前状态 / 下步 |
|---|---|---|
| Mandarin电场、SHM、五种算法 | 正版公开Bilibili/YouTube canonical ID、发布者、可核验中文原声/转录、内容关联 | 尚无通过本轮语言/来源核验的候选；不填写猜测ID。后续人工公开资料核查，不启用付费搜索 |
| EN SHM | 明确胡克模型和恢复加速度；可选质量周期扩展 | 尚未加入任何未核验视频；保持空态 |
| EN/中文 CPU、指令、存储、栈/堆 | 与已有教学抽象匹配、解释抽象限制的可信材料 | 缓存视频只作部分内存层级补充，不充当全部硬件资料 |
| 非电场的五个 Physics 引擎 | 正式概念/问题/答案及资源元数据 | 没有新增题目或模型；需后续教学内容范围批准/规划 |
| 所有12条目录教学审核 | 真实审核者、双语适配、科学/算法准确性、年龄与课程难度、片段定位 | 无人工审批记录。自动测试/primary metadata不能替代审核 |
| 真实播放 | 用户明确操作、目标地区/网络中的实际连续视频帧 | 本轮仅Mock播放器边界；真实播放/大陆网络/物理移动设备均未验证 |

因此本轮严格中文体验是“分析可用、诚实空态、可主动跨语言”，不是“已具备中文推荐覆盖”。没有真实来源时宁可部分交付。旧Math中文函数变换条目仍存在，但不跨概念推荐给Physics/CS来填补数字。
