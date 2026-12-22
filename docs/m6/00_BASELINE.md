# M6 测试基线（M6.0，提交 db4309e 上测得，2026-12-15）

之后任何阶段都不能让这些数字变差。

| 套件 | 命令 | 结果 |
|---|---|---|
| Typecheck | `npm run typecheck` | 通过 |
| 前端单元测试 | `npm test` | 93 个文件 / **1315 通过** |
| 后端 | `uv run pytest -q --ignore=tests/test_m52_gate_v2_unit.py` | **1141 通过**，31 跳过，2 失败（见下） |
| 后端 gate 单元测试 | `uv run python -m unittest tests/test_m52_gate_v2_unit.py tests/m52_foundation_unit.py` | 75 OK |
| E2E（chromium） | `npx playwright test --project=chromium` | **258 通过**，21 跳过，4 失败（见下） |
| Build | `npm run build` | 通过；有大 chunk 告警 |

## 已知、可接受的失败
- `test_m52_gate_v2_unit.py` 在导入时安装进程级 audit hook，禁止子进程和 socket；**直接用 pytest 收集会让后续 58 个测试连锁失败**（裸跑 `uv run pytest` 结果是 3 failed / 55 errors）。它本来就是设计成用 unittest 单独跑的。M6.1 会把它加入 pytest 的 `collect_ignore`，让裸命令也干净。
- `test_actual_main_composition_uses_dedicated_postgres`、`test_migration_owner_runtime_and_inviter_least_privileges`：需要特定的专用 PostgreSQL 集群（`exact_private_cluster_required`），属于“需要真实数据库”的用例，跳过。
- `e2e/ml-lab.spec.ts`（4 个）：依赖开发者 ML 后端，应使用 `playwright.ml-lab.config.ts` 运行，在主配置下失败属于预期。

## 性能基线
- 首屏 JS（index + modulepreload）：**312 KB gzip**（预算 250 KB）。最大的是 `i18n` 141 KB（全部翻译被同步加载）和 `index` 100 KB。
- 大 chunk：`MonacoPython` 699 KB gzip、`Scene`（three.js）144 KB gzip，两者已经懒加载。

## M6.1 结束时
| 套件 | 结果 | 相比基线 |
|---|---|---|
| 前端单元测试 | 96 个文件 / 1337 通过 | +22 |
| 后端 `uv run pytest`（裸命令） | 1141 通过 / 31 跳过 / 2 失败（需要专用数据库） | 现在用裸命令即可跑干净 |
| E2E chromium | 263 通过 / 22 跳过 / 4 失败（ml-lab，原因同上） | +5（新增 `m6-navigation`；截图 spec 默认跳过） |
| E2E `m6-navigation`，三浏览器 | 15/15 | 新增 |
| 首屏 JS（gzip） | 302 KB | −10 KB（ProductApp 改为懒加载，抵消了 react-router 约 20 KB） |

## M6.2 结束时
| 套件 | 结果 | 相比 M6.1 |
|---|---|---|
| 前端单元测试 | 100 个文件 / 1379 通过 | +42（learningTime 引擎、选举、存储契约、聚合、tracker 接线） |
| 后端 `uv run pytest` | 1141 通过 / 31 跳过 / 2 失败（需要专用数据库） | 不变（M6.2 没有改后端） |
| E2E chromium 全量 | 267 通过 / 25 跳过 / 5 失败 → 修复后 4 失败（ml-lab） | +4 |
| E2E `m6-navigation` + `m6-learning-time` + `assistant`，三浏览器 | 45/45 | 新增 `m6-learning-time` 5×3 |
| 首屏 JS（gzip，index.html 中所有 JS 之和） | 307.6 KB | 0（学习时长 runtime 是独立 chunk，6.4 KB gzip，异步加载）。注：M6.1 报告的 302 KB 统计口径不同，同口径下 M6.1 也是 307.6 KB |

`assistant.spec` E 的失败是测试竞态：点击实验室链接后马上点击助手按钮，点中的是旧工作区里即将卸载的按钮。在 M6.1 代码上也能稳定复现。已修复：测试改为等 CS 工作区出现后再点击。

## M6.3 结束时
| 套件 | 结果 | 相比 M6.2 |
|---|---|---|
| 前端单元测试 | 103 个文件 / 1408 通过 | +29（解释器已知答案轨迹 13、课程与 spec 校验 12、Lesson Player 交互 4） |
| 后端 `uv run pytest` | 未运行 | M6.3 没有改后端 |
| E2E chromium 全量 | 273 通过 / 26 跳过 / 4 失败（ml-lab，需要 ML 后端，与之前相同） | +6 |
| E2E `m6-navigation` + `m6-learning-time` + `m6-lesson-player` + `assistant`，三浏览器 | 60/60；`m6-lesson-player` + `m6-navigation` 连跑 3 次 90/90 | 新增 `m6-lesson-player` 5×3 |
| 首屏 JS（gzip，同一脚本在同一台机器上构建 HEAD 对比） | 305.4 KB（M6.2 同口径 304.8 KB） | +0.6 KB（分类体系里的课程注册表）。解释器、原语和 5 门课都在懒加载 chunk 中：LessonRoute 4.1 KB、adapters/引擎 5.5 KB、每门课 3.7–6.7 KB |

M6.3 修复了一个已有 bug：目录页连续快速改两个筛选条件时，第二次会用旧的 URL 覆盖第一次（persona 1 E2E 在 chromium 上偶发失败时暴露）。现在 `set` 读取最新的 `window.location.search`。

## M6.4 结束时
| 套件 | 结果 | 相比 M6.3 |
|---|---|---|
| 前端单元测试 | 107 个文件 / 1441 通过 | +33（滴定与解析值对照 14、门级仿真与关卡 10、引擎核心与物理 adapter 8、学习时长路由 1） |
| 后端 | 未运行 | M6.4 没有改后端 |
| E2E chromium 全量 | 276 通过 / 27 跳过 / 4 失败（ml-lab，需要 ML 后端，与之前相同） | +3 |
| E2E M6 全部（navigation、learning-time、lesson-player、lab、assistant），三浏览器 | 69/69 | 新增 `m6-lab` 3×3 |
| 首屏 JS（gzip，同口径） | 305.9 KB | +0.5 KB（实验注册表）。TitrationBench 8.6 KB、LogicBench 13.0 KB 懒加载 |

引擎对照数字见 `ENGINE_VALIDATION.md`。

## M6.5 结束时
| 套件 | 结果 | 相比 M6.4 |
|---|---|---|
| 前端单元测试 | 109 个文件 / 1453 通过 | +12（`src/review`：模型向量、evidence、上传、解析、理由文字、账号检查竞争） |
| 后端 pytest | 1152 通过 / 31 跳过 / 2 失败（基线已知，需要 55432 专用配置和迁移 owner 角色） | 相比 M6.2 的 1141 多 11：模型 5、闭环 5、P2 浏览器 1 |
| 后端门禁单元测试（`test_m52_gate_v2_unit`、`m52_foundation_unit`） | 75/75 | 更新了 3 条守卫断言：head 004 被接受、导出白名单加入 `event_outbox`、删除表清单加入 `event_outbox` |
| E2E chromium 全量 | 278 通过 / 29 跳过 / 4 失败（ml-lab，需要 :8000 上的 ML 后端；在 `c0de527` 上同样失败） | +2 |
| E2E M6 规格（navigation、learning-time、lesson-player、lab、review），三浏览器 | 60/60；assistant 两个规格 24/24 | 新增 `m6-review`（P5）2×3 |
| P2 E2E（临时 PostgreSQL + mock OIDC，`backend/tests/test_m65_browser.py`） | 1/1 | 新增 |
| 首屏 JS（gzip，同口径） | 304.6 KB | −1.3 KB。Review 页面 3.7 KB 懒加载 |

**闭环相关**：migration 004 只做加法；没有新增依赖。完整设计见 `06_LEARNING_LOOP.md`。

## M6.6 结束时
| 套件 | 结果 | 相比 M6.5 |
|---|---|---|
| 前端单元测试 | 112 个文件 / 1473 通过 | +20（电路 19、顶部导航列表 1 等） |
| 后端 pytest | 1152 通过 / 31 跳过 / 2 失败（基线已知） | 相同；后端代码没有改动 |
| 后端门禁单元测试 | 75/75 | 相同 |
| E2E chromium 全量 | 286 通过 / 30 跳过 / 4 失败（ml-lab，需要 ML 后端，与之前相同） | +8 |
| E2E M6 规格 + assistant，三浏览器 | 108/108 | 新增 `m66-circuit` 4×3、`m66-a11y` 4×3 |
| P2 浏览器测试（临时 PostgreSQL + mock OIDC） | 1/1 | 相同 |
| 首屏 JS（gzip，`index.html` 引用的 JS） | 135.2 KB | 304.6 KB → −56% |

`e2e/cs.spec.ts` 的“lifecycle cleanup”在 M6.5 提交上也会偶发失败（重复 10 次失败 4 次）：测试连续点两个链接，第一个页面还没渲染就又切回来。现在先等物理页面出现，重复 10 次全过。

### Lighthouse 前后对比
本地 gzip 静态服务器，模拟限速，每格取 3 次的中位数；格式为 性能 / 可访问性，LCP，CLS。“最佳实践”始终为 96（未登录时 `/api/auth/me` 返回 401 会记一条控制台错误）。

| 页面 | M6.5 手机 | M6.6 手机 | M6.5 桌面 | M6.6 桌面 |
|---|---|---|---|---|
| `/` | 83/96，4056 ms，0.119 | 95/100，2869 ms，0 | 99/96，812 ms，0.072 | 100/100，689 ms，0 |
| `/catalog` | 100/98，755 ms*，0.057 | 95/100，2868 ms，0 | 100/95，—，0.024 | 100/100，648 ms，0 |
| `/interactive/pl-evaluation-strategy` | 99/96，—，0.062 | 94/100，3021 ms，0 | 100/96，739 ms，— | 100/100，689 ms，0 |
| `/experiment/acid-base-titration` | 99/97，—，0.062 | 94/100，3018 ms，0 | 100/97，733 ms，— | 100/100，688 ms，0 |
| `/experiment/digital-logic-adder` | 90/97，3604 ms，0.062 | 94/100，3019 ms，0 | 100/97，733 ms，— | 100/100，688 ms，0 |
| `/review` | 91/100，3456 ms，0.037 | 95/100，2872 ms，0 | 100/95，726 ms，— | 100/100，651 ms，0 |
| `/settings` | 100/100，—，0.056 | 95/100，2866 ms，0 | 100/96，—，0.020 | 100/100，648 ms，0 |
| `/me` | 86/96，754 ms*，0.271 | 95/100，2871 ms，0 | 97/93，—，0.112 | 100/100，650 ms，0 |

“—”表示当时没有单独记录。

\* M6.5 的 `/catalog` 手机 LCP 量到的是页脚声明，不是页面内容（已核对 LCP 元素）；现在量到的是页面标题。`/me` 很可能相同，但没有核对。所以部分页面手机性能分下降 5 分左右，不代表内容出现得更晚，但也不能当作提速来宣传。

M6.0 的首页是手机 100/100、755 ms，桌面 100/96、206 ms。M6.6 的手机首页仍比 M6.0 慢，主要因为多了路由、账号和目录数据；真正要回到 1 秒以内需要服务端渲染或静态首屏，本阶段没有做。

`/review` 和 `/interactive` 的数字来自最终构建；其余页面来自前一个构建，两者只差加载占位和页面最小高度的 CSS。

## M6.7 结束时
| 套件 | 结果 | 相比 M6.6 |
|---|---|---|
| 前端单元测试 | 1473 通过 | 相同 |
| 后端 pytest | 1155 通过 / 31 跳过 / 2 失败（基线已知） | +3（`test_m67_local_stack.py`） |
| 后端门禁单元测试 | 75/75 | 相同 |
| E2E chromium 全量 | 286 通过 / 30 跳过 / 4 失败（ml-lab，与之前相同） | 相同 |
| E2E M6 规格 + assistant，三浏览器 | 108/108 | 相同 |
| 本地演示（临时 PostgreSQL，不经过 Docker） | 3/3：页面与电路、登录→答题→ETL→复习、浏览器 Python | 新增，约 15 秒 |
| 从干净副本安装并构建前后端 | 通过 | 新增 |
| `docker compose up --build`，首次（本机无项目镜像，需下载基础镜像） | 110 秒后可用 | 新增；取决于网速 |
| 再次启动（镜像已构建） | 8 秒 | 新增 |
| Docker 上的浏览器检查 `npm run test:local` | 3/3；换端口 9010 后再跑 3/3 | 新增 |
| `docker compose down` 后再启动 | 数据仍在，重复初始化不报错 | 新增 |
| `deploy/nginx.conf`（生产） | `nginx -t` 通过；只检查了语法 | 加了 gzip |

**Docker 实测发现并修复的问题**：Python 练习能运行，但与示例答案的比对被拒绝，因为后端只接受本机请求，而容器里的请求来自 nginx。只在本地演示服务器里放行了这一个比对接口（它不执行代码，端口也只绑定本机）；共用的限制没有放宽，提交代码判题仍被拒绝，并有测试。
