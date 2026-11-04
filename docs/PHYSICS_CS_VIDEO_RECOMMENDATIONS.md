# Physics / CS Learning Analysis & Videos — 定向扩展

日期：2026-11-04。交付范围：本地实现、Mock / 离线测试、公开元数据核验和本地提交；不推送、不部署、不启用真实 Gemini 或外部搜索。基线：`91ff96c2a83bc259aa1408da472c158898c9061b`，现有分支 `feat/release-hardening-scientific-qa`。原有未跟踪 `docs/screenshots/` 保留，不纳入提交。

## Gate A：真实 Math 链路审查

1. `math/components/MathLab.tsx` 将原有课程 ID 传入 `learning/Journey.tsx`，保留七阶段流程和实际可视化。三个 Math 课程仍由原进度 owner 管理。
2. Journey 的 `check` 根据既有选项作确定性检查，调用 `intelligence/evidence.ts::record`；探索和数值练习另有证据。`activityRecords` 是补充过程记录，不取代原测评。
3. `intelligence/Access.tsx` 延迟加载 `Panel.tsx`。点击 Analyze My Learning 后，`diagnosis.ts::analyzeEvidence` 验证事件、去重、按指定检查点规则形成 possible / corrected 假设。五个规则不是通用心理诊断器：函数平移对应 prediction，导数和积分对应 comprehension。
4. `CuratedResourceProvider.recommend` 依据真实 topic / concept / misconception 关联检索有限目录，再经过资格和所选语言筛选，按概念、主题、语言、阶段、核验、人工审核和误区关联的既有字典序排序。无热度、评分或掌握分数。
5. `VideoArea` 首先折叠；展开仍不联网，用户再次点击才加载 YouTube 官方 nocookie iframe。Bilibili 保持外链。frame load 不证明实际播放，打开视频不证明理解。
6. 这是本地规则分析及静态核验目录，不是实时 Gemini 推荐。共享 Gateway 的显式 HTTP Mock 和独立开发 Gemini 入口保留；本轮没有外部模型请求。

具体追踪：函数平移错误预测 → `mathFunctions:prediction:v1` → `translation-sign` → `function-translations` → EN `ka-shifts` / 中文 `cn-transformations` → 既有视频组件。导数有限 h 错误走 comprehension → `finite-secant-exact` → `3b1b-derivative`；中文没有同语言条目时不得自动回落。Math 原有课程、规则、目录条目、数值练习与播放限制保持不变。

## 共用架构与实现

```mermaid
flowchart LR
  P[Physics Journey / SHM] --> E[既有 evidence + activityRecords v1]
  C[CS reference trace / hardware selection] --> E
  M[Math Journey] --> E
  E --> D[原五规则诊断 / Context advisory projection v1]
  D --> Q[CuratedResourceProvider]
  S[Shared learning-context policy] --> Q
  K[同一个有限资源目录] --> Q
  Q --> F[资格检查 + 严格 locale + 显式跨语言]
  F --> R[同一个字典序排名]
  R --> V[既有 VideoArea / ContentReviewNotice]
  G[ContextTutor / 既有 AI Gateway] --> E
```

`LearningResource.activityMappings` 是同一目录上的增量绑定，引用现有共享 Context 的活动和概念 ID；不创建另一份课程目录。旧五主题的 topicIds / Concept / Evidence / Reassessment 合约不扩张。新 `recommendActivity` 验证完整 Context、注册资源身份、活动与概念归属、硬件目标；与旧 `recommend` 共用 `rankResources`、审核资格及四条上限。

`ContextResources` 保留 64 项 / 五分钟有界缓存，键包含活动、语言、显式 opt-in 和检查目标。未知候选不来自 AI 或搜索。资源清单和人工审核库存仍由原目录派生。新增条目纳入同一个 reviewer queue 和 publication inventory；public-beta 仍要求真实人工批准。

## Physics：先完成已有电场课

已有六个注册科学引擎：匀强电场、二维洛伦兹力、多区域电磁场、双缝干涉、开普勒轨道、动量碰撞；另有已存在的解析简谐振子拓展。没有新增波实验。

本轮完成电场固定预测题及字段倍增理解题的分析接入。固定题是 q=−2 nC、m=1 mg、Ey=200 N/C，a=−0.4 m/s²；倍增至400给出−0.8。补充记录明确使用**固定题目快照**，与当前运行模型参数分别展示，不能把固定题假装成实时实验测量。真实参数由只读 Context 展示。开关面板和视频不调用模拟 commit/reset/seek。

正误答案都可取得 EN 电场资源；正确答案显示巩固，不造错误。原有真实错误仍可显示既有负电荷规则及后续纠正。没有证据时提供课程入门资源并保留证据不足提示。电场流程先通过三浏览器原验收，再扩展 Context 活动。

SHM 复用真实 `harmonic()`：一维胡克模型、无摩擦无驱动、SI。原有“当前加速度符号”练习现在保存真实快照并接入同一分析入口，保留 T=2π√(m/k) 的模型说明。没有谎称实施“质量变化预测题”；目前 SHM 两种语言视频均为空。其余五个科学引擎未被虚构成已有固定预测课程，本轮没有为其创建新测评或视频绑定；详见覆盖表。

## CS：Quick Sort / Digital Twin 优先

新增可展开的引导步骤，导向已存在的时间线预测控件。五种算法的真正下一步仍由 `trace.steps[index+1].operation` 判断；检查后在既有 `activityRecords` 记录当前 Context 和步骤题 ID。精确选项字符串不在旧记录值域中，记录正误而不假装保留未存储的选项。

Quick Sort 首先完成“引导 → 预测 → 检查 → 分析 → EN 视频 → 返回原 trace”；RAM 检查通过同一快照和目标映射到缓存层级资料。再覆盖 heap-sort、binary-search、bst、hash-table，各自概念、复习主题及 EN 候选独立匹配，不混用泛化视频。硬件模型是教学抽象，不是主机遥测，不运行用户 Python。

## UI 与语言

旧 Physics/CS Panel 仍保留 Analyze、原误区证据、再评估和 Return；只补齐正确/证据不足情况下的课程资源，以及显式跨语言。新版 Context 活动使用相同入口文案、aside 样式、审核披露和 VideoArea。原学习状态不由分析组件拥有。

新活动资源的 opt-in 随活动、语言、组件/连接目标隔离；关闭面板卸载播放器。旧面板 opt-in 也随语言/课程变化清除。未经过核验的中文视频不入推荐目录，显示诚实中文空态；用户可主动选择其他语言。播放器不自动播放，支持可信外链返回。

## 安全与 AI 模式

没有新增依赖，没有读取或输出凭据，没有更改环境配置、Judge 安全阻断、身份、预算、网络或部署。未开启搜索 Provider。AI 不能供应 URL / video ID，ContextAnswer 的既有 registered-ID 边界不放宽。本轮不实现可选的 AI 候选解释：资源解释与复习建议使用确定性逻辑；已有 ContextTutor / Gateway 仍可讲解快照，真实 Gemini 不作验收依赖。

结论：功能与 EN 主链路可本地验收；**资源覆盖仍为部分交付**。中文 Physics/CS、SHM 资源、部分硬件专题、人工教学批准和真实视频播放仍存在缺口，不能宣称全语言全活动推荐完成。
