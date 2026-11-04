# M4.6 Context-Aware Tutor Architecture

2026-11-03。新通用面板 `learningContext/ContextTutor.tsx` 被 Twin、单位圆与简谐运动消费；旧 Assistant 保留其原 5 概念解释及旧 Mock API，并加入共享 context/过程回顾的只读入口。

模式明确分离：

- `local-deterministic`：前端白名单模型事实与确定性说明，无网络、不是生成式 AI。
- `mock`：经过 FastAPI 的本地确定性 HTTP Mock，不是 Gemini。
- 真实 Gemini：原 Provider 的代码级禁止与零预算保留，没有新开关绕过。
- 外部搜索：禁用，没有替代成伪造视频。

用户可解释当前操作、看到下一操作、检查所选 component 或 flow 与其原 step。支持中英文。Quick Sort 给出分区/递归/比较/交换的局部原因；组件说明和模型数值仍是本地事实来源。对命令/非教学请求给范围限制。它不是任意自然语言推理系统、真实 ISA 模拟器、持久会话记忆或官方成绩判定。

HTTP 流程：已有 mock-session → context-preview → 用户单次确认 → context-grant → context-explain。复用原 loopback/Origin/session/CSRF/ConsentStore/MockAdmission/audit，不创建另一套身份或计费 authority。新模型名 `learning-context-v1` 仅对应本地函数，不进入真实 Provider。

请求捕获不可变 context；context、语言、选择或 step 变化时 abort 当前请求并撤回预览。已展示答案保留原引用并标旧快照，不无声附到新步骤。React 仅输出文本，不解释 HTML；输出验证拒绝任意导航/指令/grades。

当前讲解模板覆盖有限、未人工教学批准；Mock 成功只证明安全链路和 schema，不证明 Gemini 可用或教学效果。详细上限与 API 见 BACKEND_API / SECURITY_REVIEW，实际结果见 TEST_RESULTS。

HTTP client 复用原 `withTutorDeadline` 设置每请求 3 秒 deadline，abort 父请求和 timeout 均清理 timer；额外单测覆盖停滞与取消。新 body reader 的 2 秒限制与真实 provider 禁用独立，不把客户端 deadline 视作生产 token/cost 控制。
