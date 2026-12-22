# M4.2A — Universal Learning Assistant Architecture

日期：2026-11-02。范围：本地确定性共享问答；没有启动 M4.2B。

## 前置审查与复用

实际工作树含大量历史未提交修改，未使用 HEAD diff 作为本轮清单。本轮源文件 SHA256 基线位于项目外 `/tmp/m42a-baseline.json`。保留原 Lab、引擎、API 和 UI。

- `platform/labs.ts` / `LabWorkspace.tsx`：仅 Physics、CS、Math，静态注册、稳定 lazy 身份；没有新增学科。
- `learning/Journey.tsx`、`intelligence/knowledge.ts`：5 个既有课程主题和 5 个权威 concept ID；没有另建知识索引。
- `intelligence/diagnosis.ts`、`reassessmentItems.ts`、`ReassessmentArea.tsx`：原诊断和再评估是唯一评分来源。
- `intelligence/resources.ts`、`platform/resourceProvider.ts`、`VideoArea.tsx`：复用目录、排序、canonical 校验、点击加载与卸载，不改 iframe/CSP。
- `platform/tutor.ts`：原模拟 Provider 继续用于原契约测试，不进入本次学生体验；ProviderContract 增加兼容的泛型结果，结果 kind 可表达 reviewed/unsupported/clarification。
- 旧 FastAPI AI endpoints、Physics Tutor、CS deterministic Tutor 保留；新助手不调用它们，也不引入后端 endpoint。

## 实际数据流

```mermaid
flowchart TD
  M[Math workspace allowlisted parameters] --> A[Shared AssistantAccess lazy panel]
  P[Physics uniform-field parameters] --> A
  C[CS algorithm ID / step / node count] --> A
  A --> S[Immutable bounded snapshot]
  S --> V[Existing TutorQuestion validation]
  V --> K[Bilingual bounded aliases / authoritative concept IDs]
  K --> U[Unsupported / clarification]
  K --> E[Reviewed bilingual explanations]
  E --> N[Existing Math / Physics numerical engine]
  E --> R[Existing curated resource adapter]
  R --> W[Existing VideoArea click-to-load / external fallback]
  E --> L[Existing lesson / explicit reassessment access]
  L --> G[Existing evidence prerequisites and scoring]
```

## 实现

`frontend/src/assistant/core.ts` 包含快照构建、边界验证、有限词汇分类、讲解条目及实现 `TutorProviderContract<Answer>` 的本地 Provider。说明条目引用原 concept ID；不是并行课程或评分引擎。

`Assistant.tsx` 提供双语自由输入、当前主题、取消、加载/错误、概念与稳定解释 ID、上下文检查、资源和课程/再评估入口。`Access.tsx` 使用模块级 lazy；三处 workspace 调用只提供明确参数投影。面板不是生成式 AI，文字明确披露。

已有引擎核对当前导数差商和电场合力/加速度；其他讲解是明确标识的概念例子，不能将固定例子当作当前模拟的计算结果。知识匹配只限当前主题；跨主题或多个匹配返回 clarification。

未映射的 Physics/CS 实验仍可打开面板，但显示缺少已审核主题，不伪装为电场或链表课程。树与堆可视化照旧，新增助手暂不讲解它们。

## 响应生命周期

每次提交同步锁定一个 AbortController 与序列号，双击不会发起第二个并行请求。3 秒 cooperative deadline；取消/关闭/unmount/语言变化清理，过期序列结果不可呈现。主题变化通过 key 重建面板；跨 Lab 卸载；问题不跨 Lab 携带。参数改变不会重写已有快照，界面标注提交时状态。

这不是 CPU 沙箱。当前 Provider 都是受审本地有限函数；未来网络实现需要独立可中止 transport、安全评审和批准。

## 后续扩展仅设计

`FutureAssistantApproval` 描述授权 LLM、YouTube 搜索、Bilibili discovery、source verification 的最低边界。未注册或启动任何未来 Provider。

M4.2B 需另行批准：具体供应商/模型与 endpoint、允许发送的字段、明确用户同意、数据保留/删除策略、预算上限和限流、来源验证与人审流程、服务端密钥管理、独立安全测试。资源候选默认 unverified/not-approved；发现结果不能自动进入官方 embed。权限由受审 host policy 授予，Provider 不能自行申请并执行工具。新增依赖/CSP/部署仍需单独批准。
