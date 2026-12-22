# M5.1 最终实际验证记录

日期2026-11-06（America/New_York）。最终全量运行针对冻结worktree，589个源码/测试/shared文件前后哈希一致；不是依赖历史结果，也不是声称测试了当时尚未生成的commit。源文件与最终提交一致性另经哈希核对。机器ARM64，Node24.20.0，原Python3.13.15 venv，Playwright1.64.0；没有安装依赖。

|检查|Passed|Failed|Skipped|
|---|---:|---:|---:|
|修改前Vitest，88文件|1264|0|0|
|最终Vitest，89文件|1289|0|0|
|最终Pytest|1081|0|27|
| chromium | 264 | 0 | 3 |
| firefox | 253 | 0 | 14 |
| webkit | 253 | 0 | 14 |
|Playwright合计，801案例|770|0|31|
|独立科学参考|704|0|0|
|TypeScript noEmit|命令通过|0|0|
|生产build|命令通过；大包警告保留|0|0|

最终浏览器耗时10.5m。浏览器新增57例（15UX＋4教学场景，均跨3引擎），旧功能全量保留。新增Vitest25例：21独立迁移参考＋覆盖/资源/两项wheel数值测试；后端新增10例离线阶段诊断。实际三浏览器均创建了3D上下文并通过轮/缩放测试，没有以推测不支持为理由跳过新增专项。

## 执行命令

- frontend：`./node_modules/.bin/vitest run`。
- `./frontend/node_modules/.bin/tsc --noEmit -p frontend/tsconfig.json`；frontend：`npm run build`。
- 项目外安全副本backend：`env -i PATH=/opt/homebrew/bin:/usr/bin:/bin HOME=/tmp/m51-safe PYTHONDONTWRITEBYTECODE=1 GIT_DIR=<project>/.git GIT_WORK_TREE=<project> <project>/backend/.venv/bin/python -B -m pytest -q -rs -p no:cacheprovider`。
- frontend：`LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18089 M42B1A_BACKEND=1 M42B1A_SAFE_BACKEND=/tmp/m51-safe/backend M42B1A_PYTHON=<project>/backend/.venv/bin/python ./node_modules/.bin/playwright test --output=/tmp/m51-final-e2e-results`。
- 安全副本：`python -B scripts/validate_science.py --output /tmp/m51-science.json`；原有`check_judge_cloud_plan.py`及`check_m48_release.py`离线检查通过。
- 公开来源页面核验；修改diff审查、秘密模式扫描、.env ignore/未跟踪检查、用户截图和锁文件哈希检查。

安全副本排除.env/凭据/依赖/缓存，复用原venv；155个backend app/tests/shared文件与当前项目逐字节一致。Mock服务是实际本地FastAPI，dotenv关闭、无凭据继承、AI_ENABLED=false；不是前端伪造生成。PostgreSQL测试用临时Unix socket与临时目录，不连接现有DB。GIT_DIR只供只读ignore断言。所有科学算法与容差未改。

## 跳过与未执行

Pytest27：24个真实Judge/worker场景缺少授权隔离运行时，3个Redis测试缺少专用Redis服务。没有为解除跳过安装依赖或启用特权。浏览器31：6真实Judge、3外部持续播放、22既有仅Chromium的浏览器Python/旅程兼容案例。新UX专项未跳过。

LiveGemini0请求；不复用过去审批。真实触控板/手机/OS快捷手势/原生页面缩放、读屏、教师审阅、长时GPU/内存、学习效果研究、公网部署及GitHubCI均未执行。4档缩放为有效视口重排代理。Pytest保留1条上游Starlette TestClient弃用警告，未擅自安装httpx2。

## 开发中发现与修正（不并入最终通过数）

- 初期主要数据流仍推低解释；调整为主要步骤/寄存器/内存在先，次要flow在后。
- 原默认wheel接管页面；共享策略和实际camera数值/页面滚动测试验证修复。
- Surface测试初选不存在的slider，改为实际Surface x数值输入；相机距离浮点误差只使用1e−10数值比较余量，不改科学容差。
- 原物理renderer卸载断言改为“隐藏保留＋重新进入保留选择”，以验证新相机保留要求；六相机preset测试先展开新的details，原状态/数量/内容断言保留。
- 初期canvas未挂载就检查fallback的测试竞态已改为等待真实canvas或失败状态。测试输出目录并发碰撞已隔离，最终仅一个完整套件运行。
- 新复习独立行挤压旧CS几何。首次全量因此中止，未计为通过；复习移入原课程目录，中英72项定位/教学恢复检查通过，再跑最终801例。原几何断言没有放宽。

原始测量与最终源码SHA、各浏览器计数见`M51_VERIFICATION_RESULTS.json`。临时详细日志位于`/tmp/m51-final-e2e.log`、`/tmp/m51-final-vitest.log`、`/tmp/m51-pytest.log`与`/tmp/m51-final-build.log`；临时目录不作为永久存储承诺。
