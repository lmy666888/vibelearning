# M4.0.1 — 真实视频播放诊断

日期：2026-11-02，America/New_York。范围仅 M4.0 未完成的真实播放验收，不进入 M4.1/4.2。

## 结论

**同一目录视频在现有 VibeLearning VideoArea 中已经确认真实连续播放，未修改任何生产播放器或安全策略。** 本次修改仅为测试观察、焦点同步和测试自身断言修正。历史 0/.021 秒停滞的唯一根因没有建立；本次既能复现部分 headless 停滞，也观察到 headed 成功，不将差异简单归因于某个浏览器参数、网络或 React。

原站、最小页和应用同一视频 `RttvubuBhAE`：Khan Academy 的 Shifting functions introduction。没有更换目录视频来规避旧问题，没有流提取、代理、下载、广告跳过或认证绕过。

## 1. 原有实现及失败基线

审阅 VideoArea.tsx、resources.ts、intelligence-online.spec.ts、intelligence.css、practiceHeaders.ts、CS practice/policy.ts、index.html、生产 nginx 和 M40 验收文件及 /tmp/m40-online*.log。

- src 由已注册 provider + 11 字符视频 ID 构造，精确 canonical 校验；没有 arbitrary URL 或 HTML。
- 双阶段显式操作：展开不加载，Load 才创建 iframe；语言/资源变化、关闭/返回才卸载。phase 改变不会改变 React iframe key/src。
- sandbox 保持 `allow-scripts allow-same-origin allow-presentation`；allow 保持 `fullscreen; picture-in-picture`；没有 autoplay、top-navigation、popups 权限。
- referrerPolicy 保持 strict-origin-when-cross-origin；原站链接 noopener/noreferrer。没有 JS SDK 控制或后台轮询。
- 本地无全局 frame CSP；既有 Python 路径 CSP 独立，生产 nginx default-src self 仍会拒绝外部 iframe。本次不放宽、不部署。
- 历史失败先是 Play 在视口外，随后媒体时间仅约 .021 秒；标题/时长/iframe load 从来不构成成功证据。旧测试只检查 >1 和再增加 .5 秒，不满足本轮至少五秒要求。

## 2. 环境和对照方法

macOS 本机；现有 Playwright Chromium **156.0.8078.4**，无安装/升级。独立 matrix 为 headed/headless、1280×900、en-US、普通新建临时 context；每种模式在同一 context 顺序 A→B→C→D，以 DOMContentLoaded 和真实鼠标点击开始，八次约一秒间隔只读采样。

手动使用 Codex 内置 Chromium：原站官方 Play 接受、time 5.842787→14.961609，paused=false/ready=4/error=null；随后暂停时官方界面显示 0:25。浏览器清单只提供内置浏览器，没有可操作的独立用户 Chrome/Edge；**用户日常 Chrome profile 手工复核未执行**。未查看用户浏览历史、cookie、账户或凭据。

A 原站 `https://www.youtube.com/watch?v=RttvubuBhAE`。
B 地址栏直接进入 `https://www.youtube-nocookie.com/embed/RttvubuBhAE?playsinline=1&rel=0`。
C 项目外 minimal.html，同 ID/URL、iframe sandbox/allow/referrer 和显式 Load，无 React，127.0.0.1:5176。
D 原应用，127.0.0.1:5175，真实函数课错误→分析→同一视频；最终受版本管理测试使用现有隔离端口 5174。

无网络缓存禁用、codec/UA/autoplay 参数修改、代理、跨域策略禁用。最终受版本管理在线用例沿用现有 Desktop Chrome project（1280×720、项目既有 UA），与临时 matrix 的默认 context 并非同一配置；没有为了成功修改项目 UA。不同 provider/CDN 分配及初始缓存可能不同，不能将这些对照视作严格随机因果实验。

## 3. A/B/C/D 实际结果

|场景|headed Chromium|headless Chromium|解释|
|---|---|---|---|
|A watch|0.008486→7.010204；decoded 4→215；8 次均非暂停、ready4|0.006867→7.035158；decoded 4→215|均确认 >7 秒推进；个别媒体 CDN 的 DNS/403/中止请求后另有 200 并持续播放。|
|B 直接 embed|没有可操作 Play；ready0/time0，后续定位中断|time0/paused=true/ready0|手动内置浏览器明确 error153；直接地址栏打开缺少 enclosing Referer，不等价于站内嵌入。|
|C minimal|初始化一条 paused/ready0 后，.568979→6.624112；decoded22→204|初始化后 .643116→6.691715；decoded25→205|连续有效段分别约6.055/6.049秒；不能因最初正常加载样本将其误判失败。|
|D VibeLearning|初始化后 .670640→6.722061；decoded25→204|八次采样一直 time0/paused=true/ready0；无媒体请求状态|headed 有效段6.051秒，iframe只导航一次；headless 本次未启动，原因未确立，保留失败而不绕过。|

原始安全采样位于 `/var/folders/nc/l5rs9vlx2tb3wdlsnqkyptz80000gn/T/vibelearning-m401-o_7ds5jl/matrix-headed.json`、matrix-headless.json；其中早期临时脚本 sustained 字段对“第一个样本正在初始化”过严，minimal/app 标 false；上表直接列出真实 samples，不删原值、不伪称该临时脚本整体通过。正式测试改用允许初始化后的严格连续窗口。

## 4. 官方错误 153

手动直接 URL 出现 error153。[YouTube 官方嵌入说明](https://support.google.com/youtube/answer/171780?hl=en) 明确说明：播放器需要 HTTP Referer，直接从地址栏打开通常缺少该上下文；[官方错误定义](https://developers.google.com/youtube/iframe_api_reference) 也列出 153 对应缺少 Referer 或等效客户端标识。

这是 B 对照的已解释现象，**不是历史应用停滞根因的证明**。C/D 保留 origin referrer 就能正常播放，本次没有伪造 Referer 或新增权限。

## 5. 自动化诊断与最小改动

旧在线测试本次以原逻辑 headed 重跑：播放推进到2.432448，但随后鼠标收起未满足 iframe=0，整体失败。保留 /tmp/m401-original-online.log。未证明为 React 业务缺陷，不通过产品重构猜测修复。

最终测试改为：真实可见官方 Play 鼠标点击→等待实际 playing/ready→固定同一个 video element handle 只读观察→至少六个样本同时满足墙钟/媒体均≥5秒、逐段推进、非广告/非暂停/无 error、解码帧数增加→检查 iframe 仅导航一次→截图→显式将焦点从跨域播放器转回收起按钮并 Enter→iframe 删除。

初版加固测试在收起后仍用旧“Collapse”名称查找已改名的按钮，产生定位失败；已改为断言真实“Expand”按钮 aria-expanded=false，保留严格 iframe=0。这是修正测试选择器，未删除卸载要求。编写过程中也修正了 HTMLVideoElement 类型及移除 Node fs 导入以保持现有 TS 配置，无安装依赖。

`support/realPlayback.ts` 是测试专用纯函数：允许开始初始化，要求连续有效尾段，遇暂停、错误、广告、脱离 DOM、时间回退/不动/超墙钟跳跃则重新计段；无解码帧增长不通过。六个单元测试防止把 iframe/短增量/seek 当成持续播放。这些 fixture 只测试判定器，**不是在线成功证据**。

没有读取媒体 URL/currentSrc、网络 body、请求头/cookie 或 raw console；仅保存媒体主机、状态/失败类别、console error 总数、时间、ready、paused、error code、frame count 和导航次数；在线测试 trace 显式关闭。没有 `play()`、赋值 currentTime、SDK 自动控制或平台限制绕过。

## 6. 最终在线成功采样

最终受版本管理测试（/tmp/m401-online-accepted.log）**1 passed**：0.336001→5.358221 秒，媒体净增 5.022220 秒，墙钟 5.022 秒；解码帧 15→166。前一次独立加固测试也通过 .453312→5.478982 秒。

各样本 paused=false、ready=4、error=null、ad=false、connected=true；iframe embedNavigations=1；可见媒体响应200。记录 console error 计数2，没有捕获字符串以避免无关敏感诊断数据，所以不能断言所有 console 事件都无害/已分类；它们未对应媒体 error 或播放中断。

同一视频、同一官方 iframe，无 mock；点击官方控件是开始动作，观察过程中没有 seek/rate 改动。收起使用普通键盘操作，最终 iframe=0。截图只佐证画面，不独立证明连续时间。

## 7. 根因判断与未验证项

已确定：直接 embed 的153是缺少嵌入来源上下文；旧测试不足五秒；首次正常初始化需与播放窗口分开；显式焦点与改名后的按钮断言改善测试正确性；本地现有安全设置允许该视频播放。

未确定：历史 .021 秒及这次某 headless 应用场景未启动的唯一原因；旧鼠标收起在真实 iframe 下为何未生效。部分 CDN 错误有回退成功，不能据此宣称 DNS 是全部问题根源。没有应用缺陷证据就不修改 VideoArea。

未执行：用户日常独立 Chrome/Edge profile、手机实机、所有目录视频逐个播放、生产域名/CSP/区域网络、长期弱网可靠性或平台服务 SLA。M4.0 outstanding local playback criterion 已有真实成功证据，但不表示所有环境稳定或可公开部署。

## 8. 安全与保留

生产源代码零变更。学习证据/规则/推荐排序/进度v2/Math/Physics/AI Tutor/CS sandbox/Judge gates、dependencies/lockfiles、CSP/configuration 均保留。没有读/改 .env/凭据、安装、付费 API、云资源、部署、Git commit/push/merge/reset/clean/stash。临时 HTML、采样、截图和服务均在项目外；只启动空闲 loopback 端口，不终止其他服务。
