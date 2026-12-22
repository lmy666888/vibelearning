# M7.1 托管平台选择

价格和限制都在 **2026-12-22** 从各平台官网读取，美元，不含税。还没有注册账号、开通服务或花钱。

## 结论
**推荐 Render，约 $14.30/月**：数据库由平台托管，可恢复到过去 3 天内任意时刻，费用基本固定，任务失败会通知。
想更省钱就选 **Railway，估计 $5–8/月**，但自建数据库角色后，数据库本身要自己负责。

## 应用需要什么
| 需求 | 依据 |
|---|---|
| 一个常驻后端进程，512 MB 内存足够 | 本地实测：后端 68 MB、nginx 26 MB、PostgreSQL 88 MB；空闲时测的，没有做并发压测 |
| PostgreSQL 17，1 GB 存储 | 刚初始化的数据库 9 MB |
| 能自建数据库角色 | API、ETL、邀请、迁移各用一个最小权限角色 |
| 每 5–15 分钟跑一次 ETL | 更新复习队列；登录用户的新作答不用等 ETL 就会显示 |
| 前后端同一主机名、HTTPS | `__Host-` Cookie 和 CSRF 检查 |
| 备份能恢复到新实例 | M7.1 要求做恢复演练 |

**不再需要 `BYPASSRLS`。** 原来的 ETL 角色要这个权限，不少托管数据库不提供。我在本地临时环境里改用普通角色，加一条只对它生效的行级安全策略，登录 → 作答 → ETL → 复习页全程通过（`test:local` 3/3）。正式采用时需要一个新的 migration 005，只新增、不改旧的。

## 对比
部署形式都一样：一个容器里放 nginx 和后端，一个 PostgreSQL，一个定时 ETL。

| | Render（推荐） | Railway | DigitalOcean VPS 自管 |
|---|---|---|---|
| 每月 | 应用 $7 + 数据库 $6 + 存储 1 GB $0.30 + 定时任务最低 $1 = **$14.30** | 订阅 $5，含 $5 用量；按 0.3–0.6 GB 内存估算 **$5–8** | 2 GB 机器 $12 + 每日备份 30% = **$15.60** |
| 费用上限 | 固定规格，流量超出 5 GB 另计 | 可设硬上限，到了会停服务 | 固定 |
| 数据库 | 平台托管，256 MB / 0.1 CPU | 单节点容器，平台维护镜像；用 SQL 改角色后，数据库不再属于支持范围 | 全部自己维护 |
| 备份恢复 | 自动；过去 3 天内任意时刻，恢复到新实例 | 手动开启一次；可恢复到过去约 4 周内任意时刻，也有每日快照，都能恢复到新服务 | 整机备份；数据库备份要自己做 |
| 定时任务 | 有，失败会通知 | 有，最短间隔 5 分钟 | 自己配置 |
| 区域 | 美国 3 处、法兰克福、新加坡 | 美国 2 处、阿姆斯特丹、新加坡 | 未比较 |
| 部署难度 | 低 | 低 | 高：系统更新、证书、监控都要自己管 |

### 免费额度为什么不够用
- **Render 免费版**：15 分钟没人访问就休眠，唤醒约 1 分钟；免费数据库 30 天后过期，再过 14 天删除，且没有备份。
- **Railway 免费版**：每月 $5 用量，定位是可以休眠的小应用。

### 没有入选
- **Fly.io**：最便宜的托管数据库 $4/月，加一台 512 MB 机器共 $7.69。但有用户反映托管数据库不允许自建角色，而我们依赖它；官网没有找到明确说明。下一档数据库是 $38/月。
- **Neon（只做数据库）**：按官网单价，最小规格常驻约 $19/月。ETL 每隔几分钟就会唤醒它，省不下休眠的钱。
- **Hetzner**：CX23 €5.99/月，更便宜，但查询时标着“not available”，而且同样要自己维护。

## Render 方案的风险
- 数据库只有 0.1 CPU。20 人以内的邀请测试应该够用，但没有实测；不够可以升到 $19/月（1 GB 内存）。
- 官方文档提到可以用 `CREATE USER` 建用户，但没有列出默认用户的全部权限。开通后第一步就验证自建角色和行级安全；如果不行，立即停下来换方案。
- 恢复窗口只有 3 天（工作区升到 $25/月的 Pro 才有 7 天）。计划另外每周导出一份备份。
- 平台自带的子域名可以直接用；自有域名另付费，不是上线的前提。

## 选定之后
1. 我准备配置文件、部署脚本、手动触发的 CI 任务、migration 005、生产数据库连接配置、运维手册，并在本地临时数据库做一次恢复演练。这些都不花钱。
2. 你注册账号、绑定付款方式、创建 Google OAuth 凭据，并自己把密钥填进平台。
3. 你确认后，才执行第一次部署。

## 来源
- Render：[价格](https://render.com/pricing)、[免费版限制](https://render.com/docs/free)、[数据库恢复](https://render.com/docs/postgresql-backups)、[数据库用户](https://render.com/docs/postgresql-credentials)、[定时任务](https://render.com/docs/cronjobs)、[区域](https://render.com/docs/regions)
- Railway：[价格](https://docs.railway.com/reference/pricing/plans)、[数据库职责划分](https://docs.railway.com/databases)、[备份](https://docs.railway.com/volumes/backups)、[时间点恢复](https://docs.railway.com/volumes/point-in-time-recovery)、[定时任务](https://docs.railway.com/cron-jobs)、[费用上限](https://docs.railway.com/pricing/cost-control)、[区域](https://docs.railway.com/deployments/regions)
- 其他：[DigitalOcean](https://www.digitalocean.com/pricing/droplets)、[Fly.io 价格](https://fly.io/docs/about/pricing/)、[Fly.io 托管数据库](https://fly.io/docs/mpg/)、[Fly.io 自建角色的用户反馈](https://community.fly.io/t/how-to-deploy-zitadel-auth-container-with-fly-io-managed-postgres/25854)、[Neon](https://neon.com/pricing)、[Hetzner](https://www.hetzner.com/cloud/cost-optimized/)
