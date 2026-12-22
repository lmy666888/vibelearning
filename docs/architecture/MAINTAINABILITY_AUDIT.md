# Maintainability Audit

审查：2026-11-02；先完成基线 `ad4ab02` 后开始结构审查与修改。范围：实际自有源代码、导入与状态流、测试、配置和历史文档。未读真实 dotenv / 凭据，未安装依赖，未执行基础设施、远程写入或 AI 网络调用。

## 判断与方法

项目已有可用的 feature 基础：Math 是专门的 `math/` 目录并有纯计算；Physics 是 `experiments/`＋`workspace/`；CS 是 `cs/algorithms`＋`playback`。问题不是“Math 没有引擎”，而是入口命名、少量层次反向依赖和共享学习职责较分散。现有 contracts、registry、错误恢复、数值和 E2E 覆盖足以支持有边界的整理；不适合一次性迁移全部目录、重写引擎或设计未知学科通用框架。

检查了 frontend 的相对 `import/export ... from` 与 `import()`：基线 150 个非 test TS/TSX 模块、405 条非纯类型静态引用、127 条 type-only 引用、14 条 lazy 引用；未解析到本地目标的匹配引用 0，静态 strongly connected component 0。**这是保守正则扫描，不是完整 TS AST 依赖审计或浏览器 loader trace**，不覆盖别名、非匹配写法/未来 computed imports。类型检查、生产 build 和浏览器测试提供补充依据。

尝试用既有 TypeScript 的 JS compiler API 生成 AST 图，但本机固定 TypeScript 7 包未提供 `lib/typescript.js`，返回 ERR_MODULE_NOT_FOUND。未下载替代包；改用上述受限扫描。不可把扫描的“未发现”写成形式化的无环证明。

把 lazy 边也纳入图后有一个 12 模块强连通组：labs → 三个 Lab UI → AssistantAccess/Assistant → core/tutor → labs，另经 LearningLoop/coordinator/learningProgress/subjects 返回登记。该结构包含 lazy 边，**不等于已证明运行时初始化错误**；现有 build 与实际挂载通过。其维护风险是 Web renderer binding 与只读授权/metadata lookup 仍同在 labs 模块，后续需谨慎拆分，不能通过引入第二份 Lab 数据来消除图上的边。

## 重要问题与处理决定

|优先级|代码证据 / 问题|实际影响|本次决定 / 后续建议|
|---|---|---|---|
|High|math/core/analysis.ts、math/state.ts 原从 visualization/scene.ts 导入 bounds / viewport|纯分析与状态验证反向依赖 Scene 构建模块，新人难辨数学和呈现边界|**已处理**：工具移至 core/viewport.ts，计算公式不变；生产消费者直连纯 owner，原 Scene public exports 保留|
|High|LearningLoop.tsx 原同时持有六组临时 state、订阅两 store、反馈派生、completion effect、DOM 课程导航和 JSX|维护 UI 时容易误改评分/证据流程，难找状态所有者|**已处理**：useLearningLoop.ts 管协调，原组件管呈现与焦点；不创建新评分/存储，原学习行为集成测试保留|
|Medium|experiments/components/Platform.tsx 的通用名称，而 MathLab/CSWorkspace 很明确|入口搜索误导为全平台，物理状态/画布和注册源难定位|**已处理**：真实文件更名 PhysicsLab.tsx，仅改 lazy import，保留 ExperimentPlatform export；文档明确旧→新|
|High|platform/labs.ts 兼有 metadata / authorization lookup 与 renderer lazy binding；domain 与旧 builtInId/Topic 联合并存|扩新学科需多处显式审查；lazy 环会扩大变更影响|暂缓运行登记拆分，避免复制唯一源；未来可将纯 metadata 与 Web binding 在保持单源下分层，并检验 cold lazy loading|
|High|platform/domain/validation.ts 大量边界/图/权限检查密集；intelligence/reassessment.ts 集判分来源和存储保护|安全与学习可信规则难审查，粗略抽象/格式化容易遗漏边界|本次不重写安全/authority validators；未来按 catalog / assessment / progress 分审查单元，保留 adversarial tests|
|Medium|MathLab、CSWorkspace、PhysicsLab 和 PlatformAI 紧凑 JSX 混合控件、local setup、持久化与可用性 UI|小功能改动也需理解大量上下文；行数低却不代表简单|本轮只分离 LearningLoop；未来先分 feature-local Hook / presentation，避免搬走算法或一次性导出所有内部实现|
|Medium|Physics 视图在 workspace 与 experiments/components 分布，旧 components/simulations 路径并存|新人难知道旧/新视图关系，误删可能破坏 context=v1 或电场适配|保留所有可达旧代码；本轮地图记录职责和入口，不将它们未经证明标成 dead code|
|Medium|experiments/runtime.ts 含电场适配、两类步进、scientific runtime 与全局 registry；部分 engines 间共享 timeQuery|扩实验和数值回归范围变大，状态生命周期与算法耦合需留意|暂缓拆步进工厂/纯 query utility；数值安全比目录均匀重要，后续必须重新跑科学与 clock/stale 测试|
|Medium|本地 state/主题用闭合联合；knowledge/课程/解释/diagnosis/题目/资源各承担不同元数据|新增概念接线位置多；容易把互补内容误看作重复数据或遗漏一端|记录实际单源和接线顺序，不合并不同 authority；未来用一致性测试补漏，避免万能 Concept store|
|Medium|store 的所有权多样：实例 Math/CS、全局 physics/current language、global lesson/evidence/assessment|错误的统一全局状态或自动迁移会串 Lab、覆写未知版本|保持所有 store/keys/epoch/migration guards；storageContracts 是只读 inventory，不接管 writer|
|Medium|Monaco 大 chunk；Math 参数变化每次 computeMath 构造分析/scene；rAF Canvas 常驻绘制|低端设备、复杂区域和编辑器首载存在性能空间|已有预算/trace 上限及个别帧采样；本轮未做性能优化，不宣称更快。未来实测后再 memo/cache/split|
|Low|旧 tests 分散在 feature、core、components、e2e；旧 import 常带未用名字；CSV CRLF 和 Markdown 行尾标记|导航/审查噪声；不是已证明行为错误|记录定位，不批量搬测试或格式化。未发现足以支持删除整个模块的 dead-code 证据|

“High”代表维护或扩展影响，不声称存在已证实 Critical 漏洞。本轮不把关闭 Gemini / Judge 视为应删除的技术债；它们是有意安全约束。

## 大文件：按字节而非行数判断

以下实测为审查后文件大小；Physics 文件仅重命名，内容未改。旧源有很多长行，不能用“仅40行”判断职责少。

|文件|UTF-8 bytes|物理行数|
|---|---:|---:|
|`frontend/src/platform/domain/validation.ts`|14590|89|
|`frontend/src/experiments/components/PlatformAI.tsx`|13341|58|
|`frontend/src/workspace/WorkspaceCanvas.tsx`|12949|53|
|`frontend/src/experiments/components/PhysicsLab.tsx`|11797|41|
|`frontend/src/math/components/MathLab.tsx`|10258|52|
|`frontend/src/cs/components/CSWorkspace.tsx`|9899|41|
|`backend/app/experiments/ai.py`|15629|183|

本轮避免全局格式化，新增 Hook / viewport 模块使用可读多行格式。巨型 validator、旧 AI orchestration 和画布仍是后续重点，不宣称全部可维护性问题已解决。

## 已采用的目标结构

保留 feature 名称和真实三种引擎：`math`、`experiments + workspace`、`cs`。仅移出已有纯 viewport 和临时 UI 协调。没有新 `labs/` 空目录，没有跨学科万能 engine，没有新 service locator / dependency。公共入口详见 [CODEBASE_MAP](CODEBASE_MAP.md)。

既有平台共享层继续负责 metadata、受限只读适配与 authority 校验；Engine 契约和学科 state 不强制统一。学习资料、参考可视化、学生代码输出、原学习证据和正式 Verdict 各有不同信任来源，结构统一不能抹平这些差别。

## 风险边界与暂缓事项

- 保留 URL / serialized formats / IDs / algorithms / numerical tolerances / original reducer 与反馈规则。
- 不改 CS execution provider、readiness、hidden tests、sandbox、practice CSP / Worker，不解除 result_unverified。
- 不改 Gemini / legacy AI network kill switch、同意/身份/预算/安全日志；真实服务 capabilities 的 externalEnabled=false 和 Judge disabled 在本轮检查成立。
- 后端治理账本/身份是本地参考实现，浏览器进度可由用户修改，不能作为 SaaS 成绩或生产多租户安全保证。多进程一致性、账号/同步、受审内容、正式沙箱与真实模型准入需要独立工作，未在此次实现。
- 测试跳过是真实环境边界：Judge/Redis 缺少被批准的服务、非 Chromium practice 不支持、在线视频默认 opt-in。它们不应因“重构通过”而升级为已验证能力。
- 历史文档不批量改写；2026-10-27 audit 和各 milestone 数字是当时结果。本次实测请用 [REFACTORING_REPORT](REFACTORING_REPORT.md)。

## 下一步维护优先级（本次不执行）

1. 在不复制 Lab 单源的前提下，评审纯 lookup / Web lazy binding 分层。
2. 按可信规则边界审查 domain validator / reassessment，而非泛化任意评分器。
3. 逐个降低 Math/CS/Physics 入口的 UI、恢复和持久化编排负担。
4. 统一开发入口文档和跨 registry 的内容一致性校验，保留所有稳定 ID。
5. 先测低端设备 / 大场景，再考虑 scene 计算缓存和 editor chunk 策略。

以上不是下一阶段实现或基础设施审批。完成两个本地提交和回归后停止。
