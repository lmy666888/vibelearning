# M4.7.1 Gemini 本地真实调用审批包

2026-11-04。状态：代码实现并通过合成测试；用户另行批准后，真实计数检查返回404，真实生成未执行。没有检查或输出密钥值，也没有修改 .env。

## 不变边界
旧 provider.py 的 MockTransport 强制阻断、DisabledGeminiAdapter、生产 AI 配置均保留。新的开发入口只有专用 `python -B -m app.gemini_dev` 安装运行时；普通 app 默认返回 LIVE_DEV_DISABLED。共享现有 HTTP-only session、Origin、CSRF、一次性 digest-bound ConsentStore 和 LearningContext。前端先预览最小上下文，再单次批准。无模型工具、执行、检索、评分或掌握权威。

## 本轮独立审批的范围
- 仅 Google Gemini `gemini-2.5-flash-lite`，HTTPS 固定主机；服务端私密加载现有 LLM_API_KEY，不请求在聊天发送凭据。
- 专用后端 127.0.0.1:18086，单 worker、不信任 proxy、拒绝 forwarded 标记、明确 loopback 前端 Origin。默认端口不会启动。
- 独立项目外 0600 审批 JSON：version=1、purpose=m471-local-live-test、approved=true、model、expires_at（最多一小时）、max_requests≤10、max_micro_usd≤20000、approval_id。**本文件不是审批凭证**，审批后在项目外创建了本轮限时manifest；随后kill，账本保持阻断。
- 项目外 SQLite 0600 账本：BEGIN IMMEDIATE 原子次数/费用/并发/幂等控制，最大并发 1；进程重启保留用量，崩溃活跃项阻断重启调用，拒绝另一审批替换同账本。未知、失败、取消均保留全额预留。
- 每次最多 8192 输入 token（先对同一 contents 调 countTokens），512 输出 token，thinkingBudget=0，candidateCount=1、无重试。输入/响应字节上限 12KB/32KB，整次 20s 超时。最多 10 次生成和对应最多 10 次 countTokens；countTokens 失败不生成。
- 按公开标准文本单价输入 $0.10/M、输出 $0.40/M，每次预留 1024 micro-USD=$0.001024，10 次最多预留 $0.01024。拟审批上限 $0.02。账本额度只约束此入口，不约束该密钥的其他使用，也不替代 Google 账户级结算限制。若无法接受此计费上界，保持禁用。
- `/api/assistant/dev-gemini/kill` 经同一 session/CSRF 立即持久化 kill，正在请求的监视任务取消 transport；Ctrl-C 停止专用进程。不可撤回已经到达 Google 的请求，预留不退回。

## 官方资料与未验证内容
公开核验：[标准价格](https://aistudio.google.com/docs/pricing#gemini-2.5-flash-lite)、[模型](https://aistudio.google.com/docs/models/gemini-2.5-flash-lite)、[兼容 API](https://aistudio.google.com/docs/openai)。本地开发 transport 使用原生 countTokens/generateContent，以对同一输入执行 token 计数和关闭 thinking；旧 OpenAI-compatible transport 不变。

公共 Free tier 表不证明本项目额度或授权。本轮未执行model-list或账户查询；执行1次真实计数并返回404，未执行生成；模型实际访问、项目 tier、剩余额度、当前密钥有效性均 **Unverified**。真实调用前重新核验价格与审批有效期；模型更换需要重新审查，不能静默降级。

## 待单独批准的测试矩阵
至多10次：切线/割线、h→0、提示、真实错误解释、过程总结、CS Twin指定步骤、Physics负电荷、ML所选神经元；至少中文英文各一。只发送合成教学参数与问题，不含代码、个人信息、历史存储或凭据。逐项记录 HTTP、模型、usage、上下文相关性；若权限/配额/格式失败，明确失败且不扩大额度重试。当前真实计数 **1**、生成 **0**。

## 离线测试
`tests/test_m471_gemini_dev.py`：20项合成检查（包含成功、401/403/404/429/500、超时、取消、非JSON结构、注入HTML、functionCall、输出截断、模型替换、token超限、usage超限kill、持久化计数、幂等、并发、审批文件权限、未知审批）。全量边界测试和最终计数见 TEST_RESULTS；此处不把合成返回称作真实 Gemini。

## 本轮已批准执行的实际结果
用户随后明确批准上述≤$0.02本地测试。专用127.0.0.1:18086启动，backend私密加载现有LLM_API_KEY。2026-11-04实际首个Google countTokens返回HTTP404，网关502/MODEL_UNAVAILABLE；没有发送generateContent。预定live矩阵其余项均Not Executed，不是生成失败后的成功降级。

本轮1次计数、0次生成、0次生成成功；账本calls=1、reserved=1024microUSD、active=false、killed=true。预留不是实际Google账单。kill经相同session/CSRF返回HTTP200，专用进程已停止，不自动更换模型或重新激活。下一步需核验该项目可访问模型/端点，若更换模型须重新审查价格/限额并单独审批；无需在聊天提供凭据。

后续安全加固将参考计算纳入finally容量释放；参考计算异常、取消、未知usage均不退费用。新dev gateway单元测试覆盖明确批准、旧快照/模型/usage/grade伪造、目的地址、错误码净化、超时和取消。所有成功响应仍是合成transport，没有真实生成成功。
