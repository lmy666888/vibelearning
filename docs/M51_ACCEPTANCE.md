# M5.1 课程深度与 UX Hardening 验收入口

开发日期：2026-11-06，America/New_York。状态：本地实现与全量回归完成；设备/读屏/教师审核及Live Gemini仍待验证。

## A–B 基线与审计

Git基线`1110cb0b6d9de3c838144fcde39008588ed10781`，分支`feat/release-hardening-scientific-qa`。初始仅有用户的14张未跟踪截图，本轮不加入提交。修改前Vitest1264通过，生产build通过。全47活动的目标、先修、公式/模型、预测/探索/练习、解释、证据/恢复、资源、语言/可访问性/移动限制见 [CURRICULUM_AUDIT](M51_CURRICULUM_AUDIT.md)；原始80项布局＋4项缩放代理见 [UX_DEFECT_REPRODUCTION](M51_UX_DEFECT_REPRODUCTION.md)。

## C–G 教学实现

[CURRICULUM_EXPANSION](M51_CURRICULUM_EXPANSION.md)描述十二教学维度如何嵌入唯一七阶段。21个显式手工课例，47活动ID、原评估owner、进度schema与94参考题保留：

- [数学4课](M51_MATH.md)：向量投影、多元微分、Bayes、约束优化。
- [物理3课](M51_PHYSICS.md)：电荷符号/SI、SHM能量周期、双缝近似。
- [CS4课](M51_CS.md)：虚拟内存、系统调用、GC、哈希探测。
- [ML全部10课](M51_ML.md)：先修、中间计算、例题、探索、常见误区和迁移案例。

其他26活动未冒充完成同等深度；没有新增动态课程、任意代码、模型或未验证科学功能。

## H–I 学习UX与Twin

[LEARNING_EXPERIENCE](M51_LEARNING_EXPERIENCE.md)、[UX_AUDIT](M51_UX_AUDIT.md)、[DIGITAL_TWIN](M51_DIGITAL_TWIN.md)：同页导航/Back/Forward、本地复习、当前模块/课例；播放独立于可视化tab；桌面主要说明与模型并排，移动/低高视口切换。三处3D共享聚焦＋Control滚轮、按钮和显式touch模式。视图切换保留renderer/相机/原步骤/速度，保持单一权威时间线。

普通wheel应滚页面；先聚焦canvas后Control+wheel控制模型，原生页面缩放需要移开canvas焦点。该显式焦点要求用于降低触控板合成Ctrl与页面缩放冲突，不宣称能够完美识别操作系统手势。

## J–L AI、教学QA与资源

[AI_RELIABILITY](M51_AI_RELIABILITY.md)：本轮0真实Gemini请求；未解决Live可用性。新增安全阶段诊断与10个离线失败测试，不改变公开API错误合同或预算/授权安全门。本地deterministic最高级hint改用固定推导，不诊断学生误解。

[EDUCATIONAL_QA](M51_EDUCATIONAL_QA.md)：四Lab代表场景、原数值权威、21独立迁移参考和人工清单。没有实证学习增益声明。[RESOURCE_REVIEW](M51_RESOURCE_REVIEW.md)：新增2条真实一手阅读链接，累计12；严格语言选择、人工适配待审，未新增/自动激活视频。

## M–N 性能与测试

[PERFORMANCE](M51_PERFORMANCE.md)：受控旧/新Surface组件5次参数更新，canvas重建5→0；12次同页切换保留document；内存增长和大包警告如实记录。不是生产速度/内存认证。[TEST_RESULTS](M51_TEST_RESULTS.md)记录最终实际测试；仅该文件的最终结果为验收依据。

## O–Q 本地提交、限制与下一步

源码提交：`5bc2e52045ba240c9f720ef21a026904f29af2a6`。本文档与验证证据另作本地文档提交，其SHA请查Git日志。只按显式文件allowlist提交，无push/merge/rebase/reset/部署。依赖与lockfiles、原科学引擎与用户截图保持；保留Judge关闭和AI审批边界。

[REMAINING_BLOCKERS](M51_REMAINING_BLOCKERS.md)列出设备/读屏/教师审核、LiveGemini、剩余课程深度、大包与长会话测试等限制。推荐先由用户按QA清单验收真实学习体验，再决定M5.2深化选课、单独AI诊断授权和性能投入，不自动启动下一阶段。

附件在Scenario3的Expected处截断；本轮以可见§0–14、Scenario1–2及§4的Control缩放定义准备验收，没有假设看不到的后续要求。

## 最终本地验证摘要

Vitest1289通过；Pytest1081通过/27跳过；Playwright770通过/31跳过（Chromium264/3，Firefox253/14，WebKit253/14）；704项科学参考、TypeScript和build通过。零最终失败。各跳过与大包/上游弃用警告见TEST_RESULTS。

## 用户验收入口

已保留一个只绑定本机的当前源码Vite入口：http://127.0.0.1:5183/?demo=local&lab=cs&course=computer-hardware 。配套FastAPI Mock为127.0.0.1:18098，来自不含.env的安全源码副本；只支持本地deterministic/明确HTTP Mock，没有真实Gemini或官方Judge。健康检查200、Judge executionEnabled=false、Live session=503/LIVE_DEV_DISABLED已核实。原5173/5181等已有服务未替换。临时测试用18089与组件基准5182已停止。

打开Free exploration→Physical hardware view，然后按EDUCATIONAL_QA清单验收。服务为本地开发进程，退出会话或重启电脑后需按既有本地Mock启动流程重新启动；不是部署。
