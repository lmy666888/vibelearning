# Future Gemini Activation Gates — Not Approved

日期：2026-11-02。M4.2B.1a结束，不开始M4.2B.1b。

- 真实Gemini HTTP/SDK/模型列表/可用性probe/key访问都仍未授权；现有DisabledGeminiAdapter execute恒PROVIDER_DISABLED，legacy transport硬门逐字节保留。没有fallback或自动重试。
- 需单独批准目标用户年龄/地区与供应商条款处理、隐私/保留/删除、真实用户认证/tenant、HTTPS/Secure/CSRF与可信代理。此前条款审查不是生产批准。
- 需共享持久化grant/幂等/原子预算/审计、真实价格有效期、用量调和、取消/超时/孤儿任务和幂等计费。当前Mock限额不是生产budget，不能上调real零预算代替审查。
- 真实transport须独立代码审查：固定endpoint/重定向/SSRF、流式大小、token、timeout/cancel、禁tools与search、独立最多请求数和费用批准。不得用env/key/Mock consent“顺手”激活。
- 前端Mock checkbox只授权本地合成请求，不能转换成Gemini授权；未来需重新展示provider/model/destination/data/费用并取得新同意。
- 搜索、Grounding、YouTube/Bilibili发现、文件/代码/函数工具、新依赖、CSP或部署均需各自审批。本轮不公开服务、不动官方Judge或sandbox。
