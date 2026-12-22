# M4.5 Mobile UX

2026-11-03。重点为导数主旅程，未重写三个 Lab 的导航系统或科学模型。

## 实际改动

- 双语窄屏单列首页，单一推荐 CTA；次要三个 Lab 保留；清楚的实验性、确定性助教、人工待审、本地保存说明。
- 全局 Lab 链接与语言控件最小44px；保留可换行名称和浏览器历史，不通过缩小全站字体解决布局。
- 导数路径四个锚点减少来回寻找图像、控件、原课程、反馈。320–430px 参数单列，结果单列，字段和 fieldset min-width 保护；图像 figure 去掉默认左右缩进，保留真实 SVG resize / coordinate transforms。
- 图像窄屏320px高、标签不再额外缩小，键盘方向键和 +/-、原触摸 touch-action:none 保留。控件滑条最小44px触摸高度。
- 助教维持单个浮层、内部滚动，窄屏可用72dvh；Esc关闭、focus返回原按钮，未新增模态遮挡或第二个助手。原“前往现有课程”最小化助教行为保留。
- 可选反馈在正常文档流，不叠加另一个固定浮层。原视频显式加载、pending标签和回退外链不变。
- 首页 skip link、语义 heading/main/nav/label、可见 focus、原键盘图像/课程、reduced-motion 局部规则；没有新自动动画。

## 验证方法与范围

`frontend/e2e/public-demo.spec.ts` 对320、375、390、430、768、1024、1440各跑en/zh-CN，覆盖首页→导数、页面scrollWidth、改变h、原读数2.01/2、图像键盘、touch-action、助教开关、刷新。

三浏览器使用已安装 Chromium / Firefox / WebKit 的桌面引擎缩放视口，不冒充真实 iPhone Safari、Android Chrome 或辅助技术审计。最终逐项结果见 M45_TEST_RESULTS。其他 Lab 保留完整既有移动/响应式测试。

独立生产preview390×844中文截图人工查看：`/tmp/m45-landing-mobile.png`、`/tmp/m45-graph-mobile.png`、`/tmp/m45-assistant-mobile.png`。图片不纳入Git。200%根字号实测document width=390、scrollWidth=390；这不是所有浏览器原生缩放或动态字体的认证。

## 残余问题

原数学控制仍较密集，主旅程可通过快捷入口跳转但不是专用简化课程页面；原助教会把下一步标题滚入内部视口。视频标题可能是来源语言，不强行翻译来源。屏幕阅读器、VoiceOver/TalkBack、软键盘弹起、实际触控拖拽、低端真机及色彩对比的全面自动/人工审计未执行，发布前需补。
