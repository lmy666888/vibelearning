# M3 — Math Lab 架构与扩展契约

日期：2026-10-29。范围：本地、零新增费用的 Math MVP；不部署、不启用计算 Provider、不扩展 CS 执行权限。

## 当前实现与入口

主导航新增 Math，与 Physics/CS 并列。使用现有 `python3 scripts/start_local_mvp.py` 启动，再打开本地 `/?demo=local&lab=math`。可指定 `topic=math-functions`、`math-derivatives`、`math-integrals`。端口占用时使用启动器参数选择其他本地端口，不结束用户已有服务。

三个模块均可使用白名单函数、参数变换和点检查；导数模块增加割线/切线/左右极限/导函数；积分模块增加四种求积、面积、解析参考和误差图。Math 在普通本地入口也只使用确定性计算，没有 AI 请求；旧 Physics/CS 的在线/本地模式选择保留。

## 分层与文件

| 层 | 文件 | 契约与职责 |
|---|---|---|
| 课程元数据 | `frontend/src/math/curriculum.ts` | `Topic`：稳定 ID、subject、本地化键、多学段、可选 framework、prerequisites、modelId、lessonIds、depth、availability |
| 数学核心 | `math/core/functions.ts` | `FunctionModel`、参数规则、定义域、函数值、解析导数、单侧/双侧极限、可见零点；纯函数，无 React/网络 |
| 数值算法 | `math/core/calculus.ts` | 有界差商、Kahan 求和、四种积分近似、几何面积和白名单原函数参考 |
| 数学输出适配 | `math/models.ts`、`math/core/analysis.ts` | `Topic.modelId → MathModelAdapter.compute → MathOutput`，校验跨模型误用；输出 scene/analysis/convergence |
| 几何适配 | `math/visualization/scene.ts` | 将数学结果转换为点、曲线、线段/向量、区域、矩形/梯形；显式断点切分 |
| 通用绘图 | `math/visualization/CartesianGraph.tsx` | 仅消费 `Scene/Viewport`；不知道年级、课程文本或函数族；负责坐标、轴、网格、标签、投影和指针/键盘交互 |
| 通用交互原语 | `math/visualization/{ParameterControl,animation}.tsx/ts` | 参数输入允许中间编辑状态，数学状态始终保留有效值；显式开启的 RAF 最多 20 次 UI 更新/秒，退出清理 |
| 交互状态 | `math/state.ts` | 独立 Zustand vanilla store、严格 Math workspace v1、活动设置/证据适配、学段偏好 |
| 学习/评估 | `learning/{Journey.tsx,progress.ts}` | 扩展既有七阶段流程、课程证据、本地 v1→v2 迁移，保留 CS/Physics |
| 本地化/界面 | `i18n/locales/{en,zh-CN}/math.json`、`math/components/MathLab.tsx` | 完整双语内容、控件与错误；React 不实现数学算法 |

## 数学输入与输出

```ts
type FunctionModel = {
  family: Family; // 12 个固定模型，无表达式字符串
  amplitude: number; scale: number; shift: number; offset: number;
};
// f(x)=A*g(k*(x-b))+c
// 核心计算：有限数值或显式 null；极限使用判别联合。
type Limit = {kind:'finite'; value:number}
  | {kind:'positive_infinity'|'negative_infinity'|'outside_domain'|'does_not_exist'};
type Scene = {
  curves: Curve[]; lines: Segment[]; markers: Marker[]; regions: Region[];
};
interface MathModelAdapter {
  id: Topic['modelId'];
  compute(state: MathState): MathOutput;
}
```

`FunctionModel` 的参数 schema 和边界在 core 中声明、验证。所有恢复的数据先严格验证；组件只派发参数更新。`MathOutput` 把数学结论与曲线几何分开，renderer 不从画面猜测导数、零点或面积。

SVG 原语支持曲线、点/空心点、割/切线、向量箭头、着色多边形、黎曼矩形和梯形。向量属于可复用绘图能力，没有伪装为已上线的线性代数课程。轴和刻度由 viewport 自动计算；ResizeObserver 同步真实容器尺寸，SVG 保持 DPI 独立，不用固定大 viewBox 缩小手机文字。视图中心限制 ±50，两个轴跨度各为 0.5–80；检查点和微积分参数范围另有限制。

绘图被状态变化驱动，空闲不运行持续动画。只有“播放检查点动画”开启 RAF；暂停、离开 Math 或卸载会取消。指针拖动、键盘方向键和 +/−、显式缩放/平移按钮均复用有界 viewport 操作。

## 课程注册与学段

仅注册三个已实现主题：

| topic ID | model ID | lesson ID | 适用学段元数据 |
|---|---|---|---|
| math-functions | function-transform-v1 | mathFunctions | 初中、高中、本科 |
| math-derivatives | differential-v1 | mathDerivatives | 高中、本科 |
| math-integrals | quadrature-v1 | mathIntegrals | 高中、本科 |

学段是可选本地偏好，不收集身份、不估算能力、不限制操作。改变学段仅更新 Math workspace，不更新课程进度。相关主题提示按 metadata 计算，但全部已实现主题始终可选；小学/研究生当前没有对应提示时如实显示无匹配，不创建空课程。没有绑定某国固定年级，framework 字段保留可选，未建立学校体系数据库或推荐引擎。

## 进度兼容与持久化

- 原 key `vibelearning.learning-progress.v1` 保持不变以找到 M2.5 数据，内部 schema 明确升级为 **version 2**。
- `decodeProgress` 严格接受 v1 的 cs/physics 两项后，保留其全部字段和模式，只添加三个空 Math 课程，写回 v2。
- v2 严格校验五项课程、阶段顺序与完成标记；未知版本/损坏记录保留并禁写，显式 reset 才替换。读取上限 8192 字符。
- v1 迁移写入失败时保留原始存储，当前页面可用迁移后的内存状态并显示保存失败。旧版 M2.5 客户端不能识别 v2 时也会按原有规则保留并阻断，而不是降级覆盖。
- Math 参数、当前主题、视图和学段独立存于 `vibelearning.math.workspace.v1`；未知 workspace 允许当前页探索但不覆盖原文。重置 Math 只影响这一 key，不删除学习进度或其他 Lab 设置。
- 通用“重置学习进度”仍是显式确认的全课程重置，只操作进度 key；代码草稿、语言及工作区偏好不被清空。
- 进度是本地活动记录，可被用户修改，不是可信考试成绩或掌握证明；不跨设备/源/多标签页同步。

## 未来 Fourier 扩展示例（仅设计说明，未实现）

以下是扩展步骤，不能在当前 UI 中选择或调用：

```ts
// 未来单独里程碑中：
interface FourierInput { samples: readonly number[]; sampleRate: number }
interface Spectrum { bins: readonly {frequency:number; magnitude:number}[] }
// 1. 纯模型：严格限制样本数、采样率与复杂度，独立验证归一化/混叠约定。
const transform = (input: FourierInput): Spectrum => /* reviewed algorithm */;
// 2. 几何适配：频率/幅值 → Scene；复用曲线、点、向量与坐标轴。
const spectrumScene = (output: Spectrum): Scene => /* geometry only */;
// 3. 扩展 TopicId/modelId 和经验证的 MathState 输入判别联合，注册实际适配器。
// 4. 注册 metadata：多学段、先修关系、可用性、本地化键与可选课程 ID。
// 5. 添加专属参数面板、双语内容、课程证据适配和明确的进度迁移。
// 6. 独立数学/资源/可访问性测试通过后才使主题可选。
```

这是类型、注册、输入验证与适配器的显式扩展，需要实现新算法和界面，不是宣称只加 metadata 就获得功能。当前没有 Fourier、矩阵或微分方程的计算代码或占位入口。

未来较大计算可使用类型化 `ComputationProvider<Input,Output>` 接口接 WASM、可信数值库或符号服务，但 M3 不安装/激活任何 Provider。执行权限、费用与隔离需单独审批；平台数学输入绝不复用不可信 CS Python 执行面。

```mermaid
flowchart TD
 Nav[Physics / CS / Math 导航] --> UI[MathLab 控件与语言]
 Registry[Topic registry / 学段描述 / 课程 ID] --> UI
 UI --> Store[独立 Math workspace / Zustand]
 Store --> Model[按 modelId 选择纯数学适配器]
 Model --> Core[函数定义域 / 导数极限 / 数值积分]
 Model --> Geometry[Scene 几何适配]
 Geometry --> SVG[通用 SVG 网格 曲线 点 线 向量 区域]
 Core --> Results[数值与明确的未定义状态]
 SVG --> UI
 Results --> UI
 UI --> Journey[既有七阶段学习流程]
 Journey --> Progress[共享进度 v2 / v1 显式迁移]
 Store --> Local[独立 localStorage Math v1]
 Progress --> Other[保留 CS/Physics 记录]
```

## 安全与有意延期

无新依赖、eval、表达式解释器、网络计算、模型 API、宿主学生 Python、云资源或公开部署。现有 Pyodide iframe/Worker/CSP、Judge0 adapter、readiness、正式 Submit 门槛、Physics/CS 引擎和 API 都不改。

延期：M3.4 线性代数、Fourier、符号代数/任意表达式、多地区完整课程库、学习分析/掌握模型、账号同步、可加载插件框架、外部计算服务。它们仅有适配边界，没有功能占位。
