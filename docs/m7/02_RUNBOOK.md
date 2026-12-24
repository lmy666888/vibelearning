# M7.1 运维手册（Render）

写于 2026-12-22。**目前还没有开通任何资源，也没有部署。** 下面的步骤在本地用同一个镜像演练过（见“演练”），Render 控制台上的操作还没有实际走过。

| 部分 | 内容 | 文件 |
|---|---|---|
| 网站 | 一个容器：nginx 提供页面，并把 `/api/` 转给 Python | `deploy/render/Dockerfile` |
| 数据库 | PostgreSQL 17，不接受公网连接 | `render.yaml` |
| 定时任务 | 每 15 分钟更新复习数据，并检查登录是否可用 | `backend/app/hosted_job.py` |
| 部署 | GitHub 上手动触发，只接受 `main` 上 CI 通过的提交 | `.github/workflows/deploy.yml` |

凭据只由你填写。不要把任何值发到聊天、文档或代码里。

## 环境变量清单（只有名字）
| 名字 | 位置 | 来源 |
|---|---|---|
| `M52_GOOGLE_CLIENT_ID`、`M52_GOOGLE_CLIENT_SECRET` | 网站 | **你填写**（[OAuth 清单](03_GOOGLE_OAUTH.md)） |
| `VL_APP_PASSWORD`、`M52_SESSION_ENCRYPTION_KEY`、`OPS_METRICS_TOKEN` | 网站 | Render 随机生成 |
| `VL_ETL_PASSWORD` | 定时任务 | Render 随机生成；初始化时你要复制一次 |
| `M52_DB_HOST`、`M52_DB_PORT`、`M52_DB_NAME`、`WEB_HOSTPORT` | 两者 | Render 自动关联 |
| `PORT`、`AI_ENV`、`AI_ENABLED`、`M52_ENABLED`、`M52_PROFILE`、`M52_BETA_TENANT_ID` | 网站 | 已写在 `render.yaml`，不是秘密 |
| `PUBLIC_ORIGIN` | 网站 | 可选。只在改用自有域名时填 `https://域名` |
| `RENDER_WEB_DEPLOY_HOOK`、`RENDER_JOB_DEPLOY_HOOK` | GitHub `production` 环境的 secrets | **你填写** |
| `PRODUCTION_URL` | GitHub `production` 环境的 variables | 你填写，网站的 https 地址 |

数据库所有者的连接地址**不放进任何环境变量**，每次在隐藏输入处粘贴。

## 第一次上线
前提：代码已合并到 `main`。区域默认是 `oregon`，建好后不能改；想换就先改 `render.yaml` 的三处 `region`。

1. 按 [OAuth 清单](03_GOOGLE_OAUTH.md) 的第 1–4 步拿到客户端 ID 和密钥。
2. Render → New → Blueprint → 选这个仓库和 `main`。核对页面列出的规格和价格（应为每月约 $14.30），填入两个 Google 值，确认创建。**从这一步开始收费。** 随后到 Blueprint 的设置里关闭自动同步，否则以后每次改动 `render.yaml` 都会自动生效。
3. 记下网站地址，到 Google 控制台补上回调地址（OAuth 清单第 5 步）。
4. 初始化数据库：打开网站服务的 Shell，执行
   ```bash
   cd /app/backend && .venv/bin/python -m app.hosted_admin setup
   ```
   依次粘贴数据库的 **Internal** 连接地址、输入数据库名确认、粘贴定时任务里的 `VL_ETL_PASSWORD`。它会执行 migration 001–005，创建四个权限受限的角色并逐项检查。**如果提示 `owner_cannot_create_roles` 或其他权限错误，立即停下**，说明 Render 不满足前提，需要换方案。
5. 等 30 秒，打开 `https://网站地址/api/v1/learning/readiness`，应看到 `"ready":true`。
6. 邀请自己（同一个 Shell）：
   ```bash
   .venv/bin/python -m app.hosted_admin invite
   ```
7. 在 Render 的通知设置里打开失败邮件。
8. 在 GitHub 建立 `production` 环境，填入上面两个 secrets 和一个 variable。

## 日常部署
GitHub → Actions → Deploy → Run workflow，`commit` 留空表示最新的 `main`。它会检查 CI、触发部署，并一直等到公网地址真的在运行这个提交、登录可用为止。新版本没通过健康检查时，Render 会保留旧版本。

**含 migration 的版本**：先备份，再部署，然后在 Shell 里重新执行 `setup`。`setup` 可以重复执行。每次改生产 schema 都要你先同意。

## 回滚
同一个 Deploy 任务，`commit` 填上一个正常版本的完整 SHA。回滚只换程序，不动数据库；migration 只新增、不删除。**程序会拒绝它不认识的 schema 版本**，所以跨 migration 回滚前要先确认旧版本支持当前版本号；不支持时登录会不可用，匿名学习不受影响。

## 备份
- **自动**：Render 保留过去 3 天内任意时刻。
- **每周手动**：Render 数据库页面 → 网络访问，临时只加入你自己的 IP；然后在自己的电脑上执行
  ```bash
  cd backend && uv run python -m app.hosted_backup backup --folder ~/vibelearning-backups
  ```
  粘贴 **External** 连接地址。它会导出数据，再自动恢复到一个临时数据库，逐表核对行数和内容。完成后**从网络访问里删掉你的 IP**。
- 备份含学习记录，但邮箱只有哈希。文件只对你的系统账户可读，工具拒绝写进 Git 目录。只保留最近 4 份，旧的手动删除。
- 电脑上的 PostgreSQL 17 小版本不能比服务器旧，否则工具会拒绝。原因：17.12 起，旧版 `pg_dump` 导出的文件看似成功却无法恢复，这是演练中发现的。更新方法：`brew upgrade postgresql@17`。
- 不要依赖 Render 页面上的“导出”：所有学习表都强制行级安全，用所有者身份导出能否包含全部数据，没有验证过。

## 恢复数据库
**3 天以内的误操作**：Render 数据库页面 → 恢复到某个时刻。它会建一个**新**数据库（另外收费），原库不变。

**用备份文件**：先在 Render 新建一个空的 PostgreSQL 17 数据库，允许你的 IP，再执行
```bash
cd backend && uv run python -m app.hosted_backup restore ~/vibelearning-backups/文件名.dump
```

两种方式之后都一样：
1. 把 `render.yaml` 里的数据库名换成新库并同步，让网站和定时任务指向它。
2. 在网站 Shell 里执行 `setup`（重新设置角色和密码）。
3. 用备份文件恢复的，再执行一次核对：
   ```bash
   cd backend && uv run python -m app.hosted_backup compare ~/vibelearning-backups/文件名.dump
   ```
4. **重新处理删除请求**：备份之后才删除数据的学习者，记录会随恢复回来。旧库还能打开时，对照 `learning.deletion_receipts` 再删一次。邀请的吊销同理。
5. 确认正常后再删除旧库。

## 吊销邀请
在网站 Shell 里：
```bash
cd /app/backend && .venv/bin/python -m app.hosted_admin revoke
```
粘贴 Internal 连接地址和对方邮箱。立即生效：所有设备退出，之后登录会被拒绝。学习记录保留；对方要求删除数据时，应在吊销**之前**让对方自己在“我的学习”里删除。

## 关闭 AI 生成（kill switch）
网站服务 → Environment → `AI_ENABLED` 设为 `false` 并保存，服务会自动重启。目前就是 `false`，而且真实 AI 在代码里也没有开放；M7 后续加入生成功能时沿用这个开关。课程、实验和登录都不依赖 AI。

需要整体关闭登录时，把 `M52_ENABLED` 设为 `false`，匿名学习继续可用。

## 告警与日志
| 情况 | 你会收到 |
|---|---|
| 部署失败、网站健康检查失败 | Render 邮件 |
| 复习数据更新失败，或登录不可用 | 定时任务以非零状态退出 → Render 邮件，最迟约 15 分钟 |

- 日志是一行一个 JSON：请求编号、功能分组、状态码、耗时。不含 IP、网址、cookie、token、请求内容和邮箱。Hobby 套餐保留 7 天。
- `account_runtime` 且 `state=not_ready` 表示登录未就绪，`code` 是固定原因：`hosted_configuration_incomplete` 缺变量；`hosted_connection_rejected` 数据库角色或 TLS 不符；`migration_required` 需要执行 `setup`；`OperationalError` 或 `PoolTimeout` 连不上数据库。程序每 30 秒自动重试。
- 没有接入单独的错误追踪服务：未处理的错误只体现为 5xx 日志，不会逐条告警。

## 更换密钥
| 哪个 | 步骤 | 影响 |
|---|---|---|
| Google 密钥 | Google 控制台加一个新的 → 更新 Render → 停用旧的 | 无 |
| `VL_APP_PASSWORD` 或 `VL_ETL_PASSWORD` | 在 Render 改值并等重启 → 执行 `setup` | 登录中断几分钟 |
| `M52_SESSION_ENCRYPTION_KEY` | 在 Render 改值 | 正在进行的登录要重来 |
| 数据库所有者密码 | Render 数据库页面更换 | 网站不受影响，它不使用所有者 |

## 演练
```bash
cd backend && uv run python ../deploy/render/rehearsal/rehearse.py
```
约 1 分钟，需要 Docker 和 PostgreSQL 17 工具。它用真正要上线的镜像，在本机走完：先启动后初始化、拒绝未受邀账号、邀请、登录、做一节课、打开实验、第二台设备看到进度、导出、退出、删除、定时任务、备份与恢复核对、吊销、数据库中断后自动恢复，最后检查日志里没有隐私数据。CI 每次都会跑。

**和真实环境的差别**：Google 是模拟的；数据库是容器而不是 Render；`render.yaml` 只通过了 Render 官方格式校验。真实的登录、Render 角色权限、内网 TLS 和邮件告警要在上线时逐项验证。
