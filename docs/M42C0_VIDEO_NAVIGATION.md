# 视频导航与返回实验

2026-11-02。原VideoArea只增加可选onNavigate通知；sandbox、allow、referrerPolicy、host及canonicalURL/embedURL校验保持原样。没有改CSP、iframe origin或权限。

Mode A：展开不创建iframe；明确“载入YouTube官方播放器”才实例化既有youtube-nocookie iframe。通知协调器进入WatchingOrNavigating时资源仍挂载，不能让阶段变更立即卸载播放器。显式返回/收起/关闭/换Lab才按原生命周期卸载。

Mode B：明确点击原链接，新标签target=_blank、rel=noopener noreferrer、no-referrer；原实验页保持挂载。返回按钮只改变导航阶段，不修改实验参数、CS草稿/步骤、评分或学习证据。不会自动打开第三方页面。

点击、iframe onLoad、媒体播放、用户理解、掌握是不同事件。本轮无可靠完整观看遥测，显示completion unknown，没有watched=true或mastery写入，也不把用户点击时间当观看时长。

自动主旅程对原链接目的地做拦截导航测试，不下载/抓取网站，不冒充真实播放；既有official video opt-in另作实际播放测试，结果在验收报告。没有YouTube Data API/Bilibili API、自动搜索或新第三方请求。测试截图仅独立上下文合成输入。

同页返回保留挂载状态；重载、关闭标签、清除存储及第三方地区/自动播放限制不在恢复保证内。原持久化机制照常生效，不创建第二份Lab快照store。
