# M4.0 学习智能架构

审阅更新：2026-11-02（America/New_York）。任务于 2026-10-29 开始；本次按更新附件补充导数课主验收。状态：本地功能已实现，真实视频播放尚未确认，不能视为完整验收。

## 实际仓库审计及实现计划

- `frontend/src/learning/Journey.tsx` 的 `check()` 原来只有临时 answer/feedback，答对才更新进度；错误选项没有历史记录。Math `lessonEvidence` 是活动完成门槛，不能替代错题证据。
- `learning/progress.ts` 在原 key `vibelearning.learning-progress.v1` 内保存 version 2；Math 的 curriculum/state 已有三个稳定 topic ID、独立工作区和阶段偏好。保留这些契约。
- 原有 Physics/CS 的 lesson ID 为 physics/cs；实验 ID uniform-electric-field、题目 ID reverse-linked-list 保留。
- 共享入口选择 Journey 末尾；Math 一处传递 stage，CS 仅在现有完成回调写入不含代码的证据。既有 AI Tutor 接口不参与新分析，不调用 Gemini。
- 实施顺序：复用主题 → 独立证据 → 窄规则 → 有出处目录 → 共享懒加载面板 → 官方播放器 → 回归验证。没有新增依赖。
- 本地 index.html 无 CSP；practiceHeaders 的 CSP 只作用于 Python iframe 路径；生产 nginx 的 default-src self 会阻挡外站 frame。本次不修改任何既有安全策略，不承诺生产嵌入可用。

## 真实数据流

```mermaid
flowchart TD
  J[共享七阶段 LearningJourney] -->|实际题目 check / observation| E[独立 evidence v1 Zustand store]
  C[CS 现有练习完成回调] -->|无代码 outcome + epoch| E
  M[现有 Math curriculum] --> K[跨学科知识投影 registry]
  E <--> LS[(本地 learning-evidence.v1)]
  P[既有 progress v2 与实验工作区] <--> J
  A[显式 Analyze My Learning] --> D[本地确定性 diagnosis]
  E --> D
  K --> D
  D --> R[CuratedResourceProvider 离线固定目录]
  R --> U[共享懒加载 Panel]
  U --> V[展开 + 点击加载 VideoArea]
  V -->|固定官方 ID URL| Y[YouTube privacy-enhanced iframe]
  V -->|canonical fallback| O[原站页面]
  U -->|卸载面板且不重置| J
  F[FastAPI 既有 AI / CS API] -. 原有流程保持 .-> C
```

## 模块职责和边界

`knowledge.ts` 投影 M3 主题；`evidence.ts` 负责本地存储校验、保留和重置；`diagnosis.ts` 提供五条可解释规则；`resources.ts` 包含六条资源与 Promise 型 provider 扩展接口；`Access/Panel/VideoArea` 负责按需加载及可访问交互。未来联网 provider 只是类型扩展点，本次不实现搜索。

面板关闭不卸载实验，不调用 reset/setup；原答题、进度、Math 参数、暂停的 Physics 时间、CS 草稿由原有所有者管理。跨学科同一证据协议，但诊断按 lesson 隔离。语言切换保留证据和进度并卸载当前视频。无全局学习能力评分、账户、跨设备同步或学习路径生成。

## 性能和隐私

Panel 独立 lazy chunk 15.22 kB（gzip 4.82 kB）；初始无第三方 iframe/缩略图/视频请求，无持续轮询。证据上限 120 条、30 天、64 KiB。关闭/切换清理 iframe 和加载计时器；不改变 Math/Physics 动画循环。当前主包 768.95 kB、gzip 248.99 kB，构建仍有 >500 kB 提示；没有进行未经要求的打包重构。以往 M3 754.46 kB 只是历史参考，不是本次同环境对照 benchmark。

没有实测 FPS/堆内存或全设备性能，不能声称零性能成本。点击加载后视频平台会接收网络/浏览器信息和 origin referrer；学习证据不主动上传，但这不构成匿名或合规认证。
