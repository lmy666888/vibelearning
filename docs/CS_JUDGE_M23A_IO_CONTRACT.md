# M2.3A — Trusted I/O Contract Redesign

日期：2026-10-29，America/New_York。**代码／测试／设计交付，不部署、不启用执行。** 用户暂不批准UTM、VM或任何基础设施变更；本阶段不再申请或实施这些操作。

## Decision / 是否需要证明函数返回来源

对于当前list反转、tree遍历、heap构建的可观察答案，**不需要**证明“某个Python方法真实返回了该对象”。采用标准批处理Judge的语义：对每个服务端测试输入，运行不可信程序，检查外部执行状态，解析其不可信输出，由可信后端独立比较并聚合Verdict。stdout不是可信证明；它只是允许学生任意计算／生成的答案。

据此，学生改写Python globals、序列化逻辑或自行输出**正确数组**，不再因“绕过函数返回”而违规。这是明确的产品契约变化，不是防反射方案。它不证明使用了reverseList、原地重连、原节点identity、复杂度、参考算法、无作弊或学习掌握程度。若未来题目要评估这些性质，应设计单独可观察规格与评分机制，不借用当前I/O Accepted作保证。

标准实践依据：[DOMjudge官方team manual](https://github.com/DOMjudge/domjudge/blob/main/doc/manual/team.rst)描述运行后比较输出，非零exit即使输出正确也不能通过；[官方compare programs](https://www.domjudge.org/snapshot/manual/config-advanced.html)把程序输出与jury input/answer分开交给validator。本项目选择JSON数组作为自己的明确格式，并非宣称ICPC要求JSON或每种格式错误都必须使用同一Verdict。

## Old versus new

| 维度 | 当前active v1（未启用实际执行） | 新候选 `cs-stdio-v1`（拟议problemVersion2） |
|---|---|---|
| 题目ID | 五个稳定ID | 全部保留 |
| 编辑器／参考图 | Solution方法、Monaco、本地参考trace | active v1保留；拟议v2提供独立完整I/O脚本模板，需显式确认；参考trace不是学生运行trace |
| 评分承诺 | 返回ListNode／序列，经同解释器wrapper提取 | 对当前case输出正确的有限JSON数组；不承诺来源 |
| stdin | legacy包携带problem/source/input | 一个JSON数组＋LF，只有该case input |
| stdout | legacy protocol/output/stdout/error envelope | 恰好一个JSON整数数组，无metadata/verdict envelope |
| debug/error | wrapper捕获，部分来自同解释器声明 | stderr不评分，仍有上限；异常类别只能来自外部执行控制面 |
| comparator | FastAPI可信代码 | 复用现有可信comparator，保持expected在服务端 |
| 格式错误 | legacy decoder映射RUNTIME_ERROR | 正常exit但答案格式非法→WRONG_ANSWER；明确版本化，不改v1 |
| 执行／安全 | Judge0 `result_unverified`硬门槛 | 无新Provider，无接线，无激活；旧门槛原样保留 |
| API版本 | problemVersion1、schemaVersion1 | v2只在候选metadata/方案中；当前API仍拒绝problemVersion2 |

不得把现有`result_extraction_verified`改true、删除门槛或添加env bypass。本次没有做这些操作。旧adapter仍使用旧protocol，不能把新数组decoder直接接到旧envelope或让旧adapter宣称支持新契约。

## Machine-readable candidate

`shared/cs/io-contract-v1.json`声明`status=offline-candidate-not-activated`、`contractId=cs-stdio-v1`、`proposedProblemVersion=2`、`activeApiProblemVersion=1`。这不是provider配置，不被registry/API自动启用。新`backend/app/cs/io_contract.py`仅读候选限制，提供纯输入encoder、输出parser和control-plane observation decoder，没有exec/eval、subprocess、网络、路由或运行时注册。

## Exact wire semantics

- 每case全新进程；stdin为UTF-8的一个JSON数组和LF。无expected、hidden标志、source、auth或verdict字段；problem与source选择由未来trusted job/controller绑定，不由stdin请求选择。
- 输入最多64个entry、strict integer −999…999；tree允许null并沿用compact queue-based level-order，深度≤16。null根不能有非null后代，unreachable非null节点拒绝。现有validator允许等价的尾部null表示；不在此悄悄改变输入规格。stdin字节≤2048。
- stdout整个流必须是**一个**JSON数组，最多64个strict integer −999…999，≤4096 bytes（包括空白）。允许周围JSON空白；禁止BOM、额外JSON/文本、verdict object、strings、bool、null、nested array、float/exponent、NaN/Infinity。不截断、不找最后一行、不识别秘密marker。合法`-0`按整数0解释。
- stderr是独立不可信debug流，≤4096 bytes，不参与答案比较、不解析Verdict或异常类型；新纯decoder不把其原文回传API。未来provider必须在流式收集时限额，而非先无限缓存再调用parser。
- 依据完整任务，拟议v2改用明确的独立stdin/stdout模式：`shared/cs/io-templates/`给出五份完整脚本骨架，包含UTF-8 stdin读取、`solve(values)`待实现入口、stderr调试转发和stdout JSON写入。它们全部可编辑、不可信，不是可信wrapper。模板已通过AST语法/结构检查，未被导入或执行，算法stub故意raise NotImplementedError。active v1仍用原Solution模板，不静默替换或执行旧草稿；v2切换须用户确认。

## Problem contracts

| ID | stdin示例 | 合法stdout示例／比较 |
|---|---|---|
| reverse-linked-list | `[1,-2,3]` | `[3,-2,1]`；返回输入value序列的反序；empty→[]；single保持；不要求对象identity/原地修改 |
| tree-preorder | `[1,null,2,3]` | `[1,2,3]`，root-left-right |
| tree-inorder | `[1,null,2,3]` | `[1,3,2]`，left-root-right |
| tree-postorder | `[1,null,2,3]` | `[3,2,1]`，left-right-root |
| min-heap | `[4,3,2,1]` | `[1,3,2,4]`或`[1,2,3,4]`均可；同长度、同multiset、每个parent≤child |

例如`[1,2,3]`必须输出`[3,2,1]`。tree空数组→[]；重复、负值合法。树是compact queue-based representation，不是heap数组下标。递归／迭代实现都可，只评输出与资源限制。heap不强制唯一布局、排序、heapify过程或复杂度。list/tree物理对象cycle不作为wire结构；若学生launcher因cycle无法序列化，通常导致runtime/timeout，但只要最终合法输出正确，不再声称能审计其内部对象图。

## Failure and verdict mapping

| 可信控制面观察／答案 | Candidate转换 |
|---|---|
| 无法连接、传输/metadata损坏、不匹配job/case、取消后迟到结果 | INTERNAL_ERROR或现有job CANCELLED控制流；永不Accept |
| CPU/wall limit终止 | TIME_LIMIT_EXCEEDED |
| memory limit | MEMORY_LIMIT_EXCEEDED |
| 外部语法检查失败 | COMPILATION_ERROR |
| process异常／nonzero exit／signal | RUNTIME_ERROR，即使stdout正确 |
| stdout/stderr超限 | RUNTIME_ERROR（现有API无OUTPUT_LIMIT_EXCEEDED枚举） |
| 正常exit0、格式不合法 | WRONG_ANSWER，固定安全诊断 |
| 正常exit0、格式合法但答案不符 | 后端comparator产生WRONG_ANSWER |
| 正常exit0、合法且全部case匹配 | 仅JudgeService/aggregator产生ACCEPTED |

退出0只允许继续比较，绝非可信答案证明。纯decoder成功返回`ExecutionResult(verdict=None, output=tuple(...))`，永不返回ACCEPTED。当前Observation中的cancelled映射INTERNAL_ERROR以拒绝迟到答案；真正用户取消仍由现有JudgeService的任务取消／CANCELLED状态处理。

## Hidden tests / privacy

服务端选择hidden input并持有expected。学生必然看见自己的当前input，不能宣称其加密隐藏；也不能把expected或trusted comparator打包进launcher。public Run可以回显公开input/expected/actual，official Submit仍不返回case详情、原始stdout/stderr、source或hidden诊断。计数、总体Verdict和必要统计不等于零信息泄漏；有界quota及未来防探测策略仍必要。worker/API日志和artifacts不能记录hidden I/O；本次没有真实worker日志证据。

## Implemented versus deferred

已实现：版本化候选规格、纯codec与严格parser（JSON depth1，解析前拒绝嵌套/字符串/对象）、typed observation转换、显式Provider能力模型、v2独立I/O脚本骨架、数学与Mock service兼容测试。未实现：新provider、运行时模板执行、API v2目录、UI版本迁移、job binding校验、metadata认证、流式sandbox collection、资源／网络隔离及真实执行。相关迁移和安全条件见[迁移方案](CS_JUDGE_M23A_MIGRATION_PLAN.md)、[安全边界](CS_JUDGE_M23A_SECURITY_BOUNDARIES.md)。当前无运行时，真实测试未执行；本次结束后停止等待另一次基础设施审批。

## Explicit five-stage grading boundary

1. Execution status：受信controller构造`SandboxObservation.state/exit_code/exit_signal`；不从stdout恢复。
2. Candidate output：raw stdout bytes，不可信且有界；stderr独立diagnostic only。
3. Parse status：`parse_stdout`成功返回有界tuple，失败抛出固定`InvalidProgramOutput`；`decode_observation`据此安全映射，不与成功exit混淆。
4. Semantic comparison：现有`comparator.compare`比较已解析答案与server-only expected，产生内部enum。
5. Final verdict：`JudgeService`全case比较并聚合，只有可信backend可生成Accepted；候选parser永不授予Accepted。

JSON顶层只能为一层整数数组，因此对象（含duplicate keys）、任何字符串／嵌套在调用JSON decoder前整类拒绝；Unicode UTF-8错误严格拒绝。没有先解析任意递归结构再检查depth。

## Provider capability model (descriptive only)

`execution/capabilities.py`分开记录protocol、connectivity、Python compatibility、sandbox isolation、resource limits、trusted comparator和provider security review。`IOReadinessAssessment.operational_ready`是所有typed checks通过的描述性结果；`student_execution_enabled`始终False，该模型不注册Provider或执行admission。现有Judge0只声明legacy-function-v1、不支持cs-stdio-v1，原result_unverified硬门槛未改。新增`ObservableIOAdapter`只是可选结构接口，原ExecutionAdapter.execute签名保持兼容。见[安全审查](CS_JUDGE_M23A_SECURITY_REVIEW.md)。
