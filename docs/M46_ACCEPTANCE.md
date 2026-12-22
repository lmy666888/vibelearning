# M4.6 Local Acceptance — AI-Native Computer Digital Twin

2026-11-03，America/New_York。对应最新 Digital Twin 附件；不是此前同名 Production Beta 任务的基础设施验收。本轮仅本地代码/测试/文档及明确 allowlist 提交，不 push/deploy，不激活真实 Provider。

## A. Git 与交付边界

分支 `feat/release-hardening-scientific-qa`；M44 `7a676f7b2ca4c02e44f5d5dc884c5d10f6bae21d`，M45 `4d7967709d1482654b087e18f154a8b8f099a04c`，本轮起点 `c8300a8cfd228101a305c3086fc8af47750e7e0d`。先前 0f9a61b/c8300a8 的持久化基础提交保留，未重写；本地已有未提交 Beta/审核/基准工作与 14 张历史截图保留。

用户单独批准 three@0.187.0、@types/three@0.187.0 及提案列明的 6 个间接依赖。安装 `--ignore-scripts`，lockfile 只新增这 8 包、其他已装包不变；许可文本随源码提供。本轮不读取任何 API Key 或 token。

候选独立快照验证：TypeScript、1072 Vitest /64 files、production build 通过；工作树测试另有原未提交的 34 项，因此不能混淆两个计数。

本轮提交明确排除原 App/Landing/analytics consent、离线 reviewer package、beta E2E、旧基准脚本与截图。PhysicsLab 与旧 pointer-capture 修复有同文件重叠，使用只包含本轮模块入口的 index 内容提交，旧修复留在工作区；不覆盖用户工作。最终提交 SHA 以交付消息和 `git log` 为准。

## B–D. Digital Twin / 3D / 虚拟桌面与时间线

CS 内显式入口“3D Computer Digital Twin”，可直接 `/?demo=local&lab=cs&activity=computer-twin`。Algorithm Explorer 提供有界输入、原子新 trace、播放/暂停/前后/seek/reset/speed、数组/伪代码/栈/逻辑内存/寄存器/缓存/流的单 snapshot 视图。

真实 Three.js 场景有 18 个稳定组件、20 条定向类型连接、局部生成几何、raycast、OrbitControls/键盘、组件/路径检查、爆炸/透明/隔离/重置/全屏；移动 4 tabs，同一 store。数据流来自语义事件，不是随机装饰。无 WebGL 时原时间线/状态/学习面板保留。模型不是实际硬件遥测；无 OS/真实 ISA/多核/性能测量。

## E. 算法覆盖

Quick Sort 为主场景：末 pivot、分区/交换/递归帧、逻辑读写/cache 与显示。HeapSort、BinarySearch、未平衡 BST 插入搜索、17-slot 线性探测 Hash Table 共用 trace/context/预测/review。树/堆有结构图，hash 有槽位高亮。理论复杂度曲线与实际模型计数分开，不冒称 CPU benchmark。P1 未开始。详见 ALGORITHM_COVERAGE。

## F–G. Tutor 与学习回顾

跨 Lab `LearningContext v1` 最小化投影，事实、step/run revision、selection、locale 和有界事件；原 5 topic schema 不放宽。新面板提供 local-deterministic 与显式 preview/approve 的真实 FastAPI HTTP Mock，真实 Gemini 仍禁用。旧请求取消/旧答案标签和输出 ID/权限验证有测试。

复用原 Learning Loop 状态机扩展新活动的解释/资源/练习入口；旧原题/reassessment/source/评分仍由原模块拥有，不为新活动伪造资格。过程回顾只读原来源 + 新活动局部观察，区分事实/解释/未知与 local practice，不授予 mastery。新动作仅当前 document；长期/跨设备/生成式复盘尚未实现。

## H. 语言与视频

默认严格 en/zh-CN；中文无同语言资源就诚实空态。用户显式 opt-in 后才显示原跨语言视频。共享目录/URL/审核/播放器边界保留，0 人工教学批准；新增活动没有新造视频。外部 adapter 有明确 disabled/空结果接口，无 live transport。缓存有界，按概念/语言/同意隔离。实际地区可达性/新课程人工资源审核未验证。

## I–J. 科学扩展

Math：单位圆与 sin/cos 投影，复用原函数 core；Physics：理想无阻尼 mass–spring 解析 SHM 独立小模块。均有双语假设/单位/有效域、互动、引导、局部确定性练习、context/review/语言资源空态与 correctness tests。旧 6 Physics engine 和原 Math core 未修改。其他候选课程不冒称已实现，原题库与长期进度未扩张。

## K–M. API / 性能 / 安全

新增 `/api/assistant/context-preview`、`context-grant`、`context-explain` 复用已有 session/CSRF/consent/admission。无生产身份或新计费 authority；真实预算为零，Mock 单进程限额不能视为公网保障。

Scene gzip 140.28 kB，独立懒加载。生产 preview 本机样本：seek p95 8.56ms，暂停 rAF=0，几何=3；12 往返 DOM/listener 预热后稳定，heap 仍增长。390px 无页面横向溢出；不是实体手机 FPS 或无泄漏保证。详见 PERFORMANCE。

未改旧 Gemini/Judge/科学核心/部署权限，未新增外部网络资产或 tracking。已验证的 mock 不能证明 live Gemini；静态元数据不能证明视频教学效果；本地输入/证据不构成可信考试。人工内容/真机/生产安全继续阻断公开发布。

## N. 测试

工作树完整 Vitest 1106 passed；TS/build passed；隔离 Pytest 960 passed /27 skipped /1 deselected，原 Git metadata 另 1 passed；安全子集 213 passed；原 science 6 experiments /704 samples passed。全三浏览器 476 passed /31 skipped /0 failed，最后补强后专项 54 passed；提交快照验证记录在 TEST_RESULTS。失败/skip/未执行与性能限制均明列。

## O–Q. 状态与后续

|能力|状态|
|---|---|
|真实 3D、主 Quick Sort/同步 timeline、基础 P0 参考模型、两项科学小活动|本地实现与自动化验证；非人工教学批准或生产硬件仿真|
|新上下文 HTTP Tutor|真实本地 HTTP Mock；不是 Gemini|
|旧 AI/正式 Judge/第三方 analytics|继续 disabled|
|视频来源|既有真实 curated catalog；外部 search disabled|
|生产身份/共享配额/云持久化/公网运行|本任务未部署，仍有独立审批/验证门槛|
|P1、其他科学课程、长期新活动进度、完整个性化生成式复盘|未实现|

建议下一阶段先安排教学内容与模型简化的人工审阅、低端设备/真实 GPU 内存与可访问性验证，补新概念的真实同语言资源；在此基础上再单独审批真实 Gemini、合法搜索 API 和共享预算 authority。不要把本地教育模型直接作为生产 SaaS/考试系统上线。
