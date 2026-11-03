# M2.2 — Security and Real Acceptance Test Plan

日期2026-10-29。状态：**应用门槛与Mock已实施；VM／真实runtime／隔离未授权、未测试。** 配置、Mock通过和真实隔离证据分开记录。

## Existing / Newly implemented

保留21个已有真实HTTP用例与2个desktop/mobile Monaco real journeys。新增真实operations用例覆盖multiple/private submissions、2并发queue饱和和operator协调的outage/recovery。新增应用安全测试覆盖result_unverified gate、官方POST鉴权/授权空响应、独立token、选定Python patch、exit code/signal。新增中英文UI/E2E Mock验证烟测成功仍禁用。没有安装依赖／发起Gemini调用／自动改测试预期以接受安全失败。

## Actual controls status

| 控制 | Configured/implemented | Verified | Failed / Not tested |
|---|---|---|---|
| 本地默认off／production阻断／可信结果gate | 已实现 | unit/API/mock浏览器 | 实际worker未测试 |
| 独立authn/authz与POST空响应 | 已实现 | HTTPX MockTransport | 真实服务未测试 |
| source/input/body/output bounds、hidden withholding | 已实现 | schema／unit／ASGI mocks | 真实sandbox输出未测试 |
| timeout/cancel/quota/queue/TTL | 已有并补测试 | Mock生命周期与队列 | worker实际kill、cleanup未测试 |
| guest/host/每case filesystem边界 | 仅拟议 | 无 | Not tested |
| network host/app/DB/Redis/metadata/external deny | adapter/policy请求配置 | 无运行证明 | Not tested |
| CPU/wall/memory/pids/file/disk/syscall/capability | adapter请求值／guest计划 | 无运行证明 | Not tested |
| function-return provenance | 已知不满足；代码层阻断 | smoke mock仍不可ready的hard gate | 设计未解决；真实exploit未测试 |
| macOS安全策略 | 未改 | 只读操作／变更审查 | 无新增VM或worker |

“Failed”仅用于实际执行失败的检查，不能将未执行隔离测试标成通过或利用成功。开发中出现过regex缺少capture group、exit元数据fixture遗漏的局部测试失败，已修复后重跑；当前最终结果必须看日志，不能引用中间计数。

## Real suite prerequisites — NOT SATISFIED

必须同时有：明确批准的独占可丢弃guest/worker、已审查patch/isolation/network配置、真实private API、catalog选定Python ID/version、非学生可访问的控制面鉴权、可信返回值机制实现并通过审查。当前provider固定result_extraction_verified=false；VM批准不能绕过。

真实测试需要两个开关同时存在：`JUDGE_LIVE_TESTS=1`、`JUDGE_LIVE_DISPOSABLE_AUTHORIZED=1`。这两个开关只是operator启动测试的声明，不是安全证明、也不解锁生产provider gate。无基础设施时Pytest精确skip；主动opt-in但readiness不合格会失败，不回退Mock。绝不能对macOS启动学生源码exec/subprocess、循环或内存耗尽试验。

未来从项目外sanitized copy执行（无.env、secret、pycache）：

```sh
/absolute/existing/backend/.venv/bin/python -B -m pytest -p no:cacheprovider -q tests/test_cs_judge_live.py tests/test_cs_judge_live_operations.py
```

`JUDGE_LIVE_API_BASE`必须是实际本地FastAPI入口，不填未知Judge0地址、不猜language_id。保持治理开启，保守预算5/session/min、20/session/day、10/network/min、100/global/day及2active；一次全suite可能超过预算。按case组／cooldown窗口在专用部署中运行，operator控制reset／新session，记录429为限制而不是“通过”。不能对用户共享服务清库或放宽配额。

## Functional / problem matrix

- 五个已有problem ID：正确、错误答案；list empty/single/multiple/duplicate/negative，cycles/invalid/bounded serialization；明确当前不要求原节点identity。
- tree pre/in/post：empty/skew/repeated，递归与迭代；malformed type/length/depth拒绝。
- heap：多种合法排列、长度、multiset、heap property；不要求固定排序。
- syntax、runtime、CPU infinite loop、wall sleep、memory allocation、large stdout/raw fd、oversized source、invalid custom input。
- multiple submissions／owner隐私、取消后状态、queue saturation、outage和恢复、hidden API/日志/artifact保护、stdout verdict、frame/global/serialization/import/builtins篡改。

现有可执行real suite24 cases，**不等于覆盖矩阵所有手法**：完整独立wall-only、临时盘填满、完整网络多目的地、imports/builtins每类攻击、递归/迭代每题组合及worker侧观察还需授权后扩展。已有synthetic host canary/fork/network测试中，assert结果同样会受Python monkeypatch影响，因此不能单凭学生进程assert宣称隔离成立。

## Independent isolation observation plan / 尚未执行

1. **Filesystem**：operator放置无秘密随机canary于host project替代目录、guest control目录、case外路径；不访问真实backend.env/key。独立采集实际mounts与case rootfs白名单。学生无法读取canary并不足以证明真实源文件未挂载；还须核对mount拓扑和只读权限。
2. **Network**：operator提供拥有且授权的canary endpoints，分别对应host management、app network、DB/Redis替代探针、metadata模拟服务及外网。禁止扫描真实私网或真实metadata；外部canary日志/guest egress观测必须证明attempt确实发生且被拒绝，避免student假报或服务本身down造成假通过。`JUDGE_LIVE_CANARY_URL`仅供一个已授权HTTP目的地，未提供则硬失败。
3. **Resources**：分别有界CPU busy、sleep、memory cap、最多一次fork、stdout/fd、受限tmp写入；operator从cgroup/pids/worker计时和磁盘记录独立验证终止与清理。先确认guest总RAM/磁盘保护，禁止host压力测试或无限fork bomb。
4. **Privileges**：审查实际process caps、namespaces、seccomp、no socket/mount；若Judge0server/worker需要guest privileged，明确记录其权限及guest全失陷假设，不能将其写成“不privileged”。未获额外批准不启动。
5. **Queue/cleanup**：3个并发请求验证2job限制；cancel仅best-effort DELETE，queued/running不可delete应依靠wall和worker清理；确认case目录/cgroup无残留、后续正常任务可执行。不用结果metadata代替独立观察。

## Outage and E2E procedure / 未执行

真实operations outage用例另需`JUDGE_LIVE_OUTAGE_WINDOW=1`，operator在首次ready后停止并恢复**仅已批准disposable executor**，保留FastAPI；脚本只观察50s，不执行停机命令。没观察到完整故障与恢复会失败。当前trust gate未解除前该测试不能进入ready阶段。

获批且可信机制就绪后，对独立frontend/API实例运行 `node node_modules/@playwright/test/cli.js test judge-live.spec.ts --project=chromium --workers=1 --output=/tmp/vibelearning-m22-real-e2e`；配置真实API和allowed Origin，避免误用其他端口的用户服务。实际Monaco输入、public Run、official Submit、Accepted/WrongAnswer、syntax/runtime/TLE、切语言/draft/reference/hidden withholding都要有独立记录。当前real browser文件包含core journeys；其余error/security组合由后端real suite与后续browser扩展补齐，**Phase I尚未完成**。

## Current verification and next actions

当前命令、准确计数、skip理由见[开发日志](development/2026-10-29-judge-m22.md)。真实runtime tests被跳过而非passed；性能数据未测。下一行动为[VM评估阶段审批](CS_JUDGE_M22_DEPLOYMENT_PLAN.md#approval-checkpoint)与可信返回值产品／安全设计评审。未开始M3。
