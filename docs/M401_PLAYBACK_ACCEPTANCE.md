# M4.0.1 — 真实播放验收

2026-11-02，America/New_York。

## 状态

**M4.0.1 本地真实视频播放验收通过。** M4.0 原先缺少的“至少一个官方视频真实持续播放”条件现已获得证据；没有更改应用播放安全设置。限本次已测环境和资源，不是生产部署批准或全目录/全浏览器稳定性保证。

## 实际成功条件

|要求|实际证据|
|---|---|
|官方 provider|youtube-nocookie.com，目录内 ka-shifts/RttvubuBhAE，canonical YouTube/Khan Academy|
|主动操作|真实鼠标点击官方 Play；无 autoplay/API play()|
|持续时间|媒体 0.336001→5.358221，净增 5.022220 秒，六次逐秒采样，帧 15→166|
|独立信号|paused=false、ready4、error=null，decoded frames 增加；非广告，未 seek|
|稳定性|同一个 video handle 始终 connected，iframe 导航次数1|
|清理|焦点回收起按钮，Enter 后 Expand aria-expanded=false，iframe=0|
|无替代媒体|无 mock、下载、代理、提取、强制 currentTime 或绕过策略|

完整 A watch/B direct/C minimal/D app、headed/headless 对照及失败根因边界见 [诊断报告](M401_VIDEO_PLAYBACK_DIAGNOSIS.md)。直接地址栏 error153 为官方说明的来源上下文问题，不作为 C/D 失败；某 headless app 样本未启动仍保留，不能隐藏。

## 修改文件

仅修改 `frontend/e2e/intelligence-online.spec.ts`；新增 `frontend/e2e/support/realPlayback.ts`、`frontend/src/intelligence/playback-observation.test.ts` 和两份 M401 文档。没有生产业务代码变化，不修改资源目录或把全部资源标记为可播放。原 M40 文档是历史报告，保留原失败结论，以本报告作为补充状态，不重写历史。

## 本地复现

现有依赖，不安装、不需凭据：

```bash
cd /Users/mingyi/Projects/vibelearning-ai
python3 scripts/start_local_mvp.py --check
python3 scripts/start_local_mvp.py --backend-port 8001 --frontend-port 5175
```

脚本关闭 dotenv/live AI/official execution。占用端口时换空闲端口，不杀其他服务。

手工用正常 Chromium 窗口打开 `http://127.0.0.1:5175/?demo=local&lab=math&topic=math-functions`，在测试浏览器 profile 里进入 Guided lesson→3. Predict→错误 (−2,0)→Check→Open learning analysis & videos→Analyze→Khan Academy 英文资源→Expand→Load→**官方 Play**。中文界面可能中文 Bilibili 在前，应选择同一 Khan 资源。

观察至少5–10秒：官方时间持续推进，画面改变且暂停按钮/播放状态合理。可在 DevTools 仅查看 HTMLVideoElement 的 currentTime/paused/readyState/error.code/getVideoPlaybackQuality().totalVideoFrames，不查看 cookie、鉴权或复制完整媒体 URL；只读采样，不执行 play() 或修改时间。记录开始/结束和中途样本，确认不是广告。收起/返回后音视频停止且课程参数和进度保留。

如果遇登录、地区、年龄或其他平台限制，不绕过，直接使用原站链接并记录该环境未通过。若怀疑应用：用同视频 watch 和项目外最小 iframe 页对照，保留相同安全属性，直接 embed153不能单独判应用故障。

自动化最终命令（现有 config 自己启动5174，不同时运行另一套5174测试）：

```bash
cd /Users/mingyi/Projects/vibelearning-ai/frontend
M40_REAL_VIDEO=1 LOCAL_MVP_BACKEND_URL=http://127.0.0.1:8001 npx playwright test e2e/intelligence-online.spec.ts --project=chromium --headed --output=/tmp/m401-online-accepted
```

75秒总上限，最多约16秒观察连续段，等待 initialized/playing 有独立上限；测试可能受平台或网络波动影响。trace off，安全观察 JSON 作为 attachment/控制台输出。默认不设置 M40_REAL_VIDEO 时明确 skip，**跳过不是播放通过**；不在 CI 自动要求真实第三方网络。

## 测试与验证记录

本次执行（输出隔离 /tmp，不引用旧 M4 测试数作为当前通过证据）：

|检查|实际结果|证据|
|---|---|---|
|npm run typecheck|通过，exit0|/tmp/m401-typecheck.log|
|npm test -- --reporter=dot|567 passed，36 files，0 failed；新增6个判定器测试|/tmp/m401-vitest.log|
|npm run build|通过，exit0；既有 >500kB chunk 提示仍在|/tmp/m401-build.log|
|最终文件版本真实在线 headed|1 passed，0 failed，媒体净增5.022220秒/帧15→166，成功卸载|/tmp/m401-online-accepted.log|
|前一次独立加固在线 headed|1 passed，媒体净增5.025670秒/帧19→170|/tmp/m401-online-final.log|
|最终完整 Chromium/Firefox/WebKit|281 passed，31 skipped，0 failed；包含18项 intelligence 三浏览器用例|/tmp/m401-regression.log|
|早期旧在线测试|1 failed，播放约2.43秒后卸载断言未满足，未抹去|/tmp/m401-original-online.log|
|初版加固在线测试|1 failed，播放窗口已满足，但收起后按钮名称改变导致断言 locator 不存在；修正后两次通过|/tmp/m401-online-hardened.log|
|项目外 A/B/C/D 对照|真实在线浏览器对照，非单元测试，不计入通过用例数；headless app 未启动，direct不播放|诊断报告原始矩阵|
|后端 pytest/科学/离线 AI|本轮未重跑：这些代码/config均哈希不变，本轮只改播放测试。M40结果为历史参照，非本次执行|保留 M40 验收历史记录|
|GET /api/v2/cs/capabilities|实际 executionEnabled=false/configured=false/isolationAttested=false/ready=false|本轮隔离本地响应|
|保留检查|462原文件中461未变，仅原在线测试变化；另新增4文件，无原文件缺失|项目外 preservation.json|
|依赖/锁文件/CSP/生产业务源|哈希保留；frontend env 文件名计数0，无真实 env 内容读取|同上|
|常见 key/token/private-key 模式|本次5个安全文件中未命中；非完整安全认证|同上|
|git diff --check|通过|只读检查|
|Git HEAD|f63a0e647a8d74239a5264b2e47b5f7d8cad2a78，未改历史|git rev-parse HEAD|

手动内置 Chromium + Playwright headed/headless 均有真实观察；用户独立日常 Chrome profile、其他区域及生产域名为 Not Executed。常规回归中在线网络项默认跳过，真实播放以上述独立 opt-in 成功为依据。

初次命令使用了本版本不支持的 --screenshot 参数，命令未执行测试，随后去掉；编写过程中 TypeScript 对 HTMLVideoElement/Node fs 导入报错已纠正，不新增 Node 类型依赖。没有用这些失败结果冒充通过。


## 剩余风险和审批

无待批准的代码/策略变更。本次不需要放宽 CSP、iframe 权限或 host 网络；若未来生产需要 frame-src，必须另行提供精确最小变更供批准。现有 nginx self 策略仍阻挡外站 frame，生产部署未验证。

只有一条资源确认播放；未审核全片教学质量、字幕和全目录语言覆盖。视频平台仍可获知 IP/浏览器/origin 信息；不发送 learning evidence，也不宣称匿名、零 cookie 或法规认证。某 headless 场景不稳定和历史停滞根因尚未确定。

停止在 M4.0.1，不启动 feedback loop、搜索、抓取、课程扩展或云部署。

最终清理：只停止本轮启动的 local MVP controller 及其自有子进程、5176 minimal HTTP server。测试截图副本 /tmp/m401-real-playback.png；未终止任何无关服务。
