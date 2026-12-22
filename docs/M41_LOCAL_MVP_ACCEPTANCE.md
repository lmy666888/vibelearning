# M4.1 本地 MVP 验收

日期：2026-11-02，America/New_York。

## Executive summary

已实现现有共享 Panel 内的完整本地闭环：真实原错题→本地诊断→可选原视频/概念复习→不同例子的针对题→真实新答案→证据反馈→迁移/重试/返回。三个学科同引擎，十个固定双语题；不调用 live AI、不执行学生代码、不改变原课程完成判据。

结果：612 Vitest、299 三浏览器 E2E 通过（31跳过），typecheck/build通过；外围独立验证结果记录于下。不把观看视频或一次答对当作永久掌握，也不建立视频导致改善的因果关系。

## 确切启动命令

无需安装依赖或配置凭据：

```bash
cd /Users/mingyi/Projects/vibelearning-ai
python3 scripts/start_local_mvp.py --check
python3 scripts/start_local_mvp.py --backend-port 8001 --frontend-port 5175
```

选择空闲端口；不要终止现有其他服务。既有脚本关闭 dotenv/liveAI/官方执行。打开 `http://127.0.0.1:5175/?demo=local&lab=math&topic=math-derivatives`，使用独立测试浏览器 profile，避免覆盖自己的课程进度。英/中文均支持，下面使用英文控件名。

## 主验收：Math Derivatives

1. Guided lesson→3. Predict，选原课程正确答案2，Check answer，Continue lesson。
2. Use lesson setup，h改0.5，Record observation，Continue lesson。
3. Load practice baseline，h改0.01。真实 Math 显示割线2.01、解析导数2。
4. 理解题故意选原错项 Exactly 2 for this finite h，Check answer。
5. Open learning analysis & videos→Analyze My Learning，检查有限割线/解析导数假设及源证据。
6. 视频可选，可查看既有 3Blue1Brown 推荐；不需要加载或看完视频。点击 Check My Understanding。
7. 新题 x²,a=2,h=.5：先选错误(4,4)，Submit reassessment answer。反馈显示本次错误，建议复习。
8. 明确 Retry this question，选(4.5,4)，提交。显示“可能改善”，保留错误历史，不称掌握。
9. Try transfer question：新函数x³,a=1,h=1，选(7,3)，提交。显示两不同题最新正确的较强短期证据，并保留先前混合历史。
10. Inspect evidence trail 可看到三次提交及版本、选项/结果/时间；原错误没有被覆写。
11. Exit reassessment and return，h仍.01，原课程理解题错误选项、progress/workspace/evidence原文未变。重新打开Panel，无需凭空新诊断就可恢复旧session，手动Resume。

中文对照：“检验我的理解→提交再评估答案→重试此题→尝试迁移题→退出再评估并返回”。移动端可用键盘提交；单选、提交状态、选择与尝试在语言切换/刷新/跨Lab导航后保留。

## 次级验收

Physics：现有负电荷题选+0.4沿场，分析后开始同一再评估；新题 −3nC/2mg/+400 应选−.6。测试中真实模拟持续运行，答题后暂停并比较返回前后的时间。

CS：现有反链表预测误选保存prev，分析后开始新概念题，选保留原B.next=C。打开原编辑器写入测试草稿，答题不执行任何学生代码；返回草稿保持。

## 实际修改清单（相对于本轮466文件哈希基线）

修改4文件：

- frontend/src/intelligence/Panel.tsx：共享区域接入，现有资源标题焦点入口。
- frontend/src/intelligence/intelligence.css：局部再评估布局、触控/焦点及深色表单对比度。
- frontend/src/i18n/locales/en/intelligence.json
- frontend/src/i18n/locales/zh-CN/intelligence.json

新增7代码/测试文件：

- frontend/src/intelligence/reassessmentItems.ts
- frontend/src/intelligence/reassessment.ts
- frontend/src/intelligence/learningFeedback.ts
- frontend/src/intelligence/ReassessmentArea.tsx
- frontend/src/intelligence/reassessment.test.ts
- frontend/src/intelligence/reassessment.integration.test.tsx
- frontend/e2e/reassessment.spec.ts

新增5文档：本报告、M41_ADAPTIVE_FEEDBACK_ARCHITECTURE.md、M41_REASSESSMENT_CONTRACT.md、M41_FEEDBACK_AND_NEXT_ACTION_RULES.md、development/2026-11-02-m41-adaptive-feedback.md。

旧脏工作区有大量此前未提交内容，整个 git status/diff 不代表本轮修改；不覆盖或归功为本轮实现。

## 测试与安全验证日志

|命令/检查|本轮实际结果|日志/说明|
|---|---|---|
|frontend: npm run typecheck|通过，exit0|/tmp/m41-typecheck.log|
|npm test -- --reporter=dot|612 passed，38 files，0 failed；比567增加45项|/tmp/m41-vitest.log|
|npm run build|通过，exit0；大chunk警告保留|/tmp/m41-build.log|
|LOCAL_MVP_BACKEND_URL=http://127.0.0.1:8001 npx playwright test e2e/reassessment.spec.ts --output=/tmp/m41-first-browser|15 passed，0 failed，三浏览器|/tmp/m41-first-browser.log|
|同backendURL，npx playwright test --output=/tmp/m41-regression|296 passed，31 skipped，0 failed，Chromium/Firefox/WebKit|/tmp/m41-regression.log|
|M40_REAL_VIDEO=1 同backendURL，npx playwright test e2e/intelligence-online.spec.ts --project=chromium --headed --output=/tmp/m41-real-video|1 passed，0 failed；媒体0.407487→5.426001（+5.018514秒），帧17→168，卸载通过|/tmp/m41-real-video.log；独立于M41必需离线流程|
|M24_REAL_COMPARISON=1 同backendURL，npx playwright test e2e/practice.spec.ts e2e/journey.spec.ts --project=chromium --output=/tmp/m41-real-python|13 passed，0 failed；首轮6 passed/7 failed（来源端口不匹配403）|/tmp/m41-real-python-correct-origin.log；真实Pyodide/本地公共比较，故障场景明确mock|
|GET /api/v2/cs/capabilities|executionEnabled=false/configured=false/isolationAttested=false/ready=false|实际本地响应，无真实Judge|
|源文件 SHA256|466原文件中462保持不变，仅4个预期Panel/样式/语言文件变化，新增12文件|项目外 preservation.json|
|常见key/token/private-key模式扫描|本轮16个安全源/文档未命中|仅本轮安全源/文档，不读env；非完整安全认证|
|git diff --check|通过|只读检查|
|backend pytest/validate_science/evaluate_ai|本轮Not Executed：后端/计算引擎/依赖均未改|旧报告748等数量不冒充本轮结果；题库公式/单位/引用有本轮独立单元检查|

首轮集成测试写错 act 导入，并误用 Playwright 的 exact 参数到 Testing Library，得到600通过/9失败和类型报错；修正测试代码后609全部通过，未修改原断言。截图审查发现标签/禁用选项对比度不足及恢复提示不准确，已作局部修正后重新执行完整检查。没有隐藏这些中间失败。

31 skipped 包括真实private Judge缺失、Python练习只支持已验证的Chromium、在线视频默认opt-in等；不计作通过或说成实际未运行能力已验证。正式官方Judge仍关闭，浏览器结果不是正式判题。

## 截图

- /tmp/m41-derivatives-feedback.png：真实导数课错→对→迁移反馈及保留轨迹。
- /tmp/m41-chinese-mobile.png：390px中文恢复状态、选择及早期正向反馈。

这些是实际UI结果，不是设计稿；视频持续播放只由单独的采样测试说明，不靠截图推断。

## 存储、兼容和安全

新 session key version1，最多20个会话/每题3次/会话6次、30天、64KiB；原 evidence v1、progress v2、Math workspace、Physics状态、CS草稿均保持。未知/损坏版本保留并锁定；显式重置只删除再评估记录。配额失败提示仅内存；刷新可丢失。另一标签写入同版本内容也触发冲突保护，不静默覆盖；没有实时合并或账户同步。

原证据仅引用ID。原证据被明确删除/到期后历史attempt仍可读，但反馈insufficient且不许新提交，不伪造原错误。选择option不是attempt，只有实际提交才追加结果。没有视频观看日志、PII、原代码、外部分析SDK或心理特征收集。

原 Math/Physics/AI Tutor、Judge readiness、Pyodide iframe/Worker、安全策略、VideoArea/resources/官方播放器及依赖锁文件均未修改。本轮主E2E断言无第三方请求、无执行/AI调用，视频完全可选。没有依赖安装、付费请求、云资源或部署，没有Git commit/push/merge/reset/clean/stash。

## 已知限制与下一阶段建议（不执行）

每误解只有2个本地固定题、无随机题库或长期记忆模型，重复接触可能提高分数但不构成独立掌握证据；两题答对只支持短期信号。人工教学质量审核尚未独立完成；题目答案在客户端可见，不适合可信考试。

来源到期/清除会限制旧会话继续答题；旧未知题版本不会自动迁移。存储容量/禁用/多标签限制明确存在；无账户、同步、长期因果或视频完成追踪。未实现跨会话掌握聚合、遗忘曲线、自动路径或实时AI。

建议下一步先讨论题库教学审核、延迟再测和学习结果的验证设计；若讨论M4.2联网搜索，必须单独界定来源/成本/隐私与授权，当前不启动。当前交付无待授权变更；安全策略或依赖变化仍需另行批准。

### 外围 Python 比较测试的环境复核

首轮13项为6通过/7失败：零费用启动脚本只批准它自己启动的前端5175，而Playwright来自5174，POST /api/v2/cs/practice/compare 被来源校验以403拒绝。Python本身已输出，但缺少可接受的本地比较结果；不能把它算通过或改为mock。

保留首轮 /tmp/m41-real-python.log 与 /tmp/m41-real-python 输出。随后停止仅本轮启动的controller，在项目外安全源码副本（不含.env/凭据）启动测试FastAPI，只设置该临时进程允许Origin=http://127.0.0.1:5174、dotenv关闭、LLM空；没有改项目配置或放宽CSP/沙箱。最终 /tmp/m41-real-python-correct-origin.log 为13 passed/0 failed，比较请求200，官方Judge依旧禁用。

如果需要自己复现真实本地比较，请勿使用只批准5175的服务测试5174。可在独立终端用如下仅测试进程配置（原.env不改、dotenv关闭），再运行上表的Playwright命令并改backendURL端口8002：

```bash
cd /Users/mingyi/Projects/vibelearning-ai/backend
env -i PATH="$PATH" PYTHON_DOTENV_DISABLED=1 LLM_API_KEY= LLM_MODEL= FRONTEND_ORIGINS=http://127.0.0.1:5174 .venv/bin/python -B -m uvicorn app.main:app --host 127.0.0.1 --port 8002
```

本次实际执行使用项目外副本与8001；上面是等效复现方式。只在空闲loopback端口操作，Ctrl+C仅停止自己启动的测试进程。

最终内存分支审查：修复storage读取失败路径未先裁剪sessions的问题，把计数/保留期/字节验证统一提前，禁用存储也保持20会话边界；新增该测试与同题先对后错的conflicting测试，Vitest从609增至611。为此再次执行最终完整三浏览器回归，结果见下。没有修改CSP或原证据/进度契约。

反馈反例审查新增：针对题最新仍错误、但另一迁移题答对，不应只称可能改善；新增测试先得到35通过/1失败（/tmp/m41-conflict-review.log），证实该边界，随后做最小conflicting分支修正并重跑最终检查。原错误不被迁移题覆盖。

最终受审反馈分支：一题最新错误与另一题最新正确并存时为conflicting/review；新增浏览器反例不mock数学或评估器。单元最终612通过（38文件），初次反例失败保留。最终整套浏览器日志为/tmp/m41-release-check.log，结果完成后记录。

最终完整版本：`LOCAL_MVP_BACKEND_URL=http://127.0.0.1:8001 npx playwright test --output=/tmp/m41-release-check` → **299 passed /31 skipped /0 failed**（/tmp/m41-release-check.log），含M41六场景×三浏览器=18项。之前两轮完整回归为296通过，是新增冲突浏览器案例前的真实结果。

完整回归后仅收紧物理时钟测试，比较答题前后时钟增长、暂停后返回保持；无业务改动。最终三浏览器补充结果见/tmp/m41-physics-continuity-final.log。

最终补充物理连续性：3 passed /0 failed（Chromium/Firefox/WebKit），严格比较答题前后真实时钟增长，暂停后返回一致；/tmp/m41-physics-continuity-final.log。最终typecheck再次通过。清理仅停止本轮测试服务；原有其他服务不动。
