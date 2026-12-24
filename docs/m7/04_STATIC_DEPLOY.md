# M7-S 静态演示版（Cloudflare Pages）

写于 2026-12-22。**目前还没有注册账号，也没有部署。** 完整版（Render）的配置和[运维手册](02_RUNBOOK.md)没有改动，以后可以照常使用。

| 命令（在 `frontend/` 下） | 作用 |
|---|---|
| `npm run build:static` | 构建到 `dist-static/`。正式部署时要设置 `STATIC_SITE_URL` |
| `npm run preview:static` | 按 Cloudflare 的规则在本地打开：http://127.0.0.1:4175 |
| `npm run test:static` | 在三个浏览器里测试静态版 |

## Cloudflare 免费版限制
2026-12-22 查自[官方限制页](https://developers.cloudflare.com/pages/platform/limits/)、[Functions 价格页](https://developers.cloudflare.com/pages/functions/pricing/)和 [Direct Upload 说明](https://developers.cloudflare.com/pages/get-started/direct-upload/)。

| 项目 | 免费版 | 我们 | 结果 |
|---|---|---|---|
| 单个文件 | 25 MiB | 最大 8.65 MB（`pyodide.asm.wasm`） | 满足 |
| 文件数量 | 20,000 | 约 115 | 满足 |
| 构建次数 | 每月 500 次 | 不使用：在 GitHub 上构建，再直接上传。文档没有说明直接上传是否计数 | 满足 |
| 静态文件请求 | 免费、不限量 | 只有静态文件，没有 Functions | 满足 |
| 带宽 | 查阅的页面没有写明上限 | – | 未说明 |
| `_headers` | 100 条规则，每行 2,000 字符 | 4 条，都低于上限 | 满足 |
| 注册是否要绑卡 | 查阅的页面没有写明 | – | **如果要求绑卡，先停下来告诉我** |

Cloudflare 现在对新的静态网站更推荐 Workers Static Assets。Pages 仍受支持，而且满足需求，所以按原计划使用 Pages。

## 第一次部署：逐步清单
控制台的文字以后可能变化。令牌的值只由你填写，不要发给我。

1. **注册**：打开 https://dash.cloudflare.com/sign-up ，用邮箱注册并验证。不需要添加域名，不要选任何付费套餐。
2. **复制账号 ID**：控制台 → Workers & Pages → Account Details → Account ID 旁的复制按钮。
3. **创建 API 令牌**：控制台 → API Tokens → Create Token → Custom Token → Get started。
   - 名称：`vibelearning-static`
   - 权限只加一条：**Account · Cloudflare Pages · Edit**
   - 创建后令牌只显示一次，直接填到下一步。
4. **在 GitHub 填写**：仓库 → Settings → Environments → New environment，名称 `production-static`。
   - Environment secrets：`CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`
   - Environment variables：`STATIC_PROJECT`，即项目名，例如 `vibelearning`（小写字母、数字、连字符）
   - 建议把 Deployment branches 限制为 `main`
5. **创建空项目**：Actions → Deploy static demo → Run workflow，`action` 选 `create-project`。这一步不发布任何内容。完成后，页面的 Summary 会显示网址。项目名被别人占用时，网址会多几个随机字符。
6. **填写网址**：回到第 4 步的环境，添加变量 `STATIC_SITE_URL`，值为上一步的网址，例如 `https://vibelearning.pages.dev`，末尾不加斜杠。
7. **发布**：再次 Run workflow，`action` 选 `deploy`，`commit` 留空。**这一步会让网站公开可见。**

它只接受 `main` 上全部 CI 通过的提交。发布后，它会等新版本生效，再对线上地址测试首页、课程、实验、Python 练习、深层链接和响应头。

不要在 Cloudflare 后台拖放上传，也不要连接 Git：两者都会绕过 CI。Python 练习只在 `STATIC_SITE_URL` 这个地址能运行；Cloudflare 给每次部署生成的预览地址，其他功能正常，Python 会提示未能启动。

## 日常操作
- **更新**：Run workflow，`action` 选 `deploy`。
- **回滚**：
  - 最快：Cloudflare 后台 → Workers & Pages → 项目 → Deployments → 旧版本右侧菜单 → Rollback to this deployment。
  - 或者用同一个 workflow，`commit` 填旧提交的完整 SHA（必须是包含静态版的提交）。
- **下线**：Cloudflare 后台 → 项目 → Settings → 删除项目。网址立即失效，浏览器里的学习记录不受影响。然后删除 API 令牌。
- **换令牌**：创建新令牌 → 更新 GitHub 的 secret → 删除旧令牌。
- **改用自有域名**：在 Cloudflare 项目里添加域名，把 `STATIC_SITE_URL` 改成新网址，再部署一次。

**打开自动部署**（第一次验收通过后，由你决定）：在 `deploy-static.yml` 的 `on:` 下增加 `workflow_run`，监听 `main` 上的 CI 完成事件，并让 `deploy` 任务接受它。目前没有启用。

## 静态版与完整版的区别
- `--mode static` 把 `VITE_DEPLOYMENT` 固定为 `static`。登录、同步、上传、AI、正式判题和分析代码在构建时就被删除；构建结束会扫描全部 JS，出现 `/api/`、PostHog 或 Gemini 地址就失败。
- 学习时长、熟悉度和复习队列用的是原来未登录时的本地实现。
- Python 练习与公开样例的比较，原来由后端完成，静态版在浏览器里用同样的规则比较。
- Python 练习原来只允许在本机的 HTTP 地址运行。静态版允许 HTTPS，但仍要求隔离响应头完全一致。代码在访问者自己的浏览器里运行，网站上没有账号或数据可被它读取。
- 静态版的 Python 响应头比完整版多放行一项：`worker-src` 里的 `/practice-runtime/`。没有它，Firefox 无法运行 Python。

## 响应头与 404
- `_headers` 在构建时生成（`frontend/static/pages.ts`）。基础规则与 `deploy/nginx.conf` 相同：真正的安全头在那里，`deploy/render/nginx-main.conf` 只负责引入它。`Permissions-Policy`、`blob:` Worker 和点击后才加载的 YouTube 播放器来自 `deploy/m48/nginx.conf.template`。
- **没有 `_redirects` 文件。** Cloudflare 会把 `/* /index.html 200` 判为死循环并忽略（用官方 wrangler 4.177.0 实测）。没有顶层 `404.html` 时，Pages 自己就会把未知路径交给 `index.html`，效果相同。
- 为了让写错的资源路径返回 404，`assets`、`practice-runtime`、`licenses`、`api` 各有一个 `404.html`。
- 旧的查询参数链接由前端路由重定向，与完整版相同。
- HSTS：Cloudflare 的 Pages 文档没有把它列为默认响应头，所以由我们设置；`.dev` 域名本身也在浏览器的 HSTS 预加载名单里。上线后用 `curl -I` 确认没有重复。
- 本地预览服务器的响应与 `wrangler pages dev` 逐条对比过，12 个地址的状态码和相关响应头完全一致。

## 上线后验收
部署后填写。

| 检查 | 结果 |
|---|---|
| Lighthouse 移动端 / 桌面端 | 未测 |
| 线上 smoke 测试 | 未测 |
| `curl -I`：首页、一个 asset、`/practice-runtime/` 文件、深层链接 | 未测 |

需要你在真实手机上检查：
1. 首页、目录、一节课：没有横向滚动，文字不被截断。
2. 滴定实验：按钮容易点，曲线能看清。
3. 数字逻辑和电路实验：能用手指操作，页面不会跟着乱滚。
4. Python 练习：用移动网络打开，首次加载约下载 13 MB（压缩前），能运行并显示结果。
5. 切换中英文、深浅主题，刷新后保持不变。
6. 学几分钟后关闭浏览器再打开，“我的学习”里的时长还在。
