# M2.5 — 共享学习旅程架构

日期：2026-10-29。范围：零新增费用的本地 MVP 产品层；不部署、不接入新执行 Provider、不调用 Gemini。

## 目标与入口

使用 `python3 scripts/start_local_mvp.py` 启动既有本地服务，打开输出的 `?demo=local` 地址。端口占用时指定 `--backend-port 8001 --frontend-port 5175`，不结束其他进程。上方已有实验室导航选择 Physics / CS，新学习面板选择“引导课程”或“自由探索”。首次默认自由探索，不自动覆盖实验参数或代码。

仅在显式本地演示模式挂载新流程。普通入口的 AI Tutor、旧引导学习和服务端判题 API 保持原行为；本地模式使用既有离线指导，不调用在线模型。

## 共享流程

`frontend/src/learning/Journey.tsx` 复用七阶段：目标 → 概念 → 预测 → 探索 → 练习 → 解释 → 完成。课程内容来自现有 i18n common 命名空间，两种语言键一致。阶段导航支持回顾已经解锁的内容；前进需要当前阶段的证据。阶段切换将焦点移到标题，原生按钮、单选题及显式状态文本可用键盘操作。

共享组件只接收 `lesson / setup / observe / practice`，不实现模拟器。具体 Lab 负责调用现有状态和引擎：

| 课程 | 设置与活动 | 练习证据 | 完成边界 |
|---|---|---|---|
| CS 反转链表 | 用户明确应用设置；既有 playback store 加载参考算法；观察当前非平凡链表至少一次 pointer_update | `browser_practice_v1` 完成，反转链表公开样例 1 的本地后端比较返回有效且匹配；还需理解检查正确 | 不证明学生采用了指针算法，不追踪学生 Python，不是正式判题 |
| Physics 负电荷 | 用户明确设置 q=−2 nC、m=1 mg、Ex=0、Ey=200 N/C，播放已有 electric runtime 后记录 | 将 Ey 设为 400 N/C，播放并记录，再答对大小加倍的理解题 | 已验证模型分别给出 ay=−0.4/−0.8 m/s²；活动完成不等于掌握 |

课程设置明确会重置当前可视化，不改代码草稿。CS 打开练习时定位已有编辑器区域。所有六个 Physics 实验、五个 CS 题目仍可从原有控件进入。

## 本地进度契约

独立 localStorage key：`vibelearning.learning-progress.v1`。

```json
{
  "version": 1,
  "mode": "free",
  "lessons": {
    "cs": {"step": 0, "prediction": false, "observed": false, "practice": false, "check": false, "completed": false},
    "physics": {"step": 0, "prediction": false, "observed": false, "practice": false, "check": false, "completed": false}
  }
}
```

`progress.ts` 提供独立可测试的 Zustand vanilla store 工厂及页面单例。只存阶段和活动标记，不存姓名、问题文本、代码、模型响应、程序输出或时间轨迹。最大读取长度 4096，严格检查键、版本、类型、阶段范围、阶段前置条件和完成证据。

这是新命名空间，没有需要迁移的既有 M2.4 课程记录。缺失记录初始化 v1；损坏/未知版本保留原文并禁写，必须用户明确重置。未来版本需新增显式迁移器，禁止把未知版本强制降级为 v1。存储失败提示无法持久化，当前标签页仍可使用。重置仅写本进度 key，不清空 localStorage，不删除编辑器草稿或语言/工作区偏好。

进度属于可编辑的客户端自我记录，不能作为考试成绩或可信认证。刷新恢复的是历史活动进度，不是正在执行的 Python、模拟时间或未提交的答案选择。当前不跨设备、不同源或多标签页同步。

## 异步一致性

- PracticePanel 在运行开始捕获进度 epoch 和源码 revision。
- 重置、模式切换或阶段变化使 epoch 失效。
- 编辑源码/更换公开样例使本次源码 revision 失效。
- 只有当前、未取消、样例 1 的有效匹配比较才能记入 CS 练习；错误输出、格式错误、异常、超时、比较服务不可用均不记入。
- 导航/卸载仍复用 M2.4 AbortController 与 Worker 清理，不增加执行通道。

## 安全边界与费用

没有修改 `runner.ts`、frame/worker、CSP、Pyodide 版本、可信 public comparator、Judge0 adapter 或 readiness。Python 仍仅在既有 opaque sandbox iframe 内的单 Worker / Pyodide WASM 中运行；不是 macOS host Python。没有增加网络权限、隐藏测试或官方 Submit。浏览器无生产级隔离或硬 RAM 上限的既有限制保留。

服务端 `result_extraction_verified=False` 和 `result_unverified` 门槛保留；未配置/验证真实 Judge 时执行禁用。没有新依赖、账号、云资源、付费 API 或基础设施变更。

```mermaid
flowchart TD
  Entry[本地 demo=local] --> Nav[既有 Lab 导航 / 语言]
  Nav --> Journey[共享七阶段 LearningJourney]
  Journey <--> Progress[Zustand 进度 / 独立 localStorage v1]
  Journey --> CS[CS Workspace / 参考 playback store]
  Journey --> Physics[Physics Platform / 既有 runtime]
  CS --> Reference[注册参考算法 / 可视化]
  CS --> Editor[Monaco / 原有独立草稿]
  Editor --> Practice[PracticePanel]
  Practice --> Sandbox[既有 opaque iframe / Worker / 本地 Pyodide]
  Sandbox --> Output[不可信 stdout 数据]
  Output --> Compare[本地 FastAPI 公开样例比较]
  Compare --> Evidence[非正式匹配反馈]
  Evidence --> Progress
  Physics --> Engines[六个既有科学模型 / Canvas]
  Engines --> Observation[参数及播放后的观察]
  Observation --> Progress
  Server[服务端正式 Judge] --> Gate[保持禁用 / 未验证阻断]
```

该图描述本地模式新增路径；普通模式原有 AI Tutor 保留，并未被本流程替换。扩展仅需要增加课程内容和相应 Lab 的活动适配，不应复制物理引擎或放宽执行权限。
