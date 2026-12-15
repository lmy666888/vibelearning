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
