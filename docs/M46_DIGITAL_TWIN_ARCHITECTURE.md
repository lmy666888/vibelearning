# M4.6 Computer Digital Twin Architecture

2026-11-03。**Gate A 设计记录，已继续本地实现。** 当前实现与此设计的差异/限制见文件末尾；不能用设计段落替代验收。 当前真实代码与依赖核验、测试结果、待批固定依赖见 [Gate A 提案](M46_GATE_A_DEPENDENCY_PROPOSAL.md)。本文件定义接入边界，不是已完成 3D/AI 的证明。

## 1. 状态所有者与依赖方向

```mermaid
flowchart TD
  CS[原 CSWorkspace / 显式数字孪生活动入口] --> Twin[拟新增 ComputerTwin Workspace]
  Twin --> Timeline[单一 Timeline Store: trace + step + run revision]
  Engine[纯 TS 参考算法] --> Trace[冻结的 ComputerTrace v1]
  Trace --> Timeline
  Topology[本地 HardwareRegistry v1] --> Engine
  Timeline --> Screen[虚拟屏幕 / 算法 / 伪代码 / 栈 / 逻辑内存]
  Timeline --> Scene[懒加载 Three.js Scene]
  Topology --> Scene
  Timeline --> Context[LearningContext v1 最小化投影]
  Selected[组件或 Flow 选择] --> Context
  Context --> Tutor[本地 Tutor / 显式 Mock Gateway]
  Tutor --> Existing[既有 Origin / CSRF / consent / budgets / cancel]
  Existing -. 禁用 .-> Live[真实 Gemini]
  Context --> Retrieval[严格语言 Catalog Retrieval]
  Locale[既有 languageStore] --> Retrieval
  Retrieval --> Catalog[既有资源 / 审核 / canonical URL]
  Retrieval -. 未批准 .-> Search[外部视频 API]
  Context --> Loop[结构化 LearningLoop 入口]
  Loop --> Evidence[原证据 / 原练习与再评估所有者]
  Evidence --> Review[只读跨 Lab Review 投影]
  Math[原 Math state/core] --> Context
  Physics[原 Physics runtime] --> Context
```

renderer、屏幕、AI 不各自执行一次算法；trace 为算法事实来源，store 为当前步骤唯一来源。渲染中的 pulse progress 是临时视觉插值，不改变 trace/判分。新活动放在 CS 中，原链表/树/堆、编辑器、Pyodide、Judge API 和已存草稿的 ID 与格式保留。

## 2. 共享契约设计

类型名称为拟新增的边界名；不是当前生产中可导入的 API。实现时采用严格运行时 decoder 与未知字段拒绝，TS 类型本身不构成输入验证。中英文文案使用既有 `Locale/Localized`，不新增另一套语言偏好。

|契约|必要字段|验证规则与所有权|
|---|---|---|
|HardwareComponent v1|id、kind、localized label/description/role、geometry spec、parentId、conceptIds、activityIds|固定本地登记；不接受 URL/模型生成的几何或脚本；标签可访问性与 Canvas 共用 ID|
|HardwareConnection v1|id、from、to、kind: physical/logical/pedagogical、direction、description|端点必须存在；明确不是对实际主板布线/性能遥测的还原|
|ComputerTrace v1|schemaVersion、modelVersion、algorithmId/version、canonical input、traceId、steps、result|整数数组最多 16 项、每项 [-999,999]；最多 4096 steps、递归 16；整体 UTF-8 最多 2 MiB；超限拒绝，不截断成伪完成|
|ComputerSnapshot v1|stepId/index、operation、sourceLineId、array、active indices、locals、call frames、logical memory、CPU registers、cache facts、flows|引用同一冻结 step；逻辑地址与对象 ID 显式区分；旧原始 CS trace 不被无损兼容的假设覆盖|
|SemanticFlow v1|id、source/destination component IDs、connectionId、category、stepId、explanation、durationMs、optional logicalAddress/instructionId|端点和方向必须被已登记 connection 支持；每条来自确定的模型事件，禁止随机粒子制造事件|
|Timeline state|trace、index、status、speed、runRevision、selection|一次原子 load/seek；index 必须在范围；新输入/reset 增加 revision；speed 只改计时，不改模型|
|LearningContext v1|lab、registered concept/activity、locale、lesson if applicable、model version、trace/run/snapshot/step refs、bounded facts、selected component/flow、recent actions、verified evidence refs、resource IDs、capabilities|最多 12 KiB UTF-8；只允许 topic-owned 参数与 snapshot；最多 12 recent actions、8 verified evidence refs；无 storage dump/代码/历史全文/凭据|
|TutorAnswer v1|mode、context refs、explanation、conceptIds、stepIds、inspection targets、nextAction、limitations|文本最多 4000 chars；最多 4 概念、4 targets；ID 必须属本次 context/registry；不接受 HTML、命令、任意 URL、成绩或进度写入|
|LearnerReview v1|observations、interpretations、unknowns、recommended actions/resources、evidence refs、limitations|每项解释必须有来源；没有证据返回 unknown；只有 verified mistake 才支持具体困难，不从观看/点击推导理解|
|ResourceQuery/Result v1|concept、locale、crossLanguageOptIn、catalogVersion、review policy、rows、unavailable reason、provider state|默认严格语言且概念匹配；最多 4 rows；真实登记 ID/URL；pending 不升级；未批准外部搜索永不发送请求|

这些上限是首轮实现预算，需在实现与测试中明确化，不能将本表当作已有 enforcement。Context 的 bounded facts 按 math/physics/cs 区分 schema，而不是把所有科学和算法字段塞进一个不受约束的字典。

## 3. 计算机教学拓扑与 Quick Sort 语义

拟固定组件：case、motherboard、cpu、core-0、program-counter、instruction-register、general-registers、l1/l2/l3、memory-controller、ram、storage-controller、ssd、firmware-flash、input-controller、display-controller、display。

- chassis/motherboard 是容纳/连接关系，不是计算数据的端点代理。
- 寄存器/程序计数器/缓存为 CPU 内部逻辑子组件；并不声称矩形几何对应真实芯片布局。
- CPU 通过 memory-controller 访问 RAM，persistent storage 经过 storage-controller；firmware-flash 独立，不标作 RAM。
- 输入/显示路径标明控制器与教学抽象；没有独显时不凭空声称 GPU 运行了 Quick Sort。
- Quick Sort 不必每一步访问 SSD/firmware；只有显式初始化/加载的模型事件才可产生 storage flow。场景中存在某组件不代表每步都点亮它。
- 简化 cache 使用明确的逻辑 cache-line/访问规则，hit/miss 只属于模型；原始 JS 引擎/CPU 的实际 hit/miss、指令计数、延迟和内存地址均未知。
- 采用固定 pivot 的确定性分区参考算法；input → init → frame push → pivot → compare → swap/partition → recursive frames → frame pop → complete，每个语义步骤映射本地伪代码 line ID、必要的逻辑读写与显示更新。
- flow phase 由 step + 播放内插时间决定；倒退/seek 重置 phase，不重跑带有非确定副作用的访问计数。缓存状态作为完整 snapshot 组成部分。

## 4. Timeline 与交互

load(input) 一次生成校验后的冻结 trace；seek(N) 直接选相同步，必须与逐步 replay 到 N 深度相等。复杂度计数是已模拟 compare/swap/visit 数，不用实际毫秒代替渐进复杂度。重复值、空数组、已排序/逆序/全相等输入必须有测试。

只有一个播放时钟。隐藏页面/切换活动停止推进；UI dispose 清理订阅和时钟。相机、选择不修改执行事实。点击组件或 flow 由可访问列表提供等价键盘入口。selection 在新 trace 中校验；失效 flow 清空，不保留指向旧 step 的幽灵选择。

desktop：上屏算法应用、下屏 3D，滑动分隔条采用受控 pointer capture 与键盘。mobile：Screen/3D/Timeline/AI 四 tabs，共用同一 store，不卸载重建算法以切 tab。reduce-motion 下用固定高亮代替连续 pulse。

Orbit/zoom/pan/reset、raycast hover/select、exploded/transparent/isolate/fullscreen 只改变 scene projection。WebGL 失败、context lost 或初始化超时应有明确状态和非 3D 可操作 fallback；不得用截图或空 Canvas 作为成功。

GPU 生命周期：几何/材质按登记共享；有所有权的 dispose、controls dispose、ResizeObserver disconnect、rAF cancel、事件解绑、renderer dispose；不每步创建 geometry。隐藏/idle 按需 render，动画只在可见且播放时连续渲染。是否真正释放资源要以组件测试与浏览器资源/往返观察证明，不能只凭调用 dispose 宣称无泄漏。

## 5. AI 与 Learning Loop 接口迁移

原 5 concept/topic schema 不支持硬件或 Quick Sort。先扩展明确且前后端一致的注册，新增 versioned context decoder，同时保留旧请求。禁止将旧 parse_payload 改为任意 dict 来“支持所有学科”。

本地模式基于 snapshot 事实和受审双语解释生成；HTTP Mock 使用既有安全边界与预算。所有新入口明确展示 local/mock/disabled，真实 Provider 保持代码级禁用。请求携带 runRevision/stepId/selection/locale；变化即 abort 或展示原 snapshot 标签，不将旧答案附到新步。输出涉及 step/target/resource 时逐个验证，不让模型发起状态更新。

Learning Loop 需增加新 activity 的解释/预测/练习入口，但原 source-linked reassessment 仍仅在原规则合格时进入。新活动不能复用一个已有 lessonId 来伪造资格。新的预测反馈只表示本地参考步骤预测结果；不是官方成绩或 mastery。新旧证据各自有已验证来源后，才投影到同一 review 格式；没有支持的跨 Lab 部分明确为空。

## 6. 严格语言资源迁移

当前推荐 provider 与 loop 排序都软匹配语言，修复不能只在一个面板隐藏英文标题。拟在共享查询层增加 `crossLanguageOptIn=false`，推荐与 Loop 复检都执行相同过滤；切换 locale 或 query 会使旧结果失效。语言来自 `useLanguageStore`，不通过问题文本/IP 推断覆盖。

中文某概念无资源时：同语言空结果 + 原因 + 用户显式选择其他语言；不拿函数平移的视频推荐 Quick Sort。现有 catalog 的语言为历史登记，不新增未经验证的“spoken-language verified”声明；人审仍 pending。外部 YouTube/Bilibili adapter 可以有接口与禁用状态，但无批准/合法 API 就不搜索、不抓取、不生成候选 URL。

缓存拟限制 64 个 key、TTL 300 秒；key 包含 concept、locale、opt-in、catalogVersion、review policy。外部 provider 若未来批准，还需 shared quota、timeout/result cap 与 unavailable fallback；浏览器 cache 不承担生产计费安全。最终数值须在实现中测试，当前仅设计。

## 7. 验收和分批范围

1. Gate B 先完成 Quick Sort 全链和真实 3D/非 WebGL fallback；再扩展算法。P0 五种算法逐个具有 trace/同步/预测/AI/review/双语/测试后才标 complete；P1 暂不开始。
2. Gate C 复用原 Gateway 的安全原语并严格验证新上下文；用 Mock 验证当前 step/selection、错误、取消、预算和 ID 拒绝。真实 Gemini 不验收。
3. Gate D 修复严格语言行为；旧跨语言 E2E 改为先主动 opt-in 后验证原资源，原练习/再评估/播放器权限断言不删除。
4. Gate F 只选小范围模块；每个新 Math/Physics 模块分别有科学模型、单位/范围、双语、指导、练习、context/review/资源空态和正确性测试后才算实现。现有引擎不改写。
5. Gate G 跑 TypeScript、完整 Vitest、build、隔离环境 Pytest、三浏览器、science/security/Judge disabled；测量实际 bundle/start/frame/replay/latency/往返/GPU。所有 counts 与 skips 分开，真实设备未测不冒称移动性能。
6. Gate H 才整理最终 16 份实质报告及明确 allowlist 本地提交。不 push/deploy，不读 credentials，不激活 Provider。当前只完成 Gate A，依赖等待批准。


## 8. 实现状态补充（依赖批准后）

用户已明确批准固定 8 包，安装完成且没有升级其他现有包。真实实现位于 `computerTwin/{engine,hardware,store,Scene,ComputerTwin,StructureView}`、`learningContext/`、`visualModules/` 和 backend 的 `governance/learning_context.py` / `api/routes/learning_context.py`。Scene 是真实 Three.js WebGL，独立懒加载，已有相机/硬件/路径/标签/可访问列表/失效 fallback；原截图与其他未提交工作保留。

实际差异：sourceLine 用数值行号；CPU 为一个教学核心；Frame 保存 lo/hi/pivot，寄存器为教学操作数。新题仅 formative，原再评估所有权不扩张。新动作记录有界但仅当前 document；已存原证据在用户打开 review 时由原模块读取。真实 Gemini 和外部搜索并未实现成可启用 transport；生产 shared quotas 仍是设计门槛。细节以对应模型/AI/资源/科学模块文档为准。

初始计划中的完整持久化新课程、硬件遥测、真实多用户计费和更多数学/物理模块没有因设计存在而自动完成。最终测试、性能与人工教学未完成事项见 `M46_TEST_RESULTS.md`、`M46_PERFORMANCE.md`、`M46_ACCEPTANCE.md`。
