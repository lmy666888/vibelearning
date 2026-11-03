# 2026-11-03 — M4.4 Platform Consolidation

实施：2026-11-02；最终验收：2026-11-03，America/New_York。仅本地代码/测试/文档；明确不自动commit/push、不启用AI或Judge、不建iOS/新课程。

## 目标和实际功能

核对Git与原四份架构和M41–M43现状，建立本轮测试基线；盘点5概念/6视频；补教育review状态、两处有依据的文字澄清、审核队列/资源治理与UI提示；分离单源Lab metadata与Web binding；复用并补portable session/resource contracts；验证三Lab完整长链，交付未来iOS切片与缺口。

## 文件与架构决定

21既有修改、33新增，完整路径见 [M44 Acceptance](../M44_ACCEPTANCE.md)。不强制目录同构、不新增万能引擎/进度store；原LESSONS仅移纯常量并兼容re-export；原Lab/Topic/Concept/problem IDs保持；旧labs facade保留。纯数据和UI/DOM/iframe/Worker明确分开，资源/助教可用性不升级评分authority。

## 实际验证与结果

基线800 Vitest、903 Pytest/27skip/1deselect、metadata另1、374三浏览器/31skip、179安全专项，TS/build与6实验704科学样本通过。最终868 Vitest/0fail/0skip、903 Pytest/27skip/1deselect+另1、389三浏览器/31skip/0fail、179专项通过，TS/build通过；科学JSON与基线一致。真实官方视频另1通过，+5.023731s、frames15→164，console errors2非阻断；无Gemini。精确命令/全部失败与环境限制见 [测试结果](../M44_TEST_RESULTS.md)。

## 问题、修正与限制

修正新测试Mock边界和decoder错误拒绝数字资源ID，保留断言和旧ID；解决数组unknown类型。第一次E2E因相对路径写入失败未执行，改绝对路径。没有修改任何权威评分或原课程题目。5讲解只自动核验示例、6资源人工审核待完成；来源metadata仍历史记录，难度/时长未知。诊断再评估依赖真实特定错误，不能凭提问产生。

## 性能和下一步

lazy依赖环13模块→0，cold preview不eager加载其他workspace/Monaco；总JS+7521 bytes/gzip+890，main因公共runtime合并增大，不能按单chunk冒充性能改善。Profiler观察到跨课evidence可额外重渲染，未贸然加cache。建议先人工审查内容，再跨语言契约一致性，再单独批准Math derivatives native离线切片；身份/sync/AI/Judge/部署仍独立gate。

## Git / 安全

本轮HEAD保持 `e6d6f354d413245204d1274a8185e754d80c1ff1`，分支 `feat/release-hardening-scientific-qa`。未stage/commit/push/merge/rebase/reset/部署，原14截图hash保持。没有读取真实env/key、安装依赖、放开CSP、调用外部模型、启动真实Judge或基础设施。后端/原评分/数值/依赖保持SHA。只停止本轮自有loopback测试服务；不影响用户服务。

本轮不产生新的Git commit hash；前置ad4ab02/e6d6f35已核对，本日志不编造历史活动或测试结果。
