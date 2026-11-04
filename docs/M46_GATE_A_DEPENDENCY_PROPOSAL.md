# M4.6 Digital Twin — Gate A 审查与依赖审批提案

日期：2026-11-03，America/New_York。**以下为 Gate A 历史审批记录。用户随后明确批准固定 8 包，已按提案安装；最终实现结果见 M46_ACCEPTANCE.md。**

本文件对应用户最新的《AI-Native Computer Digital Twin, Visual Learning Expansion & Intelligent Tutoring》附件，不把此前同名 M4.6 Production Beta 的基础设施工作当成数字孪生交付。新附件 §2 要求：

> Before installing a new 3D, AI, or video-provider dependency, provide the exact package proposal, licensing implications, bundle impact, and reason it is necessary. Stop at the approval gate if required.

本次没有安装依赖、修改 package/lockfile、激活外部服务、推送或部署。下文需要用户批准的是限定的 3D npm 依赖集合，不包含真实 AI、外部搜索或基础设施授权。

## 1. Git 与工作区核验

- 当前分支：`feat/release-hardening-scientific-qa`。
- M4.4：`7a676f7b2ca4c02e44f5d5dc884c5d10f6bae21d`。
- M4.5：`4d7967709d1482654b087e18f154a8b8f099a04c`。
- 当前 HEAD：`c8300a8cfd228101a305c3086fc8af47750e7e0d`，父提交 `0f9a61b7a12abbdc4a1771ec9ac586a213dc5c51`。
- 后两个提交是此前生产 Beta 方向的学习持久化契约/受限测试实现；保留历史，但不是本数字孪生里程碑的实现。
- 原有 App、Landing、Physics 拖动生命周期修复、同意 UI、离线教学审核包、测试及基准脚本等未提交修改保留；14 张历史截图未纳入任何新提交。
- 本 Gate 没有创建新 Git 提交，没有切分支、reset、amend 或重写历史。

## 2. 真实代码审查结论

|系统|核验到的当前能力|新任务需要补充的部分|
|---|---|---|
|入口/懒加载|`platform/webWorkspaces.ts` 对 math/physics/cs 静态白名单懒加载；原 ID 和深链接有消费者|在 CS 内增加显式活动入口，3D 单独 lazy；不新增一个与 CS 竞争的学科来源|
|CS 参考引擎|`cs/core/contracts.ts` 仅 list/tree/heap；`trace.ts` 有冻结、有界 trace；`playback/store.ts` 一个播放索引/时钟|新增独立版本的计算机执行 trace，先 Quick Sort；不能把参考 trace 冒充学生代码执行|
|渲染|Math/CS 为 SVG，Physics 为 Canvas；package 中没有 Three.js、R3F、Babylon 或其他 3D 依赖|真实几何体、透视、深度、光照、射线选择、相机与资源释放；不是把二维图标称作 3D|
|AI|`assistant/core.ts` 只支持 5 个原概念；`shared/assistant-policy.json` 明确 topic/参数白名单|版本化新上下文/新概念登记，不能把 Quick Sort 伪装成链表 topic|
|Gateway|`backend/app/api/routes/assistant.py` 复用 loopback、Origin、cookie/CSRF、单次 grant；`mock_gateway.py`/`external_budget.py` 有 Mock admission、预算、取消|复用安全原语、增加严格的新上下文与输出验证；禁止放宽旧请求、增加 env 绕过或新建竞争身份系统|
|学习证据|`intelligence/evidence.ts` 120 条、30 天、元数据白名单，原 lesson/checkpoint/outcome 所有权严格；`useLearningLoop.ts` 使用原证据与原再评估|新活动先记录明确的 inspection/prediction 来源；旧证据只读适配；不伪造老 lesson 错误或课程完成|
|资源|`resources.ts::CuratedResourceProvider` 与 `learningLoop/coordinator.ts::rankResources` 语言只是排序项|默认严格同语言过滤；各入口共用策略，明确跨语言 opt-in；缓存必须含 language/opt-in/catalogVersion|
|视频真伪/审核|6 条已有真实登记来源，只有 1 条 zh-CN，human approval 为 0；canonical URL/嵌入有白名单|保留 pending 与历史元数据含义；新算法暂无已核实的视频，诚实返回空结果，不造链接或语言审核|
|科学引擎|已有 Math core 与 6 个 Physics 引擎和验证|扩展沿用原引擎，不为了统一 UI 重写数学/物理算法|
|执行边界|真实 Gemini 与正式 Judge 不可用/禁用|不因本里程碑放开；新增参考算法只处理有界数据，不执行学生代码|

相关历史依据已读取：`docs/architecture/CODEBASE_MAP.md`、`LAB_MODULE_GUIDE.md`、`M44_ACCEPTANCE.md`、`M45_ACCEPTANCE.md`、`M45_TEST_RESULTS.md`、`M45_SECURITY_AND_PRIVACY_REVIEW.md`。历史测试仅用于了解基线，下面单独记录本 Gate 实际执行结果。

## 3. 建议的准确依赖范围

选用原生 Three.js，与 React 通过单个受控 Canvas 组件接合。暂不引入 React Three Fiber、Drei、物理引擎、模型加载器、补间动画库或视频 SDK。`OrbitControls` 来自同一个 `three` 包，不增加独立包。

|层级|准确包与版本|许可证|用途/边界|
|---|---|---|---|
|直接 production|`three@0.187.0`|MIT|WebGL 3D、几何、材质、相机、射线选择和 OrbitControls；无声明的运行时依赖|
|直接 development|`@types/three@0.187.0`|MIT|与 renderer 同版本的 TS 类型；three 本身未声明类型入口|
|类型包间接依赖|`fflate@0.8.3`|MIT|上游声明依赖；本场景不导入压缩/模型加载功能|
|类型包间接依赖|`@types/webxr@0.5.24`|MIT|类型引用；不申请 XR 权限|
|类型包间接依赖|`meshoptimizer@1.1.1`|MIT|上游声明依赖；不导入优化器|
|类型包间接依赖|`@types/stats.js@0.17.4`|MIT|类型引用；不加载 stats 面板|
|类型包间接依赖|`@tweenjs/tween.js@23.1.3`|MIT|上游声明依赖；不导入，动画直接按 canonical timeline 计算|
|类型包间接依赖|`@dimforge/rapier3d-compat@0.12.0`|Apache-2.0|上游类型集合依赖；**不启动或用于物理计算，不替代现有 Physics 引擎，不打包其 WASM**|

上述 8 个包的 registry 元数据均已逐个公开核验；所列 6 个间接包自身无声明依赖（空表或不存在）。批准后再用明确的 lockfile 和对 `@types/three` 范围内的 overrides 固定间接版本；保留现有 dompurify/undici overrides，不升级其他现有依赖。若实际安装计划额外解析出本表以外的新包，暂停并报告，不将批准解释为任意依赖授权。

MIT 要求分发时保留版权和许可文本；Apache-2.0 的间接依赖需保留适用 LICENSE/NOTICE。其存在于开发依赖不意味着浏览器需要下载它；最终构建仍需核查没有非预期运行时导入。安装前只读检查元数据，未执行包内脚本；批准后的安装使用 `--ignore-scripts`，不以安装脚本拉取资产。该策略不等于完整供应链安全认证。

核验来源（2026-11-03）：

- [three 固定版本 registry 元数据](https://registry.npmjs.org/three/0.187.0)
- [three 固定版本源代码与许可证](https://github.com/mrdoob/three.js/tree/r187)
- [@types/three 固定版本 registry 元数据](https://registry.npmjs.org/@types%2fthree/0.187.0)
- [fflate](https://registry.npmjs.org/fflate/0.8.3)、[@types/webxr](https://registry.npmjs.org/@types%2fwebxr/0.5.24)、[meshoptimizer](https://registry.npmjs.org/meshoptimizer/1.1.1)、[@types/stats.js](https://registry.npmjs.org/@types%2fstats.js/0.17.4)、[@tweenjs/tween.js](https://registry.npmjs.org/@tweenjs%2ftween.js/23.1.3)、[Rapier](https://registry.npmjs.org/@dimforge%2frapier3d-compat/0.12.0)

## 4. 体积影响：实测值与尚未测量值分开

未安装到项目。公开 three tarball 在内存读取并验证 registry 给出的 SHA-512，未解压到项目、未执行其中代码。实际 tgz **4,795,351 bytes**，包总展开大小 **21,030,536 bytes**；上述完整 8 包 registry 展开大小合计 **31,772,233 bytes**，不含 npm 文件系统开销/实际去重差异。

|读取的上游发布文件|原始 bytes|gzip bytes（Python gzip，mtime=0）|
|---|---:|---:|
|`build/three.core.js`|1,474,799|290,019|
|`build/three.module.js`|658,900|129,393|
|`examples/jsm/controls/OrbitControls.js`|40,918|8,498|
|以上逐文件相加|2,174,617|427,910|

这些是上游文件体积，**不是 Vite tree-shake/minify 后的新增 bundle、首屏下载量或性能保证**。当前发布包没有旧版的 `three.module.min.js`；第一次测量脚本因此失败，修正为读取实际发布文件后成功，没有安装替代包或猜测体积。

批准后验收：3D 保持独立动态 chunk；landing、Math、Physics、原 CS 参考界面不预加载；检查实际 build manifest/network。期望新增 renderer 及控制器 chunk 合计 gzip 不超过 500 KiB，作为待验证预算而非现成结果。若超出，报告并评估，不提高告警阈值掩盖问题。真实启动/帧时/GPU/内存/移动指标需完成场景后测量。

## 5. 为什么采用此方案

- 直接 Three.js 已覆盖本任务所需的透视、几何、深度、选取、OrbitControls 和显式 dispose，不需要同时引入一个 React 渲染生态。
- 无外部 3D 资产、CDN、字体、纹理下载。所有机箱/板卡/芯片/总线由本地几何构造，教学拓扑由业务模型定义，renderer 不猜测 CPU 事件。
- 硬件控制、算法引擎、学习上下文应为纯 TS，可在没有 WebGL 的单测环境测试；WebGL 不可用时仍显示真实同一步的屏幕、拓扑清单、流事件与学习面板。
- 原生 WebGL 也能实现真正 3D，但会额外承担矩阵/拾取/控制器/资源恢复等底层实现和测试成本；不为绕过明确审批而临时手写一套难维护渲染库。
- 不要求 AI 或视频新依赖：优先使用既有 fetch/FastAPI/治理代码与静态资源；外部 Provider 保持关闭。

## 6. 本 Gate 实际检查结果

|检查|实际结果|边界|
|---|---|---|
|Git 基线、工作区、package 清单|完成|未读取 .env 或其他凭据|
|官方 registry 8 包元数据/许可证与 three tarball 完整性|完成|只读公开下载、内存解析，不是安装或安全认证|
|`npm run typecheck` 首轮|失败，2 个诊断|此前新增的未提交 `reviewPackage.test.ts` 临时 `/tmp` 导出分支使用 Node API，而现有 tsconfig 不含 Node types|
|上述诊断修正后 `npm run typecheck`|通过|删除可选导出分支及 fs import，不增加类型依赖、不删除或放宽任何测试断言；离线审核包计算不变|
|5 个现有接入点测试文件首轮|150 passed，0 failed/skipped|播放、助教、资源/证据、domain、协调器|
|增加审核包文件后的最终专项|**181 passed，6 files，0 failed/skipped**|完整命令见下；两轮重叠，不加总为 331|
|完整 Vitest / build / Pytest / 三浏览器 / science|本 Gate 未执行|Gate B 尚未实施；此前报告不冒充本 Gate 全量验收|
|真实 3D、真实 AI、外部搜索、真机/GPU|未执行|依赖审批/实现/外部批准尚未满足|

专项命令，cwd 为项目 `frontend`，使用已有安装：

```sh
npm run typecheck
npm test -- src/intelligence/reviewPackage.test.ts src/cs/playback/store.test.ts src/assistant/core.test.ts src/intelligence/intelligence.test.ts src/platform/domain/domain.test.ts src/learningLoop/coordinator.test.ts
```

本 Gate 文件变动：新增本提案和 `M46_DIGITAL_TWIN_ARCHITECTURE.md`；对此前未提交的 `reviewPackage.test.ts` 移除 Node-only 临时导出逻辑。其他此前已存在的修改不因此归入本 Gate 新交付，也不丢弃。

## 7. 待审批事项与后续顺序

请求批准：安装表中固定的 `three@0.187.0`、`@types/three@0.187.0` 及明确列出的 6 个间接依赖，用于本地构建与测试数字孪生；不包含外部 API/云/部署授权。

批准后按附件顺序继续 Gate B：Quick Sort 纯 trace/拓扑/统一 snapshot → 场景与双视图 → inspection/LearningLoop → Gate C Mock Tutor → Gate D 严格语言路由 → P0 与科学模块 → 全量回归、实测和最终文档。所有功能完成状态按实际结果逐项报告。**当前停在安装审批门槛，不能宣称里程碑完成。**
