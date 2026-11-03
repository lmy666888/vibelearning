# M4.0 视频资源与嵌入政策

## 来源核验

目录于 2026-10-29 做有限人工网页/官方搜索索引核验；未自动爬取，未下载视频/字幕，未使用付费搜索。这里的 primary_metadata_checked 只表示来源标题/作者和主题关联有出处，不表示完整观看、教学质量人工审核、实时可用或可播放。全部 humanReview=pending。

|资源 ID|原站核验标题 / 创作者|来源与状态|
|---|---|---|
|ka-shifts|Shifting functions introduction — Khan Academy|[视频](https://www.youtube.com/watch?v=RttvubuBhAE)，英语，官方索引和 Khan 课程关联。真实播放器加载但播放进度未确认。|
|cn-transformations|直观动画+清晰讲述，帮你一次学懂函数图像变换，从此画函数图像笔下生风！ — 说题网伴读小书童|[Bilibili](https://www.bilibili.com/video/BV1wz411v7dX/)，中文元数据，直接请求 412，主站索引可核验标题作者；未核验音轨、字幕和当前页面可访问性，仅原站链接。|
|3b1b-derivative|The paradox of the derivative / Chapter 2, Essence of calculus — 3Blue1Brown|[视频](https://www.youtube.com/watch?v=9vKqVkMQHKk)，[作者课程页](https://www.3blue1brown.com/lessons/derivatives/)，英语，有限变化与导数的主题关联，播放未测。|
|3b1b-integration|Integration and the fundamental theorem of calculus / Chapter 8, Essence of calculus — 3Blue1Brown|[视频](https://www.youtube.com/watch?v=rfG8ce4nNh0)，[作者课程页](https://www.3blue1brown.com/lessons/integration/)，英语，积分/负面积主题关联，播放未测。|
|ka-electric-field|Electric field definition / Electric charge, field, and potential / Physics / Khan Academy — Khan Academy Physics|[视频](https://www.youtube.com/watch?v=_4VC3IHbuW8)，英语，原站标题作者说明核验，播放未测。|
|neetcode-reverse|Reverse Linked List - Iterative AND Recursive - Leetcode 206 - Python — NeetCode|[视频](https://www.youtube.com/watch?v=G0_I-ZF0S38)，[作者解题页](https://neetcode.io/solutions/reverse-linked-list)，英语，播放未测。|

精确完整标题在 resources.ts；不保存浏览量/点赞、时长或虚构评分。中文资源只有函数变换，其他中文界面显示明确英语回退。教育阶段为本项目初步主题适配标签，不是来源官方分级或人工教学质量认证。

## 排序

离线 CuratedResourceProvider 按误解标签、topic/concept、偏好语言、阶段、来源核验、人工教学审核做确定性词典序比较；稳定 ID 打破平局，最多四条。阶段是软偏好，无结果显示 empty。元数据核验与人类教学审核分开，不能将 pending 排在 reviewed 同等资格上。Typed interface 只为将来授权 provider 预留。

## URL 与安全

canonicalURL 要求精确 https 主机/路径/ID（YouTube 11 字符、Bilibili BV ID），拒绝额外参数、跳转、用户信息、端口、hash、javascript、恶意域名和未知 provider。embedURL 还必须匹配已注册资源，只从 ID 构造 `https://www.youtube-nocookie.com/embed/ID?playsinline=1&rel=0`，没有任意 URL 或 HTML 注入。

初始折叠；展开不加载网络，第二次明确点击才创建 iframe。采用官方隐私增强播放器，保留品牌/控件，不自动播放、代理、下载或规避广告。iframe sandbox 限 allow-scripts/allow-same-origin/allow-presentation，permissions 仅 fullscreen/picture-in-picture，无 top-navigation/popups/forms/download/autoplay。这是新跨域视频边界，不改变 Python opaque iframe 或 Worker 权限。

iframe referrerPolicy=strict-origin-when-cross-origin（只向跨域发送 origin，播放器可能依赖来源）；原站新标签链接 noopener noreferrer/no-referrer。参考 [YouTube 官方嵌入政策](https://support.google.com/youtube/answer/171780?expand=UseHTTPS&hl=en)。隐私增强不代表没有平台网络信息或完全无 cookie；不声明儿童隐私或任何法规认证，公开面向儿童仍需单独政策审查。

## 状态和播放验收

区分目录匹配、合法 URL、iframe 渲染、frame onLoad、实际媒体推进。onLoad 明确不代表成功播放；12 秒加载未确认提示、onError、用户“不可用并卸载”、永久原站 fallback。关闭/返回/语言/资源改变卸载 iframe 和计时器。没有跨域 SDK、轮询或 postMessage 控制。

既有本地无全局 frame CSP；生产 nginx default-src self 会拒绝。没有修改 CSP/学生代码策略。未来生产添加精确 frame-src 必须先单独审批；本次失败未证实是 CSP，因此不请求无依据的放宽。

真实在线 Chromium（headless、键盘操作和 headed）已尝试 ka-shifts；播放器有真实标题/控件，但媒体时间 0 或约 .021 秒，未持续推进。原因未定位，可能涉及播放器/网络/自动化环境，不能归咎已确认的具体限制。所有资源保持 not_tested 表示未确认；ka-shifts 的尝试失败详见验收日志，不将它当成已通过或永久不可播放。自动化 mock player 不计作真实播放证据。
