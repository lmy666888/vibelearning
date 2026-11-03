# 2026-10-29 — M2.5 Unified Learning Experience

## 目标

在 M2.4 的本地零新增费用 MVP 上，建立共享学习旅程、两条完整试点、本地进度和跨 Lab 一致体验；保持既有实验、题目、编辑器、AI、国际化与安全门槛。

## 实现及架构决策

- 复用七阶段 LearningJourney 和双语课程内容，在 `demo=local` 显示。普通入口及旧 AI 不改变。
- CS 参考链表操作 → 浏览器 Python → 可信后端公开比较 → 理解检查 → 本地完成。
- Physics 负电荷两组场强的真实参数/播放观察 → 比例问题 → 完成，科学模型无改动。
- 独立严格 v1 localStorage schema；未知版本/损坏保留禁写，显式 reset；不存代码/个人信息；完成与掌握明确分开。
- 模式/阶段/重置 epoch 加源码 revision 阻止过期异步结果误记进度。
- 移动端步骤导航、44px 按钮、键盘答题、步骤标题焦点和状态/错误提示；白色面板正文对比度修正。
- 保留 Pyodide iframe/Worker/CSP，未增加执行 Provider、依赖或网络权限。

## 文件

既有文件只修改 `frontend/src/cs/components/CSWorkspace.tsx`、`frontend/src/cs/practice/PracticePanel.tsx`、`frontend/src/experiments/components/Platform.tsx`、`frontend/src/i18n/locales/en/common.json`、`frontend/src/i18n/locales/zh-CN/common.json`。

新增 `frontend/src/learning/{Journey.tsx,progress.ts,journey.css,journey.test.tsx}`、`frontend/e2e/journey.spec.ts`，以及本日志与三份 `docs/M25_*.md`。详见架构和验收文档。

## 本次实际验证

- TypeScript / production build 通过；保留主 bundle/Monaco 大 chunk 警告。
- Vitest：361 passed（新学习模块 16 项，单元执行/比较使用 Mock）。
- Pytest 无环境文件外部副本：748 passed / 27 skipped / 1 Git 元数据专项 deselected；该专项在原项目只用 Git 元数据补验通过。
- 三浏览器 E2E：242 passed / 28 skipped。
- 最终 Chromium 真实组合：13 passed，确认真实 Pyodide 与真实本地 FastAPI 比较；故意模拟的 CSP/比较故障单独标识。
- 最终 Firefox/WebKit 课程复查：4 passed / 2 skipped。
- 科学验证：6 实验、704 数值检查通过。
- AI 离线：336 案例、48 Mock 输出契约，252 未授权尝试/0 执行；不是 Gemini 效果验证。
- npm 生产依赖审计：0 报告漏洞。
- 本地 capabilities：executionEnabled=false，Judge 未配置/未验证；Official Submit 保持禁用。

首轮后端验证器造成的 3 项环境失败已在不含环境文件的外部测试副本修正并重跑通过；测试 Role 查询类型错误已修正。没有自动修改业务后端来迎合测试。完整失败/重跑记录、命令、跳过原因和临时证据路径见 `docs/M25_LOCAL_MVP_ACCEPTANCE.md`。

## 已知限制

两条固定课程，没有自适应路径/账号/同步。只验证界面与执行契约，不证明学习成效或掌握。CS 列表 I/O 不追踪学生指针执行，不验证实现策略；公开样例不是正式测试。浏览器无硬 RAM 上限，当前只对 Chromium 执行隔离进行验收；真正服务器 Judge 继续阻断。没有 Gemini 实时验证、云部署或辅助技术完整审计。

## 保留与停止点

412 文件指纹基线确认仅 5 个既有前端文件发生本次改动，其余既有更改保留。未读/改真实凭据，未修改依赖/锁文件、科学模型、后端/Judge、安全配置或基础设施。没有新增货币费用、付费调用、主机学生 Python 执行或公开服务。

没有 Git 写操作；基线 HEAD `f63a0e647a8d74239a5264b2e47b5f7d8cad2a78` 不是本次新提交。无本次提交哈希或 PR。保留当前分支和全部未提交工作，完成 M2.5 后停止。后续优先讨论本地小规模可用性试用和教学审阅，不自行启动 M2.6/M3。
