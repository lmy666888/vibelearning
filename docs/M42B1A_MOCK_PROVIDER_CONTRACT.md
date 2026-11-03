# M4.2B.1a Mock Provider Contract

日期：2026-11-02。

Provider `local-development-mock`，model `synthetic-v1`，destination `in-process://mock`；不同于Gemini，既不是免费Gemini调用，也不是AI教育能力评估。默认registry不注册它，只有显式开发runtime使用。固定中英文合成文字，概念ID只从允许请求取值，resourceIds为空；无搜索、资源发现、评分、工具或代码执行。

输出经过原`validate_output`：解释长度/UTF-8、概念/资源归属、额外字段拒绝。网关自己生成32hex requestId并标记kind=mock/syntheticUsage=true。usage三项0是合成占位，绝不冒充真实tokenizer或Gemini账单。HTML/Markdown当纯文本，不创建DOM标签或链接。

测试构造器可注入delay/scenario，HTTP请求不能选择场景或超时值。包括异常、超时、取消、malformed、超长、HTML、伪tools/resource/concept。一次执行最多1秒、0自动重试；前端最多5秒等待并可Abort。测试证明无HTTP客户端、socket连接、open或getenv调用。

MockAdmission独立于ExternalPolicy：每session最多20次准入，逐session并发1、全局并发2，seen最多512；内存store不可用时拒绝，不回退无限制。准入失败/超时不自动恢复同意或重试；计数是开发保护，不是计费。real external budgets仍日/月0、requests/concurrency0、toolsfalse。

这些内存限额、grant、幂等和审计仅单进程；达到进程seen上限后拒绝，测试必须拥有自己的服务实例，不能放宽老会话限额或重启用户服务来绕过。生产需共享持久原子事务、孤儿任务/usage调和、实际价格核验与幂等计费；本轮没有这些实现。
