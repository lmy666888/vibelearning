# Claude Code 任务：M7-S — 免费的纯前端静态演示版（方案 A）

> 使用方式：在仓库根目录启动 Claude Code，然后说：
> “读 `docs/prompts/M7_STATIC_DEMO_PROMPT.md`，按阶段执行。遇到第 7 节列出的操作，必须先停下来问我。”

---

## 0. 目标

不花钱，把 VibeLearning 部署成一个**公网可访问的纯前端静态网站**，放进作品集。

- **保留**：全部交互课、实验、学习时长、本地掌握度模型和复习队列、`/me`（本地数据），以及中英双语、浅色和深色主题、手机布局。
- **关闭**：Google 登录、账号同步、服务器上的事件管道、ETL、导出和删除账号数据、AI。
- **原有的全栈模式不能受影响**：`docker compose`、Render 配置、`render.yaml`、`docs/m7/02_RUNBOOK.md` 都原样保留，以后要上线全栈版本时直接沿用。

平台选 **Cloudflare Pages**（免费版），原因是：
1. Python 练习的运行时 `/practice-runtime/` 需要服务器返回专门的 CSP 和 `Access-Control-Allow-Origin` 响应头（见 `frontend/practiceHeaders.ts` 和 `src/cs/practice/policy.ts`）。Cloudflare Pages 支持用 `_headers` 文件设置响应头，GitHub Pages 不支持。
2. 支持 SPA 回退（用 `_redirects` 把所有路径回退到 `index.html`），站点挂在根路径（`*.pages.dev`），不用改 Vite 的 `base`，也不用改路由的 `basename`。
3. 现在的构建产物约 18 MB，最大的文件是 `pyodide.asm.wasm`（约 8.6 MB）。

**动手前**去 Cloudflare 官网核对免费版的当前限制（单文件大小、文件数量、每月构建次数、带宽），把限制和查询日期写进文档。如果发现有任何一项不满足，先停下来告诉我。

---

## 1. 先读，不要先改

1. 基于最新的 `main`（`9421eb0` 或之后）新建分支 `feat/static-demo`。工作区里的 `.claude/` 不要提交。
2. 通读：`frontend/src/app/router.tsx`、`App.tsx`，账号相关模块（`account/`、`sync/`、`learningTime/` 的上传部分、事件 v3 的上传部分），`analytics/`，`frontend/practiceHeaders.ts`、`src/cs/practice/policy.ts`，`deploy/render/nginx-main.conf`（生产环境现在设置的响应头），`vite.config.ts`，`docs/m6/06_LEARNING_LOOP.md`。
3. 跑测试基线并记下具体数字：前端单元测试、构建、三个浏览器的 E2E。

---

## 2. 构建模式：`static`

- 增加一个构建期开关，例如 `VITE_DEPLOYMENT=static`，以及对应的脚本 `npm run build:static`。**默认构建保持全栈模式。**
- static 模式下：
  - **不能有任何请求发往 `/api/`**。要从入口上避免发出请求，而不是等请求失败了再忽略。为此写测试：E2E 中监听全部网络请求，断言没有 `/api/` 请求。
  - 账号相关的界面一律不显示：登录按钮、账号菜单、同步状态、登录后的 Dashboard 分支、导出和删除账号数据。不要显示一个点了没反应的按钮。
  - 所有服务器端的数据来源都切换成本地实现。M6 已经为未登录用户实现了本地 BKT、复习队列和学习时长，直接复用。
  - AI 和远程分析（PostHog 等）一律关闭，并且相关代码不打进 static 包里。
  - 能用构建期常量裁剪的模块就裁剪掉，让 static 包更小。在汇报里给出两种模式各自的首屏 JS 体积。
- 界面上要诚实说明，但不要打扰用户：
  - 页脚或设置页里写明：“这是静态演示版：学习记录只保存在这个浏览器里，清除浏览器数据后会丢失。”
  - `/me` 和首页的相关位置给出提示：“登录和跨设备同步将在完整版提供。” **不做假的登录入口。**
  - 隐私说明按 static 模式改写：不上传任何学习数据，不使用分析服务。

---

## 3. 路由和响应头

### 3.1 `_redirects`（构建时生成到 `dist/`）
- SPA 回退：`/* /index.html 200`
- 静态资源、`/practice-runtime/`、`/licenses/` 不能被回退规则覆盖。写测试确认：深层链接（例如 `/interactive/stack-heap`、`/experiment/titration`）刷新后能正常打开；旧的查询参数链接仍然能重定向到新路由；资源路径写错时返回 404，而不是 `index.html`。

### 3.2 `_headers`（构建时生成到 `dist/`）
- 把 `deploy/render/nginx-main.conf` 里现有的安全响应头移植过来：CSP、`X-Content-Type-Options`、`Referrer-Policy`、`Permissions-Policy`，以及 HSTS（确认 Cloudflare 本身是否已经设置，避免重复）。static 模式的 CSP 要去掉 `/api/` 相关的 `connect-src`。
- `/practice-runtime/*`：复用 `practicePolicy()` 生成 CSP，origin 用生产域名（用构建期变量传入），再加上 `Access-Control-Allow-Origin: *`、`nosniff`、`no-referrer`，与本地开发时的 `practiceHeaders.ts` 保持一致。写一个测试，比较生成的 `_headers` 与 `practicePolicy()` 的输出，防止两边以后改得不一致。
- 缓存：带 hash 的 `/assets/*` 设为 `public, max-age=31536000, immutable`；`index.html`、`_headers`、`_redirects` 设为 `no-cache`；`/practice-runtime/v<版本>/` 按版本号设为长期缓存。
- 在 `npm run preview:static` 里模拟这些响应头（复用 `vite preview`，或者写一个小的本地静态服务器），让 E2E 跑在与线上一致的响应头之下，尤其要验证 Python 练习能在这些响应头下正常运行。

---

## 4. 测试

- 单元测试：static 模式下的数据来源切换、`_headers` 和 `_redirects` 的生成。
- E2E：针对 `preview:static`，在 chromium、firefox、webkit 三个浏览器各跑一遍下面这些流程，并且全程断言没有 `/api/` 请求、控制台没有错误：
  1. 新访客：首页 → 目录 → 打开一节交互课并完成
  2. 做一个实验（滴定或数字逻辑）
  3. Python 练习能运行（验证 practice-runtime 的响应头）
  4. 答题后打开复习页，能看到本地生成的复习队列；`/me` 显示学习时长
  5. 深层链接刷新，以及旧链接重定向
  6. 切换语言和主题
- 在 CI 里新增 `static` 任务：构建 static 包，并跑上面的 E2E。可以只在 chromium 上跑，另外两个浏览器在部署前手动跑。现有的 CI 任务不能变慢、不能被削弱。

---

## 5. 部署方式

- 新增 `.github/workflows/deploy-static.yml`：
  - 触发方式：手动触发，加上 `main` 的 CI 全部通过之后自动触发。先只启用手动触发，等第一次部署验收通过后，再由我决定要不要打开自动触发。
  - 只部署 CI 通过的那个提交：构建 static 包，然后用 Cloudflare 官方的 wrangler（或官方 Action）上传到 Pages 项目。
  - 部署完成后对线上地址跑一遍 smoke 测试：首页、一节课、一个实验、Python 练习、深层链接、没有 `/api/` 请求。
  - 需要的 secret 和 variable（**值由我自己在 GitHub 填写，你不要接触**）：`CLOUDFLARE_API_TOKEN`（权限只给 Cloudflare Pages 的编辑权限）、`CLOUDFLARE_ACCOUNT_ID`、Pages 项目名，以及 `STATIC_SITE_URL`。
- 新增 `docs/m7/04_STATIC_DEPLOY.md`，写一份我能逐步照做的清单：注册 Cloudflare（不需要绑卡）、创建 Pages 项目（选 Direct Upload，不用 Git 集成，以免绕过我们的 CI）、创建权限最小的 API token、在 GitHub 的 `production-static` 环境里填 secret，然后手动触发第一次部署。还要写清楚：如何回滚（重新部署上一个提交，或者在 Cloudflare 后台回退到之前的部署）、如何下线。
- README 顶部加上线上演示地址，并说明“演示版只保存本地数据；完整版（登录、同步、服务器端学习闭环）可以用 `docker compose up` 在本地运行”。

---

## 6. 上线后验收

我填好 secret、手动触发部署之后：
1. 你对线上地址跑一次 Lighthouse（移动端和桌面端），结果写进 `04_STATIC_DEPLOY.md`。
2. 跑一次线上 smoke 测试，并抽查响应头：用 `curl -I` 检查首页、一个 asset、`/practice-runtime/` 下的一个文件、一个深层链接。
3. 把需要我在真实手机上检查的项目列成一份清单交给我。

---

## 7. 必须先停下来问我的操作

- 第一次部署到公网，以及打开自动部署
- 接触任何 token 或密钥（只能由我自己填写）
- 任何可能产生费用的设置。Cloudflare Pages 免费版不应该收费；如果发现某个必需的功能要付费，先停下来告诉我
- 合并到 `main`

---

## 8. 工程约束

- 全栈模式的所有测试、演练脚本和 CI 任务全部保持通过。
- 不编造：演示版不能出现任何会让人误以为可以登录或同步的界面。
- 新增依赖要说明用途和体积；尽量不加依赖。
- 每个阶段结束都要：typecheck、单元测试、相关 E2E、两种模式的 build 全部通过，然后 commit（conventional commits）、推送 `feat/static-demo`、查看 CI，失败就修，直到通过。

## 9. 汇报格式

1. 做了什么
2. static 包和全栈包各自的首屏 JS 体积与总体积对比
3. 测试结果（具体数字）和 CI 状态
4. Cloudflare 免费版的限制（附查询日期），以及是否满足需求
5. 我需要做的操作清单（按顺序，包括去哪里点、填什么、填到哪里）
6. 已知问题
