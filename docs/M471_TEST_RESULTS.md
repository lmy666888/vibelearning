# M4.7.1 测试与核验记录

日期2026-11-04（America/New_York）。原有用户5173/18061服务保留，测试使用自有5174、safe Mock18084、production preview18085；真实开发入口18086已kill/停止。

## 基线（修改前执行）
|检查|实际结果|
|---|---|
|Vitest|1115 passed，69 files|
|Production build/TypeScript|passed，既有large-chunk warning|
|Pytest安全副本|991 passed /27 skipped /1 deselected /1既有httpx warning|
|完整三浏览器|485 passed /31 skipped /0 failed，6.7m|

基线797个非凭据文件哈希位于/tmp/m471-baseline-hashes.json；原14张截图未动。真实复现/tmp/m471-reproduction.json：Stage4课程内图像0/全页1，Stage5数字输入0/提示0；按外部控件可正常完成Stage7。

## 已执行的增量检查
- GateB原Math及新七阶段专项：30 passed（三浏览器），之后进入C–G。
- 扩展与新七阶段专项最终：33 passed（三浏览器），含四种窄屏、ML实际数值/回顾/恢复、网络更新、WebGL fallback、禁用Gemini、显式Mock、旧快照。
- 新后端安全/练习/独立模型专项：40项，已包含完整后端最终计数，不重复累加。
- 原Git ignore metadata：1 passed；只查git是否忽略/跟踪.env，无读取内容。

## 完整回归
最终命令与精确结果在交付前追加。中途阶段结果为Vitest1160、Pytest1029；下面最终表已覆盖新增安全测试，不能将各阶段重复相加。

运行形式：
```sh
# frontend（已装依赖，无安装）
npm run build
npm test
M42B1A_BACKEND=1 M42B1A_SAFE_BACKEND=/tmp/m471-current/backend M42B1A_PYTHON=/Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18084 ./node_modules/.bin/playwright test --output=/tmp/m471-full-e2e
# backend：排除.env/.git/venv/cache复制，现有Python，空环境
python -B -m pytest -p no:cacheprovider -q -k 'not test_backend_env_is_ignored_and_not_tracked' --junitxml=/tmp/m471-current-pytest.xml
```

不在项目里读.env来跑测试。后端fixture的临时PG/合成RSA独立账户回归不使用真实身份；27跳过为24真实隔离Judge/明确worker授权、3专用Redis。浏览器31跳过主要为未授权真实Judge/视频网络和非Chromium浏览器练习支持，不算已验证。真实实体设备/读屏器、生产CI、部署均Not Executed。

## 真实外部结果（与Mock分开）
用户另行明确批准≤$0.02/10次。真实服务端加载现有密钥，首个Google `countTokens` HTTP404，映射MODEL_UNAVAILABLE，本地HTTP502；因此 **1次计数请求，0次generateContent，0次真实生成成功**。其他live矩阵未执行，不声称AI Tutor完全连通。账本保留1次调用/1024microUSD预留（非实际Google账单），kill接口HTTP200/killed=true，专用进程已停止。没有自动切换模型/扩大额度。

## 失败与修正
- 初次新增async Pytest使用环境没有的asyncio插件，15项未执行；改为现有asyncio.run包装，无安装，17项核心通过。
- 首次HTTP集成暴露is_disconnected取消轮询挂起，停止自有测试后改为可取消ASGI receive监视；HTTP和kill专项通过，不以挂起计成功。
- 扩展后4条旧测试固定三Lab/七活动；显式更新为四Lab/十二扩展并保留旧ID/再评估约束。
- 首次扩展浏览器24pass/9fail：6个测试h4选择器因新增概念标题不唯一；3个安全错误码被旧deadline工具泛化。改用明确阶段heading定位和网关外层allowlist错误传播；33/33通过。
- 开发过程TypeScript捕获一次上下文分支编辑错误；从已审计基线只读内容重新构成该文件并保留新增校验，之后build/全量unit通过。没有Git reset/rebase或覆盖用户改动。

## 科学、安全与性能
科学脚本、offline AI、release gate和实际内存/体积核验见末尾追加。raw logs/临时数据均/tmp，报告不含凭据。公开来源核验为OpenStax页与Google官方文档，不是搜索API/真实播放验收。

## 最终核验结果
|检查|实际结果|范围与证据|
|---|---|---|
|TypeScript / production build|passed|npm run build含tsc；/tmp/m471-final-build.log，保留既有large-chunk warning|
|Vitest|1170 passed /76 files /0 failed|/tmp/m471-final-vitest.log，新增dev网关/旧CS inspection限制测试|
|完整Playwright三浏览器|518 passed /31 skipped /0 failed，7.2m|/tmp/m471-verified-e2e.log，549项；包括新增33项。后续只收紧输出target白名单与异常清理，额外重跑相关浏览器专项，不把重复项累加|
|布局/导航专项|108 passed /0 failed|修复1024px英文第四导航项换行导致CS controls底边超屏；保留原几何断言。/tmp/m471-layout-e2e.log|
|最终Pytest隔离副本|1031 passed /27 skipped /1 deselected /1既有warning|/tmp/m471-final-pytest.log、XML；另原Git metadata1pass|
|scientific regression|6 experiments /704固定样本与不变量检查 passed|m471-evidence/science.json；新Math/ML解析偏导另由TS/Python独立差分测试|
|offline AI|336 routing cases；252非法动作尝试/0执行|4组双语Mock契约各12/12，非真实Gemini准确率；offline-ai.json|
|release static gate|passed；publicBetaReady=false|release-gates.json，不更改M48公开发布门槛|
|Git diff / AST / secrets|passed，0已知密钥格式匹配|仅显式文件清单，排除.env和历史截图；未打印敏感匹配值；非未知秘密不存在保证|

完整E2E首次510pass/31skip/8fail：6项旧三Lab数量断言、2项1024×768英文实际布局回归。修复后108项专项和完整518项均通过。此失败没有归为“环境问题”掩盖。

### 资源与性能观察
- production初始index JS 306.57→307.62kB，gzip93.48→93.83kB；i18n428.42→429.28kB，gzip148.65→149.00kB。新ML约16.72kB/gzip7.48kB、Surface3D约5.52kB/gzip3.03kB独立懒加载；Three与Monaco既有大块未掩盖warning。
- Twin64次SPA往返：GC后8次7.365MiB→64次8.250MiB，32次8.160MiB；DOM327/listeners189稳定，Worker0，最终detached0，创建/显式loss64/64。
- mixed64次：7.253→9.060MiB，40次8.940MiB；DOM337/listeners193稳定，Worker0，detached0，WebGL16/16。属于模块/历史预热后增幅趋缓观察，不是绝对无泄漏结论。
- 新surface48次导航：约6.10MiB，DOM328/listeners187稳定，最终detached1。该场景通过普通href重新加载文档，GPU计数为当前文档2/2，不是48次累计；**不能以此证明长寿命SPA曲面无泄漏**。控件变化包含网格/context重建，自动化输入+确认耗时p50≈370ms/p95≈443ms，仍有优化空间。
- 新network48次SPA往返：5.053→5.584MiB，DOM320/listeners183稳定，Worker0，detached0；三次phase操作整体p50≈100.5ms/p95≈101.4ms。不是单帧/GPU FPS，未做节流或真机验证。
- 原始聚合JSON：twin-memory.json、model-performance.json；profile_m471_models.mjs可重跑，全部网络拦为loopback。新3D清理保留相机视角，但仍重新分配有限网格。

### 手工与截图
读取了中文阶段内真实图像/斜率/参数。IAB后续标签会话失效，未把该手工分支记为完整通过；完整Stage7证据来自实际Playwright交互。tangent-completion-mobile.png为完整回归截图，非概念稿。实体读屏器/设备仍未执行。

最后输出target白名单/异常容量释放复查后，额外三浏览器专项57/57通过（Math七阶段/ML/CS Twin）；不与518完整回归重复相加。原Git metadata1项单列，后端合计1032 passed、27 skipped。模型/参考计算源与safe副本逐字节核对后提交。

## 本地Git交付
源代码/测试提交：`b92f0aa6607d4586a0d36d2c3e10d64fad0c8da0`（73个显式allowlist文件）。文档和聚合证据单独提交，最终SHA由终端报告给出。未推送、未合并、未部署。原14张历史截图哈希一致且仍未跟踪；未将其纳入提交。后端app/tests/shared共148文件与最终无凭据测试副本字节一致。
