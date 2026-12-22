# M2.3A — Protocol and Application Security Review

日期2026-10-29，America/New_York。**应用层I/O设计及离线验收完成；真实执行仍禁用。** 本文是本次代码与测试审查记录，不是独立第三方审查、sandbox penetration test或新Provider上线批准。没有新具体执行Provider。

## Old/new trust model

active function-v1仍使用旧Judge0 envelope，并因同解释器函数return来源未验证而fail closed。新`cs-stdio-v1`评可观察输出，不保证方法/递归/对象identity/原地修改/复杂度。stdout可由学生完全控制，但只作为答案candidate；不能携带Verdict、执行状态、授权或hidden expected。正确输出可由trusted comparator接受，不代表认证其计算方式。

新版不是把`result_extraction_verified`改True。该属性保持False，现有readiness/admission不变。Judge0仅新增`io_capabilities`声明legacy-only、不支持新stdio；没有解析新stdout或注册新provider。

## Code review and security boundaries

| 部分 | 本次建立的应用层属性 | 未建立的保证 |
|---|---|---|
| `io_contract.encode_stdin` | 校验已知ID/现有shape；只编码当前input，无expected/source/auth/hiddenflag | worker看不到自身input的“秘密性”并不存在 |
| `parse_stdout` | strict UTF-8；4096bytes；JSON depth1；解析前拒绝嵌套/strings/objects；duplicate-key objects整类拒绝；strict整数/长度/范围；全流无trailing garbage | OS输出限额、collector无限缓存防护、来源证明 |
| `decode_observation` | control-plane状态和exit先于grading；safe error；stderr不评分、不回显；decoder永不ACCEPTED | typed对象不是metadata认证；future provider必须绑定可信job/case |
| 现有comparator | 后端private expected；list/tree精确序列；heap同multiset/长度/property允许等价结果 | algorithm identity、复杂度、学习掌握度 |
| 现有aggregate/API | 所有case完成；adapter不能授予Accepted；submit无case/raw I/O/source；owner隔离 | 实际worker日志、mount或network隔离 |
| 描述性能力模型 | protocol/connectivity/Python/isolation/resources/comparator/provider review分开；未知/失败/错误类型不能operational-ready | CheckStatus.PASSED只是trusted内部记录，不是运行证明 |
| `student_execution_enabled` | 在描述性模型中始终False；没有新admission路线 | 不授予任何新Provider或配置运行权限 |
| v2 I/O模板 | 独立完整脚本骨架、stdin/solve/stdout、debug到stderr；AST syntax-only检查 | 算法已完成或真实Python runtime兼容性验证 |

输入/输出JSON里不会出现execution metadata或verdict envelope。`SandboxObservation`只能由未来受审Provider从控制面构造；不应从学生文件/文本转成这个类型。正确stdout＋nonzero/timeout/memory/compiler/infrastructure failure仍失败。exit0仅允许parse，不代表correct。格式错误映射WA；output limit映射现有RUNTIME_ERROR，无虚构OLE/Presentation Error枚举。原v1错误映射不变。

## Five stages explicitly separated

1. Execution status：SandboxObservation，未来controller负责真实性/绑定。
2. Candidate output：不可信stdout bytes，stderr独立diagnostic。
3. Parse status：parse_stdout成功tuple或固定InvalidProgramOutput，depth1在JSON decode前检查。
4. Semantic comparison：trusted comparator产内部JudgeVerdict enum；student text无法直接提供该结果。
5. Final trusted verdict：JudgeService聚合，统一owner-scoped API结果；全case完成才能Accepted。

## Adversarial evidence — offline only

`test_cs_io_contract.py`104项＋`test_cs_io_capabilities.py`48项，共**152项I/O及能力相关测试通过**。所有执行观察为synthetic/mock，无学生源码在macOS运行。

覆盖：打印Accepted/fake Verdict/fake execution metadata、legacy envelope、多JSON、malformed JSON、duplicate keys、NaN/Infinity、超长输出、invalid UTF-8/overlong/surrogate/directional Unicode、嵌套在decoder前拒绝、nonzero/signal/runtime failure覆盖正确stdout、伪合法heap/合法alternative heap、错误list/tree、unknown problem ID处理、hidden资源API paths拒绝、跨owner读取和cancel拒绝、descriptive protocol与安全状态分离、legacy不能成为stdio provider、active v1不接受candidate version2。

测试不是在真实worker上运行攻击。隐藏路径404只证明FastAPI路由未暴露该资源；不证明guest mount或内部网络不可读。stderr不回显测试证明应用shape，不证明日志平台配置。descriptive model所有检查都用Mock通过时operational_ready可True，但student_execution_enabled仍False，不是sandbox安全证据。

## API/editor migration and compatibility

当前schemaVersion1/problemVersion1、题目ID、Solution模板、drafts、Monaco、双语和reference playback保留；没改现有UI或i18n。v2仅候选metadata和五份未激活脚本。未来切换到明确I/O模式必须确认，复制旧算法到新草稿而不静默改写/删除v1草稿；取消保留原模式。新Python模板`solve`尚待学生实现，不能称为已通过题目的solution。模板未被服务器／前端主动读取或执行。

将来新provider需独立设计/代码审查、保护控制面metadata、job/source/version/test/case绑定、防重放/迟到处理、stream读取上限、取消清理、真实runtime catalog及资源隔离验证。不能只新增一个env flag或复用旧result extraction标志绕过。这些未在本次实现。

## Acceptance checklist

| # | 标准 | 当前证据 |
|---|---|---|
| 1 | versioned I/O contract | cs-stdio-v1，proposed version2，active v1不变 |
| 2 | 初始题explicit contracts | 五个ID，schema/limits/empty/whitespace/equivalence/public samples/hidden行为见契约文档 |
| 3 | trusted parser/comparator | 纯codec＋现有服务端comparator，152项相关离线tests |
| 4 | stdout不能直接授Verdict | fake Verdict/meta拒绝，正确array仍需server compare |
| 5 | 旧harness不获批执行 | 原gate保留；legacy-only capability |
| 6 | API/editor兼容或versioned | active v1保留；显式v2模板资产和确认迁移设计，不强制转换 |
| 7 | Physics/CS/localization保留 | 当前全回归；frontend未改 |
| 8 | offline adversarial通过 | 152项相关tests通过，非sandbox penetration |
| 9 | 真实学生执行禁用 | 无新provider/dispatch；原factory和False gate回归 |
| 10 | 运行时阻塞准确 | 无基础设施授权；新provider/security/real acceptance未完成 |

因此M2.3A的**应用架构、代码、测试、迁移设计**范围完成；不意味着v2 live模式已发布。M2.3B未开始，也没有运行环境审批。

## Verification and remaining blockers

最新完整回归命令／计数及文件保留审查见[开发日志](development/2026-10-29-judge-m23a.md#full-spec-completion)。先前656-pass记录是上一版交付，不能代替补充后的当前结果。真实CPU/memory/wall/pids/tempstorage/network/filesystem/syscall/isolation、remote Python版本、worker auth、latency和真实E2E均未执行，不记为passed。

当前用户不批准UTM、VM或任何基础设施变更。本次没有安装/启动/部署服务、读秘密、改变主机策略、Git commit/push/merge/reset或M3。完成本报告后停止，不开始M2.3B。

相关：[契约](CS_JUDGE_M23A_IO_CONTRACT.md)、[迁移](CS_JUDGE_M23A_MIGRATION_PLAN.md)、[边界](CS_JUDGE_M23A_SECURITY_BOUNDARIES.md)。
