# M2.3A — Migration Plan (Not Activated)

日期2026-10-29。用户明确暂不批准UTM/VM／基础设施变更；本计划不申请、不执行这些操作。当前所有既有未提交工作保留，无commit/push/merge/reset/deploy。

## Existing and decision

当前API `schemaVersion=1`、`problemVersion=1`，仅python3、五个原ID；Monaco drafts/reference trace独立。现有Judge0 legacy function adapter及result_unverified gate保留。新标准I/O语义不要求return-origin，但不会追溯改变v1的承诺或把原frame forgery安全测试改为“通过”。

## Staged migration / 全部后续步骤，当前仅完成第1项

1. **M2.3A offline候选**（已实现）：新`cs-stdio-v1` JSON规格、纯encoder/parser/control-plane observation转换、描述性capability模型、独立I/O模板和Mock回归；不注册Provider、不改router/catalog/UI、不开放学生执行。
2. **产品契约审查**（待完成）：确认只评可观察答案、不保证方法使用／identity／复杂度；将五个稳定ID的problemVersion2和contractId明确绑定。版本2目前只为拟议；不能向active v1返回混合语义。审查模板的stdout/debug策略和错误提示。将决定记录成正式批准的contract revision。
3. **独立Provider设计/代码审查**（未实施）：新增provider module及明确control-plane schema，保留`ExecutionAdapter.execute(ExecutionRequest)->ExecutionResult`抽象。不可修改旧Judge0 adapter的`result_extraction_verified`或让新provider继承一个环境变量信任开关。旧function guard语义不适用于新I/O答案来源，但不能因此复用并绕过旧gate；需要单独review后的provider-specific admission/sandbox readiness策略，而非本次开放。
4. **版本化API/客户端迁移**（未实施）：保持route/schema字段兼容，扩展明确支持的problemVersion而不默认升级旧请求；server创建job时绑定problemId/version/contractId、source digest、test revision、case index、provider job handle、owner、期限和generation。客户端声明不决定provider/安全策略。history/poll/retry使用job原revision，禁止重新解释旧结果。未知/旧provider mismatch拒绝。
5. **显式I/O模式与编辑器兼容**（模板资产已准备、UI迁移未实施）：当前Solution方法starter完全保留。拟议v2提供独立完整stdin/stdout Python脚本（solve待实现），保留Monaco/local assets/reference。选择v2需确认；不能把旧class Solution草稿直接当新脚本执行。用户可选择复制算法到新solve、保留v1编辑或取消；原草稿不删除。不引入可信wrapper，不增加user tracing/M3。
6. **Draft迁移**（未实施）：保留`vibelearning.cs.python-drafts.v1`，不要删除/静默覆盖。对v2可引入versioned草稿记录，复制/导入旧方法源码并显式提示评分语义；旧草稿保持可恢复，切换语言不重写code。未来确认界面使用增量语义i18n键覆盖en/zh-CN，不向旧raw-string compatibility表塞新文案。本次UI和i18n文件完全不改。
7. **真实隔离验收与基础设施审批**（未完成）：先取得新的明确审批及专用环境，再验证filesystem/network/resources/process/syscall/mount/queue/cleanup/authentication。新provider的操作性smoke、独立安全审查和真实隔离测试必须都满足；“标准OJ语义”不等于“任何容器都安全”。没有已批准生产架构、预算或选定runtime。
8. **有条件启用和回滚**（未实施）：只有全部验收和人工审查完成后才提出单独启用申请；默认off。回滚停止新admission，取消/等待在途任务并保留原revision记录，恢复v1只读／编辑／参考模式，不能把I/O stdout重新喂给legacy decoder。无需删除用户草稿或Git历史。

## Compatibility table

| 模块 | 本次状态 | 未来约束 |
|---|---|---|
| 现有Judge0 adapter/readiness | 执行行为和hard gate保留；仅显式标注不支持新stdio契约 | legacy不被当成新I/O provider |
| API/models/registry/problem catalog | 未改，Literal version1仍有效 | 新版本显式支持；旧请求不自动改语义 |
| JudgeService/comparator/aggregation | 未改；Mock证明可消费新纯decoder的ExecutionResult | 唯一ACCEPTED authority；全case完成；错配拒绝 |
| Monaco、语言、reference visualization | 未改 | 继续Solution入口与本地参考trace；不承诺学生trace |
| Physics／AI Tutor／i18n | 未改 | 后续须全回归，无真实Gemini调用 |
| Hidden testcase/expected | 未改，不进入stdin | server-controlled版本；worker不持有jury answers |
| 部署/env/依赖 | 未改 | 不采用UTM/AMD64仿真为既定生产方案 |

## Old security tests versus new contract

v1 frame/serialize forgery测试依旧必须阻断／保持未执行，不能修改其期望以伪装安全修复。v2下应测试“错误stdout不能Accepted、verdict/meta注入不能Accepted、正确stdout只经可信比较接受、所有执行失败覆盖正确stdout”；不再宣称函数返回来源可验证。

本次测试只构造synthetic bytes和Mock process observations；没有运行正确或恶意学生Python源码。未来真实tests必须增加明确contract revision，保留原legacy suite，避免使用旧harness之下的Accepted作为新provider验收。只有被授权的disposable runtime可运行资源耗尽／网络canary。

## Implementation inventory / 本次

- `shared/cs/io-contract-v1.json`：inactive规范与五个ID、字节/结构限制。
- `backend/app/cs/io_contract.py`：encode_stdin、parse_stdout、SandboxObservation、decode_observation纯函数；无新ExecutionProvider、无注册、无API接线。
- `backend/tests/test_cs_io_contract.py`：数据边界／注入／metadata优先级／数学／Mock aggregation／hard gate不变／v2不被active model接受。
- 三份M2.3A设计文档、README链接与当日开发日志。既有源码、配置和测试未重写。

## Acceptance required before any activation

签署I/O语义revision；独立Provider设计/代码审查记录（真实工程审查，本次未请求或假称另一个agent审查）；control-plane metadata来源和job/case binding证明；真实catalog/runtime、resource/egress/mount证据；public/hidden suites、并发/取消/故障恢复、真实Monaco双语验收；已批准部署／成本／基础设施与回滚。纯parser的passing tests不满足这些条件。下一步停止等待新的审批，不启动M3。

## Template migration confirmation design (not implemented in UI)

仅在未来显式选择problemVersion2时显示：

- 中文：“切换到标准输入／输出模式？现有函数式草稿会保留。新模板使用solve(values)，不会自动运行旧代码。” 操作：“保留旧模式 / 复制到新草稿 / 取消”。
- English: “Switch to stdin/stdout mode? Your function-style draft will be retained. The new template uses solve(values); existing code will not run automatically.” Actions: “Keep current mode / Copy to new draft / Cancel”.

复制必须新versioned draft键，保留旧记录；用户编辑和确认模板之后，未来真实sandbox gate仍必须通过。当前没有新UI按钮、不修改draft储存逻辑；本次不会弹确认或重置模板。

## Added implementation aligned with full specification

`execution/capabilities.py`、base可选ObservableIOAdapter及Judge0 legacy-only声明；`shared/cs/io-templates/*.py`五份standalone骨架及spec path；`test_cs_io_capabilities.py`扩展协议/应用攻击测试；`CS_JUDGE_M23A_SECURITY_REVIEW.md`。能力记录不接入live readiness，不设置“通用安全标志”，没有新provider。
