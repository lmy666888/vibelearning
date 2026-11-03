# M2.4 — 本地零费用 MVP 架构

日期2026-10-29。仅本机loopback开发演示，不是public deployment。既有分支与大量未提交工作保留；未进行Git commit/push/merge/reset/clean/stash，不开始M3或新增学科Lab。

## 实际用户流程

1. 从仓库根运行`python3 scripts/start_local_mvp.py --check`，再运行`python3 scripts/start_local_mvp.py`。
2. 打开 **http://127.0.0.1:5173/?demo=local**；全局导航保留该query，可在Physics与CS之间切换。首次进入显示本地后端健康状态。
3. Physics保留六个实验、参数/预设/参考模型/可视化/基线比较；本地模式显示确定性学习提示与快照/方程。捕获后改变参数或时间会标旧快照；CS继续用原确定性trace tutor/prediction，不调用模型。
4. CS选题，Reference Visualization回放现有TypeScript参考算法；My Solution显示Browser Python practice。读取更新后的I/O题意，编辑Monaco或plain editor；starter为solve(values)+stdin/stdout，可自行完整重写脚本。
5. 选择一个公开样例，Practice Run懒加载本地WASM。stdout/stderr、语法/运行错误、超限、超时、Stop均有明确状态；代码改变后旧结果标记为旧运行。
6. 仅正常完成时把公开sample index及不可信stdout发给本机`POST /api/v2/cs/practice/compare`。FastAPI选择公开example并复用严格parser和semantic comparator；对heap允许多个合法布局。返回布尔匹配，不返回Accepted或创建官方submission。
7. Official Submit始终不可用。离开、换题或完成会清理本次worker；练习草稿独立保存在`vibelearning.cs.browser-practice.v1`。原`vibelearning.cs.python-drafts.v1`/Solution方法草稿不迁移、不覆盖；加载练习starter仍需确认。

## 通信与authority

```mermaid
flowchart LR
 U[本机学生 / React] -->|参数 / 回放| Z[Zustand与参考物理/算法引擎]
 Z --> D[确定性离线指导 / 快照 / 方程]
 U --> E[Monaco + 独立Practice草稿]
 E -->|有界source和public stdin| I[opaque iframe / CSP]
 I --> W[每次新Blob Worker]
 A[本地固定Pyodide 0.29.3核心资产] --> W
 W --> P[CPython 3.13.2 / WASM]
 P -->|不可信stdout / stderr| U
 U -->|正常完成 / public sample index + stdout| B[本地FastAPI practice/compare]
 B --> C[cs-stdio-v1 parser + 既有comparator]
 C -->|official=false / sample match boolean| U
 X[既有Judge0 + result_unverified] -.-> S[官方Run/Submit仍不可用]
```

Python运行在浏览器WASM，不在FastAPI/macOS Python中执行。宿主Python仅启动可信uvicorn开发服务、测试和纯科学验证，不接收/exec/subprocess学生源码。FastAPI只比较当前公开样例，输入长度/格式受限，隐藏case不进入此接口或前端bundle。

## 文件职责

- `frontend/src/cs/practice/runner.ts`：单活动实例、有界协议、CSP preflight、父页面超时/Abort/清理；frame配置不合格直接load_error。
- `frontend/public/practice-runtime/{frame.html,frame.mjs,worker.mjs}`：opaque中转、Worker创建/终止、WASM Python I/O包装；输出不是可信执行证明。
- `frontend/practiceHeaders.ts`：Vite dev/preview静态资产CSP、opaque origin所需ACAO:*（仅公开静态资产，无credential）、nosniff/referrer策略。不会为API设置宽CORS。
- `frontend/scripts/sync-practice-assets.mjs`：从固定npm包复制core，禁止CDN自动安装；`predev/prebuild`调用。生成资产忽略Git。
- `frontend/src/cs/practice/{PracticePanel,drafts,starters}`：UI、独立草稿、共享候选模板的JSON镜像。Vitest禁止raw Python import，因此不放宽Vite文件访问规则；镜像只含五个公开骨架，不含解答或hidden data。
- `backend/app/cs/practice.py`：独立请求契约，保留原Judge API合同；已有JudgeBoundary限制loopback/production/origin/body size。
- `frontend/src/local/LocalMvp.tsx`：健康状态与Physics确定性指导；`local/mode.ts`是显式demo路径判别，**不是安全认证**。
- `scripts/start_local_mvp.py`：可信开发服务启动器，最小继承环境，禁dotenv和LLM credentials、无Judge0变量、仅127.0.0.1；端口占用不杀原进程。Ctrl+C终止自己启动的进程组。

## 启动与配置边界

```bash
cd /Users/mingyi/Projects/vibelearning-ai
python3 scripts/start_local_mvp.py --check
python3 scripts/start_local_mvp.py
# 若端口被占用，明确选其他本机端口：
python3 scripts/start_local_mvp.py --backend-port 8002 --frontend-port 5175
```

启动器不安装任何依赖；缺现有venv/npm包会停止。当前依赖已按批准安装。dotenv库的`PYTHON_DOTENV_DISABLED=1`早返回行为已检查；不修改或读取backend/.env。两个子进程只继承PATH/TMPDIR/LANG等少数非秘密项，清空LLM key/model，不继承云/Judge0/PYTHONPATH/NODE_OPTIONS。

直接启动普通`npm run dev`或原backend流程仍保留既有平台行为，可能读取原.env；不属于安全零费用启动器路径。单改URL query也不构成后端计费控制。禁止本轮点击普通路径的live AI或访问真实Gemini。推荐用户使用上面的单命令，保护既有有效key不被覆盖。

## 资源管理与实测边界

每次fresh Worker牺牲部分重复初始化开销换取状态隔离/可清理；没有idle Python进程或后台pool。core复制12,288,498 bytes；node_modules、public、外部build各有副本，这是磁盘空间而非首页传输。首次本地practice才请求资产，参考视图不下载runtime，已有真实E2E断言。

一次真实成功的父页面wall time **996ms，包含加载**，Python3.13.2；非p95、非冷启动保证。2026-10-29 06:41:49 UTC采样的4个Chromium headless进程RSS为120464/92336/68272/498640KiB，CPU快照4.4/1.2/0.5/112.4%；包含整页UI/共享进程和测试，不能相加当唯一物理内存，也不能归因为Python专属RSS或峰值。浏览器可能占用一个或更多CPU线程；无硬RAM承诺。只测试3秒有界忙循环，没有OOM/fork/磁盘耗尽测试。

## 扩展与已禁用项

本地模式不能公网托管：runner仅接受本机HTTP和完全匹配CSP；其他静态host没此响应头时fail closed。Firefox/WebKit练习尚未验收，不能假定兼容；其既有平台回归另有结果。没有自动把browser output转official verdict、没有把active server problemVersion1改2、没有删除result_unverified。未来独立server stdio provider仍需设计/审查/真实沙箱、身份、隐藏测试隔离、资源治理和部署批准。
