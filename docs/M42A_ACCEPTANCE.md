# M4.2A — Universal Assistant Acceptance

日期：2026-11-02。本地确定性实现，不代表真实 LLM 或不受限语义理解。未开始 M4.2B。

## 启动

```bash
cd /Users/mingyi/Projects/vibelearning-ai
python3 scripts/start_local_mvp.py --check
python3 scripts/start_local_mvp.py --backend-port 8001 --frontend-port 5175
```

端口被占用时选择其他空闲端口，不结束不属于本轮的服务。`demo=local` 保证旧 Physics Tutor 不激活实时 provider；共享助手本身在所有模式下都是纯本地。

## 五条验收旅程

A. `http://127.0.0.1:5175/?demo=local&lab=math&topic=math-derivatives`：设置 h=.01，切中文，打开右下角学习助手，输入“为什么有限割线斜率与导数不同？”。应显示 secant-derivative、secant-reviewed-v1、2.01/2概念例子，以及根据当前模型算出的快照数值（模型不同时不能要求当前数值恒等于例子）。展开资源仍不加载 iframe，明确点击后才载入官方播放器；收起卸载，Math 参数不变。可打开原课程/再评估；没有真实先前错误时不能生成有来源的评分会话。

B. `/?demo=local` 的 Uniform Electric Field：输入“为什么负电荷受力与电场方向相反？”。匹配 charge-direction，讲解 F=qE、a=qE/m、速度和加速度的区别；提交快照仅有 charge/mass/fieldX/Y；当前输出调用原物理引擎。资源不自动播放。

C. `/?demo=local&lab=cs` 的 Reverse Linked List：我的解答→纯文本编辑器写入测试草稿，问“反转链表之前为什么保存 next 指针？”。匹配 saved-successor，解释保存原后继再改指针。上下文没有草稿或输入数组内容，只有算法ID/步骤/节点数。关闭助手回到草稿，内容仍在。

D. 问“法国首都是什么？”：显示本地覆盖限制，不给视频，不发网络问题请求。跨主题或多概念问句要求澄清，不套用当前课程。

E. 提交后立即通过全局导航切换 Lab；旧面板卸载、请求取消，不得在新 Lab 出现旧答复。语言变化取消旧语言请求，清空回答。重复提交只允许一个 in-flight；取消后可再次提问。Escape 关闭并回到入口，键盘可以操作表单、资源与返回按钮。

本轮面板采用固定位置可关闭浮层；收起不占实验页面高度，不改变 CS 原有可视化/代码/控制区几何。展开后内部滚动，不冻结模拟。学习进度、CS sandbox 与官方 Judge 安全门保留。

## 自动测试与复现

- `frontend`: `npm run typecheck`; `npm test -- --reporter=dot`; `npm run build`。
- 已有本地依赖运行 E2E：`LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18042 ./node_modules/.bin/playwright test --output=/tmp/m42a-regression-final`，从 frontend 目录执行。18042是本轮不含凭据的临时 ASGI 副本；Origin 显式允许5174。
- 后端、科学检查使用项目外源副本、原已有 venv、不复制 .env；`python -B -m pytest -p no:cacheprovider -q -k 'not test_backend_env_is_ignored_and_not_tracked'`；`python -B scripts/validate_science.py --output=/tmp/m42a-science.json`。缺失 Git 元数据的1项单独在原仓库验证 ignored/untracked，不读内容。
- opt-in 原官方视频测试另列；生命周期 MOCK 测试不能代替真实播放。

## 本轮修改清单

修改4个现有源文件：

- `frontend/src/platform/tutor.ts`：向后兼容的结果类型和泛型 ProviderContract。
- `frontend/src/math/components/MathLab.tsx`：传入当前 Math 参数白名单。
- `frontend/src/experiments/components/Platform.tsx`：仅匀强电场映射与参数投影。
- `frontend/src/cs/components/CSWorkspace.tsx`：仅链表主题映射和元数据投影，不传草稿。

新增助手6文件：`frontend/src/assistant/{Access.tsx,Assistant.tsx,assistant.css,core.ts,Assistant.test.tsx,core.test.ts}`；新增 `frontend/e2e/assistant.spec.ts`；新增本轮6文档（5规范/验收文档+开发日志）。

## 已知限制

有限词汇匹配存在漏识别和粗粒度概念命中，不能回答任意公式、任意题目或代码问题。仅5个原主题；其他实验暂无覆盖。没有聊天持久化、实时 AI、搜索、自动控制、代码执行或生成评分题。文案核对与数值测试不等于独立教师审定。资源仍保留原目录 pending human review；真实播放器依赖网络/地区/站点策略。展开浮层可能遮挡部分实验，需要关闭后直接操作；不会覆盖/替换原工作区。

所有结果必须以本轮实际日志为准，跳过不计通过。没有 Git 提交/推送/部署。

## 已完成验证记录

|检查|本轮实际结果|项目外日志|
|---|---|---|
|TypeScript|通过，exit0|`/tmp/m42a-typecheck.log`|
|Vitest|719 passed，42 files；新增55项|`/tmp/m42a-unit.log`|
|Production build|通过；保留大chunk警告|`/tmp/m42a-build.log`|
|布局/画布/Judge/助手专项，三浏览器|108 passed，0failed|`/tmp/m42a-layout-recheck-final.log`|
|Pytest安全副本|748 passed，27 skipped，1 deselected|`/tmp/m42a-backend.log`、`/tmp/m42a-backend.xml`|
|科学独立参考|6实验、704 samples、passed|`/tmp/m42a-science.json`|
|实际临时后端 capabilities|configured=false、executionEnabled=false、isolationAttested=false、ready=false|18042服务实际GET|
|Git元数据|HEAD保持f63a0e647a8d74239a5264b2e47b5f7d8cad2a78；diff --check通过；backend/.env ignored且未跟踪|原仓库只读检查，未读env内容|
|保留检查|438个基线文件434不变、4预期修改；13新增、0删除；本轮17文件常见secret模式无命中|`/tmp/m42a-preservation.json`|

完整浏览器最终回归与独立真实视频结果见下方封存记录；未以旧里程碑数据替代。

### 性能观察

独立助手 chunk 约18.06kB / gzip8.17kB；主index约349.03kB/gzip104.31kB，另有共享jsx-runtime435.75kB/gzip150.84kB。chunk边界因共享依赖提取改变，不把单个index缩小冒充总流量等比例下降。Math/Physics计算仍按需求动态加载，未新增轮询、Worker、依赖或外部transport。旧Monaco chunk仍大于500kB；没有低端机性能SLA。本轮原12区动画专项也通过，结果属于当前测试机器。

### 过程偏差

中间曾出现布局回归和测试定位错误，均保留记录在开发日志。另有一次根目录npx误执行触发npm临时下载playwright@1.64.1，后因版本冲突退出；项目依赖声明/锁文件未改，后续使用已存在的本地可执行文件。不能把该次当作有效测试，也不能声称没有任何工具下载发生。

补充 UI 目视检查：使用已有 Chromium 创建独立临时浏览器上下文，在1366×900与390×844查看中文Math助手，截图在 `/tmp/m42a-assistant-desktop.png`、`/tmp/m42a-assistant-mobile.png`。面板可内部滚动，文字与表单可读；移动页面无水平溢出。截图问题为合成验收输入，未读取用户浏览器会话或真实草稿。

### 最终完整回归

最终稳定源码完整重跑：`LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18042 ./node_modules/.bin/playwright test --output=/tmp/m42a-regression-complete`，**323 passed / 31 skipped / 0 failed（4.2m）**，日志 `/tmp/m42a-regression-complete.log`。新增5条助手旅程×3浏览器=15通过。31跳过保留原private Judge缺失、非Chromium浏览器练习范围与在线opt-in限制，未计为通过。原M4.1 reassessment、旧Physics Tutor的mock API契约/交互和原CS流程均在此整套回归中通过；没有真实LLM验证。

布局修复后另一次最终Vitest仍719pass、typecheck/build exit0；没有改原测试断言以通过回归。

### 真实官方视频封存

`M40_REAL_VIDEO=1 LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18042 ./node_modules/.bin/playwright test e2e/intelligence-online.spec.ts --project=chromium --headed --output=/tmp/m42a-real-video`：**1 passed（10.3s）**。原测试使用现有ka-shifts官方播放器，未mock：媒体时间0.330824→5.349678（+5.018854秒）、frames15→160，paused=false、ready=4、error=null、ad=false、connected=true，iframe navigation=1，收起卸载通过。第三方播放器console记录2个error，未阻断实际播放；不将此结论泛化成所有地区或视频都可播放。日志 `/tmp/m42a-real-video.log`。

本轮UI旅程A的导数视频只验证MOCK iframe生命周期；真实播放证明来自上述原有函数变换视频测试，不能互相混同。

停止前只结束本轮自有18042后端，不停止原8001等现有服务。没有启动M4.2B。
