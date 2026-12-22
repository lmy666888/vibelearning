# M4.6 Verification Log

2026-11-03，America/New_York。本报告区分本轮真实执行、失败过程、重复子集与未执行。测试针对保留此前未提交工作的本地工作树；本次 Git 提交只纳入明确的 Digital Twin allowlist，历史截图和其他工作不一并提交。

## 当前已完成

|检查|实际结果|范围|
|---|---|---|
|TypeScript|passed|含新增源码和 E2E 类型；build 内再次运行 tsc|
|Vitest|**1106 passed /66 files /0 failed/skipped**|完整 suite，不把多轮/子集加总|
|Production build|passed|原 Monaco 及新增 Scene 大 chunk warning 保留|
|Pytest 安全副本|**960 passed /27 skipped /1 deselected**|4.38s，另 1 个既有 TestClient/httpx deprecation warning|
|原 Git/.env 元数据|**1 passed**|原目录禁 dotenv，只检查 ignored/not tracked，不读值|
|安全专项|**213 passed**|原 179 + 新 context 34，是完整 Pytest 的子集|
|原科学验证|**6 experiments /704 samples passed**|seed=20261015，原引擎与容差未改|
|新增 Chromium 第一轮|7 passed|初始 7 场景；后新增 pending cancellation|
|受影响 Chromium 专项|18 passed|新增 8 + 原 Assistant 5 + consolidation 5，非全套|
|冷启动 debug 专项|3 passed|三个浏览器；不作为完整 suite 的替代|

完整三浏览器 **476 passed /31 skipped /0 failed**，507 total，6.6m。最后 HTTP deadline 补强后另跑受影响三浏览器 **54 passed /0 failed/skipped**；完整套件与最后专项分轮记录，不重复加总。新增 2 个 timeout/cancel 单测已包含在 1106。

## 命令与安全环境

前端 cwd `/Users/mingyi/Projects/vibelearning-ai/frontend`：

```sh
npm run typecheck
npm test -- --silent=false
npm run build
M42B1A_BACKEND=1 M42B1A_SAFE_BACKEND=/tmp/m46-safe/backend M42B1A_PYTHON=/Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18061 ./node_modules/.bin/playwright test --output=/tmp/m46-twin-frozen-e2e
```

后端安全副本仅复制 app/tests/shared/scripts 等非凭据文件，不复制 .env、venv、Git、cache；清空环境。cwd `/tmp/m46-safe/backend`：

```sh
env -i PATH="$PATH" /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B -m pytest -p no:cacheprovider -q -k 'not test_backend_env_is_ignored_and_not_tracked' --junitxml=/tmp/m46-twin-backend.xml
env -i PATH="$PATH" /Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python -B -m pytest -p no:cacheprovider -q tests/test_assistant_gateway.py tests/test_mock_gateway.py tests/test_gemini_prep.py tests/test_cs_readiness.py tests/test_learning_context.py
```

原 backend cwd 单独执行 `PYTHON_DOTENV_DISABLED=1 AI_ENABLED=false` 和相同清空环境，仅运行 `tests/test_environment.py::test_backend_env_is_ignored_and_not_tracked`。科学在安全 root 执行 `python -B scripts/validate_science.py --output=/tmp/m46-twin-science.json`。

新 Mock 的真实 browser→FastAPI 请求使用已有 venv、单 worker、loopback 18061，生产 runtime 不默认开放；原 Mock E2E 另以明确 safe backend/python 启动各自临时服务。没有响应伪装成 Gemini。

## 新增检查内容

- 定向拓扑、flow 所属 step/connection、cache/stack、冻结、seek/speed/cleanup、worst-case byte limit；seeded 排序与独立 numeric sort、BST 中序/Set 与 hash lookup 对照。
- context 最小化/跨 Lab/ID/版本/类型/数组/未知字段；output hallucinated ID、执行动作/grade/URL 字段拒绝；真实 HTTP grant/digest/replay/CSRF/Origin/runtime/quota fail-closed。
- 中文严格资源过滤、显式 opt-in、真实目录 ID、缓存/TTL、禁用 adapter 空结果；原视频 canonical/嵌入测试保留。
- Circle 恒等式与特殊角；SHM 能量、力、独立差分、quarter-cycle、输入域；不修改原物理/数学引擎。
- 真实 WebGL 相机图像变化（鼠标及键盘）、组件/flow、旧答案标签、pending preview cancellation、mobile tabs/overflow、WebGL 故障 fallback、科学模块练习与 context。
- 共享几何/material 只 dispose 一次；实际资源往返测量另见 PERFORMANCE，不能升级为无泄漏证明。

## 失败与纠正过程

1. 首次尝试写 Scene/test 时 cwd 已在 frontend，仍使用 frontend 前缀，两个重定向失败；未生成目标文件。随后在项目根目录正确写入并执行测试，没有把这次命令当通过。
2. 初次完整 unit：978 passed /7 failed。失败均是旧测试“默认有跨语言资源”的断言；新增严格语言需求下改为默认同语言空态，并在专门跨语言/normalization/stage 测试显式 opt-in，原归属/嵌入/审核断言保留。
3. review 自动加载使旧只读保护发现 loaded 状态变化：1065 passed /1 failed。改为明确展开 review 时才加载；全部原保护断言保留，随后 1106 全量通过。
4. 第一轮全 E2E：449 passed /6 failed /49 skipped，504 total。6 失败是两个原中文视频旅程×3浏览器，补显式跨语言同意；其中 18 个 Mock 用例因当轮未传 safe backend/python 而 skip，不冒称通过。后续命令已补齐。
5. 下一轮全 E2E：474 passed /2 failed /31 skipped，507 total。Firefox/WebKit 的原 DEV debug 队列为空；当轮过程中有源码/HMR 更新，未作为冻结发布验证。没有删除或放宽该用例；重启冷 dev server 后原用例 3 浏览器全部通过。随后冻结源码重新跑完整套件；不将“子集重试通过”冒充完整通过。
6. TypeScript 曾发现新增 E2E 的隐式 this、直接 process 类型以及视觉模块 union facts 类型，均修正为真实类型；未安装其他依赖或放宽 tsconfig。

## 跳过与未执行

后端 27 skip：既有真实 Judge、专用 Redis/运维条件；1 deselected 为副本缺 Git 元数据，原目录另测。正常 browser 31 skip 为既有真实 Judge、默认 live video opt-in、非 Chromium practice 等条件。真实 Gemini/外部视频搜索、付费 API、生产身份/分布式计费、真实沙箱、真实手机/辅助技术、中国大陆网络、人工教学批准、GitHub CI、公网部署 **Not Executed**。

主要本轮日志位于 `/tmp/m46-twin-{unit-final5,build-final2,backend,security,adjust,cold-debug,frozen-e2e}.log` 与 science/performance JSON；/tmp 可被清理，以上命令可复现。没有读或记录实际凭据。


## 最终补强与控件观测

新 HTTP client 复用 `withTutorDeadline`，每请求 3 秒上限、父 signal 取消、清理 timer；backend 仍本地同步 Mock/2 秒读 body，真实外部预算为零。末次完整 unit 1106/66 files、build 和 54 项三浏览器受影响旅程通过。没有因这次补强删断言或只验证 happy path。

`scripts/verify_twin_controls.mjs` 的生产 preview Chromium 独立检查：raycast selection、exploded、transparent、isolation、keyboard orbit、camera reset、fullscreen 进/退、卸载后原 WebGL context isContextLost=true 与 canvas 移除，9 项为 true。它不是新增 Playwright suite 数量，也不证明驱动显存无泄漏。初次脚本对 headless Escape 的假设使退出后的首页点击超时；使用产品本身 toggle 后完整通过。

本地真实 capabilities 再读：externalEnabled=false，productionIdentityReady=false，executionEnabled=false，Judge status=disabled、ready=false。14 原截图 SHA-256 一致，原科学核心/Judge/external provider/部署路径无 tracked diff。静态检查和提交候选快照验证按下方最终审查补记。

最终文本/构建产物常见 private-key/PAT/Google-key/credential-URL 模式扫描：66 项 allowlist 与 dist JS 无命中；不读取 .env，不证明不存在所有形式 secret 或历史问题。依赖/源核心/14 张截图核验通过。


## 提交候选独立快照

以明确 66 文件 index 生成 tree，`git archive <tree> frontend shared` 到项目外临时目录，仅复用已安装 node_modules（未安装依赖）。独立候选 TypeScript passed、**1072 Vitest passed /64 files /0 failed/skipped**、production build passed，原大 chunk warning 保留。比工作树 1106 少的 34 项是此前未提交 reviewer package/consent 的测试，未混入本次提交；并非跳过或删除本轮测试。完整 E2E 是保留旧工作区的 507-case 运行，未冒称另跑过整个候选快照 E2E。

仅 Physics 模块入口的 index hunk 被提交；旧 pointer-capture 修复仍未提交。候选源码 TS/unit/build 证明不依赖那些排除文件。最终 staged diff/whitespace/allowlist、普通模式 secret 扫描与 Git parent 复核后创建本地提交，不 push/rewrite。
