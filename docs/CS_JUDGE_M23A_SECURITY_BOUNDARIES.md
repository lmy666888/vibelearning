# M2.3A — I/O Security Boundaries

日期2026-10-29；范围仅代码、测试和文档。基础设施未批准；没有新的VM／container／AWS／network／host policy操作。

## Security interpretation

可信Verdict指**比较与聚合发生在可信后端**，不表示学生stdout变可信。I/O语义允许学生控制整个程序及其输出；accepted是对有限case与指定语义的观察结果，不是函数return provenance、算法过程或学习掌握程度的证明。

同解释器frame/monkeypatch问题不会凭空消失；它不再是新I/O任务的return-origin违约，但依然意味着launcher绝不能保管expected、credentials、判题逻辑或控制面metadata。原function v1 gate与测试保留。

## Proposed trust diagram (not deployed)

```mermaid
flowchart LR
  J[Trusted job selection: version / source / case binding] --> A[Future independently reviewed provider]
  A --> S[Isolated process: student plus untrusted convenience launcher]
  S --> O[Untrusted bounded stdout and stderr]
  A --> M[Authenticated control-plane observations]
  O --> P[Strict finite JSON array parser]
  M --> D[Failure / exit / limit precedence]
  P --> D
  D --> C[Trusted server comparator with private expected]
  C --> V[Trusted aggregate / owner-scoped result]
```

parser/observation转换、描述性capability及离线模板资产已准备；未新增执行实现；图中future provider、binding、metadata认证、sandbox未实现。现有active gate仍拒绝学生执行。

## Trust / ownership matrix

| 数据/组件 | 信任程度 | 允许用途 |
|---|---|---|
| stdout、stderr、学生JSON／文件、import/global、wrapper结果 | 不可信 | stdout只作为bounded answer；stderr不评分不决定类型 |
| 正常exit0 | 学生可影响 | 仅允许进入parse/compare，不能授权或Accepted |
| sandbox CPU/memory/status/exit observations | 必须由未来受信控制面提供，不能从student channel恢复 | 判执行失败与资源限额；仍非正确性证明 |
| job/case/owner/version/source binding | trusted controller持有 | 阻断迟到、跨case、跨version和重放；本次纯codec不实现 |
| server-only expected/comparator/aggregator | 可信后端 | 比较答案和唯一最终Verdict |
| 参考trace | 可信本地教学模型 | 参考教学；不冒充学生执行轨迹 |

`SandboxObservation`是typed内部dataclass，不是新的HTTP body/JSON schema；只接受该类型和enum。它不是认证机制，恶意controller仍能造假；未来Provider必须从受保护服务API与本地job映射构造它。单纯给学生JSON换个类或加字段不能建立信任。代码没有把任何process-run结果视为已验证。

## Enforced in pure code / limits

stdin≤2048bytes；stdout/stderr各≤4096bytes；整数数组≤64项、strict int −999…999，tree沿用depth16/compact level order输入验证。整个stdout只parse一次finite JSON值，拒绝float/nonfinite/nesting/type/extra objects/marker/trailing data/BOM。没有pickle、eval、exec、shell/source execution。多余stdout会WA或超限runtime error，不截断成合法前缀。不把raw diagnostics、ANSI、隐藏输入或stdout复制到错误信息。

外部failure先于parse；TIMEOUT/MEMORY/COMPILER/RUNTIME/INFRA状态均覆盖看似正确stdout。missing/malformed exit/metric或metadata channel错型→INTERNAL_ERROR；nonzero/signal→RUNTIME_ERROR；exit0合法格式才给trusted comparator。解析格式错误→WRONG_ANSWER；超过stream budget→RUNTIME_ERROR（沿用现有枚举，无OLE）。原v1格式错误映射不改。

纯decoder只在已经收到bytes之后限额，所以**不能**保证future collector内存不会增长；未来Provider必须stream-read边界、处理binary/base64膨胀、独立限制stderr、OS级输出上限、deadline和cleanup。parser不是runtime安全边界。

## Threat cases / verified using bytes and mocks only

- `{"verdict":"ACCEPTED"}`、legacy envelope、额外第二个JSON、stderr伪造status，不形成ACCEPTED。
- 正确数组＋timeout/nonzero/signal依然失败；正确数组＋正常控制面状态只有数据，不自带Accepted。
- print正确数组而不是使用某个方法，在新语义下可以匹配；测试明确接受这种可能，**不声称已认证来源**。
- wrong answer/heap multiset/property violation由server判错；同元素不同合法heap排列可过。
- hidden submit不回显rawstdout/stderr/case；Mock service证明API数据形状保留，不是对真实worker日志/文件的证明。
- 未知problem／非法input不编码；当前models拒绝proposedVersion2，旧factory/guard不变。

## Remaining blockers and review gates

| 项目 | 当前 |
|---|---|
| I/O语义与candidate parser | 已实现并测试，未激活 |
| Independent provider security design/code review | 未完成，无新provider |
| Standalone I/O模板／versioned API及draft迁移 | 模板已准备；API/草稿切换仍仅设计 |
| Runtime/worker authentication与job/case binding | 仅要求，未实现／验证 |
| Kernel/namespace/syscall/capabilities/mount/egress资源隔离 | 未测试，基础设施未批准 |
| Real Verdict/latency/E2E/security acceptance | 未执行；不能算passing |
| Existing API/adapter/Physics/AI/i18n compatibility | 当前回归结果见开发日志 |

没有env信任开关，没有`result_extraction_verified=true`，没有删除门槛。采用I/O语义消除不必要的return-origin产品保证，不能消除真实隔离与provider审查的必要性。用户暂不批准基础设施；本次完成后停止，不再次安装／创建／部署或启动M3。

## Full specification supplement

JSON depth=1在decode前通过平坦整数数组词法检查强制；objects/duplicate keys/strings一律拒绝，避免任意深JSON进入decoder。新增显式provider检查模型及legacy-only声明，不代表真实isolation/security evidence；descriptive model永不授予学生admission。五份完整I/O模板是可编辑的学生程序骨架，不是可信harness；AST-only检查没有执行源码。隐藏路径／跨owner读取与取消拒绝测试使用明确标注的Mock adapter。准确结果见[安全审查](CS_JUDGE_M23A_SECURITY_REVIEW.md)和更新后的开发日志。
