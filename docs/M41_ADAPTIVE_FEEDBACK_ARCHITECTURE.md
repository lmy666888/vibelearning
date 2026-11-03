# M4.1 — 自适应反馈闭环架构

日期：2026-11-02（America/New_York）。范围为现有五个误解的本地确定性再评估，无联网 AI、搜索、课程扩张或部署。

## 首轮实际代码审计

- `diagnosis.ts` 的五个现有 rule 仅从对应 lesson/source 的真实错误产生假设，`supportingEvidenceIds` 指向 evidence v1；后续原检查点答对可能追加纠正 ID。保持算法不变。
- `evidence.ts` 是独立 version1/120条/30天/64KiB 的原课程事件，source 只支持 prediction/comprehension/exploration/practice。不能将新测验伪装成原课程 comprehension，故不扩充或重解释旧记录。
- `LearningJourney.check()` 处理实际选择，Math 活动完成标志不等于错题信息；`progress.ts` 的 version2、Math workspace 和原 lesson completion 门槛均保留。
- `knowledge.ts` 和 Math curriculum 是既有稳定 ID 来源，不新建课程体系。Physics/CS lesson 是 physics/cs，对应 uniform-electric-field/reverse-linked-list。
- `Panel.tsx` 已负责显式诊断、资源推荐和视频。新组件作为同面板末尾一个共享区域，三个学科使用同一 engine。
- `VideoArea/resources` 的官方域名、ID校验、双阶段加载、sandbox/referrer/lifecycle 不变。视频没有任何完成回调进入再评估系统。

## 模块

|文件|职责|
|---|---|
|reassessmentItems.ts|10条本地中英固定题、topic/concept/rule关联、显式版本、解释和教育阶段；静态引用校验|
|reassessment.ts|独立有界 session store、严格 decoder、动作转换、原证据引用、配额/未知版本/多标签写冲突处理|
|learningFeedback.ts|只按真实答案评估反馈和下一行动，不读视频/资源打开状态|
|ReassessmentArea.tsx|现有 Panel 内的题目、提交、证据比较、历史检查、重试/迁移/返回和作用域重置|
|intelligence locales/CSS|沿用 i18next EN/ZH 和设计样式；题目自身使用同一语言枚举的双语内容|

```mermaid
flowchart LR
  J[原 LearningJourney 真实错误] --> E[原 evidence v1]
  E --> D[原诊断规则]
  D --> P[原共享 Panel]
  P --> V[原资源/可选官方视频]
  P -->|明确 Check My Understanding| S[reassessment v1 store]
  E -->|只引用 ID，不复制原证据| S
  Q[10条固定双语题 registry] --> S
  S -->|真实选择/提交，追加 attempt| F[确定性 feedback]
  F --> N[复习/重试/迁移/返回建议]
  N -->|用户决定| P
  S <--> L[(独立有界 localStorage key)]
  N -->|返回，不改状态所有者| W[原 Math/Physics/CS 工作区与 progress v2]
```

## 交互及恢复

打开 Panel/诊断/视频都不创建 session；显式按钮才开始。原 source IDs 与 diagnosedAt 固定绑定诊断。单选项 ID 同步保存在 session，切语言、关闭、刷新/跨 Lab 再回来可恢复；关闭 Panel 不强制退出，明确 Exit 标记 exited；恢复须手动点击 Resume。结束仅结束这次复习，不更改原课程完成状态。

可查看原错误及每一次新尝试，错答不被正确答案覆盖。新建会话保留旧会话，但固定题重复曝光不计独立迁移证据；最多20会话、每题3次/会话6次。没有无限自动出题、强制导航或视频完成门槛。

## 性能与隐私

新引擎在原 lazy Panel 内，无后台网络/轮询/SDK/执行器。当前构建 Panel chunk35.99kB/gzip11.41kB，主包777.47kB/gzip252.18kB；比上轮更大，>500kB提示仍在。无新增依赖，没有低端设备/FPS SLA 测量。源引擎未改，真实 UI E2E 检查运行/暂停与返回；不声称零开销。

只存随机本地记录 ID、固定题/选项 ID、结果、时间与必要状态，不收集账号、代码、姓名、邮箱、观看历史、个人特征。不向视频平台发送答案；普通视频加载本身的网络隐私边界保持原样。数据可被本机用户改写，不是可信考试或防作弊系统。
