# AI教学循环与能力边界

三种路径严格区分：本地确定性解释（不发HTTP）；local-development-mock（session/CSRF/preview/digest/one-time-grant，进程内固定回应）；gemini-dev（独立本地授权启动器，Google外部调用）。没有生产激活。

`teaching/loop.ts` 从原课程placement和同活动记录生成version1最小元数据：course/lesson/objective ID、hint stage、预测／练习已记录结果、限定证据ID、同语言注册阅读ID、misconception=not-diagnosed。后端校验所有权和长度，原无teaching请求仍按原字节字段形状序列化。元数据是客户端形成性观察，不是可信成绩。

循序提示为明确标记的本地确定性教学：概念追问→检查方程／当前快照→固定参考例→用户主动要求完整参考解。不会把单次错误诊断为特定误解，例题明确区别于任意当前问题。它不是通用生成式Socratic模型。过期快照回答标记stale，新的预览／授权与问题、上下文、提示层绑定。

后端 `pro_reference.py` 独立重算新Math及可重建ML模型；客户端result/aux不当作真值。token/RAG原文省略，因此不能重算其文本结果；这是明确限制。

本轮真实请求经过授权但失败；不得声称四Lab真实AI已通过。真实评估、人工语言及提示质量审核仍阻断“已验证AI教学质量”。预算和实际结果见readiness/evaluation。
