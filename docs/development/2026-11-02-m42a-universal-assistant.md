# 2026-11-02 — M4.2A Universal Learning Assistant

## 目标

在不激活任何实时 LLM 或搜索的前提下，为 Math/Physics/CS 增加同一双语本地学习助手，保持M4.1/4.1.1课程、判题、安全与存储边界。

## 实施与审查

审查了Lab注册、lazy contracts、原Journey/reassessment、知识/误解目录、curated provider/VideoArea、原TutorContract、旧API与存储职责。用项目外438个安全源/文档SHA256基线保护既有工作树；不把历史未提交内容混入本轮修改清单。

实现共享可关闭浮层，5个既有concept的中英文有限词汇匹配、概念讲解条目与稳定ID，显式unsupported/clarification。捕获冻结的8KiB白名单快照；Math导数/电场当前数值复用原引擎。资源与再评估都复用既有实现；课程跳转不改变正确性或自动完成课程；打开助手不写掌握证据。

4个旧源文件修改、7个新源/测试文件和6个文档，完整列表见 `docs/M42A_ACCEPTANCE.md`。没有后端、引擎、旧测试断言、依赖声明、锁文件、CSP、iframe属性、storage schema或执行安全门改动。

## 中间失败与修正

1. TutorProviderContract 初版交叉签名使结果被推导为旧TutorResponse；改成向后兼容泛型，typecheck通过。
2. 新单测文本定位重复（concept与快照均包含ID）：改成限定answer节点断言；原断言不放宽。
3. 新E2E猜错原中文再评估名称：首轮12pass/3fail，修正为既有“针对性再评估”。
4. 首次后端临时副本缺deploy审查夹具，20fail/728pass；补齐现有非敏感夹具后，测试进程的PYTHON_DOTENV_DISABLED又影响2项合成dotenv测试。改为在不含.env的安全副本中不设置此开关（真实服务仍禁dotenv），最终748pass/27skip/1deselect。
5. 8001被现有服务占用；新服务启动拒绝，未结束原服务。中止本轮已启动的首个浏览器进程（22pass/2interrupted/330notrun），另用18042安全副本重跑。
6. 完整首轮315pass/8fail/31skip：6个CS平板几何检查因新增入口挤占高度失败，另有Firefox画布拖动与WebKit旧Judge交互失败。把入口/面板改成不占实验流的固定浮层，不修改原几何测试标准；最终复验结果见下。
7. 一次误从根目录执行npx，自动下载playwright@1.64.1到npm临时缓存，并因不同测试实例报错退出，没有有效测试；未改项目依赖/锁文件。后续只使用frontend已有 `./node_modules/.bin/playwright`。这不是经授权的新依赖安装，不能宣称整个过程中完全没有发生工具下载。
8. 一次辅助编辑脚本工作目录为安全副本，FileNotFound退出，随后在原项目正确目录执行，没有修改副本之外的未知文件。

## 测试、结果与封存

实际计数与日志见下方封存记录，不将中间失败算作通过。

## 限制与下一步

只有原5个概念；没有树/堆新增知识，无任意语义问答、对话持久化、网络Provider或学习能力推断。当前数值计算与通用概念例子明确分开。下一步仅讨论M4.2B的显式隐私同意、发送字段、来源审核、预算限流、服务端密钥、独立安全审查和新增依赖审批；本轮不启动。

Git HEAD保留原值；不commit/push/merge/reset/clean/stash/deploy。停止时只结束本轮自有18042后端。

已验证：719 Vitest/42files，typecheck/build通过；108三浏览器专项通过；后端748pass/27skip/1deselect；科学6实验704samples通过。临时后端实际capabilities四项configured/executionEnabled/isolationAttested/ready均false。438基线434未改、4预期修改、13新增、0删除，17本轮源/文档常见secret模式0命中；不等于全仓库完整密钥审计。完整回归/真实视频见下方封存记录。

最终稳定源码完整Playwright：323pass、31skip、0fail（4.2m），日志 `/tmp/m42a-regression-complete.log`。新增助手15个三浏览器案例全部通过；原学习闭环、再评估、几何、画布与旧Judge交互保留。最终Vitest719、typecheck/build再次通过。此前315pass/8fail的结果已由真实布局修复后的全量重跑替代，没有放宽原断言。

独立原M4.0.1官方视频opt-in：1pass，未mock，播放0.330824→5.349678（持续+5.018854s），frames15→160、单iframe navigation、正常卸载。保留第三方console error计数2，不宣称网络永远可用；本轮导数旅程中的iframe仍是生命周期MOCK，已区分。日志 `/tmp/m42a-real-video.log`。

封存：HEAD仍f63a0e647a8d74239a5264b2e47b5f7d8cad2a78，原438源/文档434未变、4预期修改、13新增、0删除；无旧测试断言变化；diff --check通过。本轮专属后端18042停止；原服务保留。停止M4.2A，不开始M4.2B。
