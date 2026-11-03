# M2.4 — Local MVP Acceptance

日期2026-10-29。结论：**具备本地可演示的真实Python练习基础；不是正式Online Judge或public production服务。** 单独批准了Pyodide本地项目依赖与浏览器练习测试；未批准paid API/云基础设施。

## A–D. 项目状态、决定、真实执行与功能

| 范围 | 当前实际交付 | 依赖／限制 |
|---|---|---|
| Physics | 六个既有实验、参数、确定性模型、交互画布/基线/科学验证保留；新增本地离线快照/方程/学习提示 | 不是生成式AI，不推断用户掌握程度 |
| CS参考 | 列表、树、堆参考算法/可回放trace/预测指导保留 | TypeScript参考trace，不是学生Python trace |
| Editor | 本地Monaco与plain fallback；五个题目ID保留；练习I/O题意/骨架/独立草稿 | 不迁移或覆盖旧Solution draft；加载starter需确认 |
| Practice Run | **真实Pyodide0.29.3 / CPython3.13.2**；运行一个公开sample，显示stdout/stderr、错误/超限/超时；Stop/导航/换题清理 | `browser_practice_v1`，本机HTTP＋审查过的响应头，目前Chromium |
| Comparison | 新`/api/v2/cs/practice/compare`复用backend parser/comparator，只比较公开case | browser输出不可信，返回official=false，不创建verdict/submission |
| Official Submit | local模式始终不可用；原server gates保留 | `result_unverified`等未解除，无真实server sandbox |
| AI Tutor | CS原确定性指导＋Physics离线指导；本地mode阻断live request | 没有Gemini调用、生成式聊天/AI action planning的本轮live验收 |
| General | 健康状态、导航保留demo query、中英本地化、移动布局、旧结果标识、加载/错误状态 | 非demo URL仍是原平台行为，不应作为零费用路径使用 |

架构选择：本地browser practice＋public sample backend comparison，保留未来secure server Judge；Docker仅只读评估，不启动。无AWS、VM、privileged、Docker socket、主机网络更改或新学科Lab。

## E. 修改文件

完整清单见[开发日志](development/2026-10-29-m24-local-mvp.md)。主实现：`frontend/src/cs/practice/`、`frontend/public/practice-runtime/`、`frontend/practiceHeaders.ts`、`backend/app/cs/practice.py`、`frontend/src/local/`、`scripts/start_local_mvp.py`。旧Judge入口仅追加独立router；未改旧executor/readiness/governance或物理引擎。package/lock固定依赖，README和i18n更新。

## F. 当前实际验证

| 检查 | 本轮已取得结果 | 判读 |
|---|---|---|
| Pytest（项目外副本，禁.env与cache） | **748 passed / 27 skipped / 1 deselected**，2.42s | 25个本轮新增用例；21 live Judge +3 live operations +3 Redis跳过，不能说runtime已安全；Git metadata项另查 |
| Vitest | **345 passed / 0 failed** | 包括practice边界/draft/本地AI阻断/负电荷快照/中英合同；无外部模型 |
| Playwright全平台 | 最终 **235 passed /26 skipped**，2.7min | 旧三浏览器平台回归；10个practice检查在Firefox/WebKit各skip，另6个既有live skip |
| 专项Chromium＋真实FastAPI | 最终 **10 passed**，32.3s，含真实Monaco→Python快捷键链路 | 9项执行真实Python的测试组＋1项Mock缺CSP拒绝；其中comparison-outage刻意Mock。成功/错误/5ID/timeout/Stop/cleanup/mobile/中文均覆盖 |
| TypeScript | `tsc --noEmit` exit0 | 无新Node类型依赖；有现有大bundle warning不作为type错误 |
| Production build | exit0，输出项目外`/tmp/vibelearning-m24-dist` | 本地静态资产包含，无Runtime CDN；主JS约713KB、Monaco懒加载JS约2.72MB，现有体积债务未重构 |
| Scientific validation | **6实验 /704指标样本**，status=passed | 各自容差内；固定域/seed，不代表一切现实物理情境 |
| Offline AI evaluation | 336个路由案例、48/48 mock输出合同断言；252越权企图、0实际越权执行 | 312项仍需语义分类；不是Gemini准确率，未掩盖现有候选路由局限 |
| Frontend dependency audit | **0 reported vulnerabilities** | `npm audit --json`；不是完整WASM供应链证明 |
| Backend dependency audit | **Not Executed** | 当前venv无pip_audit，本轮未安装额外工具；既有后端依赖未修改 |
| Safe launcher | `--check`通过；8002/5175实启，health200、executionEnabled=false、CSP存在 | 不加载原.env，只运行可信开发服务；占用端口不杀原进程 |
| AWS/realJudge/Gemini/CI | **Not Executed** | 不在本轮授权范围，未访问账户/远端CI |

最终补充结果/命令、失败修正和时间均以日志记录为准，不将初次失败报成通过。默认E2E中Python是真实WASM，比较HTTP为Mock；只有明确标注real-comparison的专项使用真实本地FastAPI。

## G. 资源观测

宿主arm64/48GiB/18CPU；Docker现有aarch64/7.75GiB配置内存、0运行容器，未启用为执行节点。core文件12,288,498bytes，约11.72MiB；参考视图不请求runtime。真实成功一次含加载wall996ms（早期样本），非冷/热或p95保证。

2026-10-29 06:41:49UTC，测试期间4个headless Chromium进程RSS120464/92336/68272/498640KiB、CPU4.4/1.2/0.5/112.4%快照；最大约487MiB，包含UI和共享进程，不能当独立Pyodide占用或唯一内存总额。未测峰值/长期泄漏/恶意OOM，没有硬RAM限制。仅3秒有界忙循环，不进行破坏性压测。

## H–I. 安全边界和禁用项

详见[安全文档](CS_JUDGE_M24_PRACTICE_RUN_SECURITY.md)。opaque iframe＋CSP、单worker、父页面deadline、有限消息降低局部风险；PythonJS桥接及浏览器资源/漏洞风险仍存在。学生可伪造practice结果，后端只能比较候选输出，不能认证运行来源。隐藏case未发送浏览器，Official Submit未启用，任何匹配都不是官方Accepted。新practice协议没有把active server problemVersion1改2。

## J. 公开展示前剩余步骤

本机屏幕演示可使用当前入口。若要让外部用户执行代码，需要另审公网origin/CSP/response headers、完整第三方notice/SBOM/漏洞基线、浏览器兼容性/资源恢复，以及身份/配额/持久化与数据政策；不能直接把本地Vite服务暴露公网。正式Judge仍需独立server provider设计、可信control metadata、真实sandbox隔离和安全测试及单独部署/启用批准。本次不开始这些工作或M3。

## K. 费用与停止确认

没有激活或调用paid服务，没有购买域名/订阅/试用、登记付款、创建云资源或开启计费；未调用Gemini。仅批准后下载免费项目内依赖/许可证，复用已有本地工具。`.env`未读/改/提交，原有效key保留。没有Git commit/push/merge/reset/clean/stash，交付后停止。
