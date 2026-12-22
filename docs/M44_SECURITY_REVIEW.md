# M4.4 Security Review

2026-11-02。范围是现有Web的本地代码/测试/文档。无真实凭据读取、模型API、动态搜索、新外部集成、依赖安装、主机网络/安全更改、云/部署或Git写入。

## 继承边界与实测

- 安全副本的真实loopback FastAPI `/api/assistant/capabilities`：externalEnabled=false，productionIdentityReady=false，外部requests、日/月预算、user/global concurrency均0；tools_allowed=false。
- `/api/v2/cs/capabilities`：executionEnabled=false、status=disabled、readiness.ready=false。原result_unverified、Judge0 adapter/hidden cases、browser practice权限和分隔不变。
- OpenAICompatibleProvider仍只有精确in-process httpx.MockTransport可用，DisabledGeminiAdapter仍拒绝execute；没有客户端或服务端新外部出口。
- Mock Gateway沿原loopback Host/Origin/peer、CSRF/session、single-use consent、replay/取消/并发/预算机制；编辑器源码仍不在AI snapshot。
- VideoArea、practice CSP/headers/Worker、URL canonical和外链安全属性保持原字节；仅增加资源metadata内部校验，不扩权。

## 本轮新增的对抗验证

|威胁|处理与实际测试|
|---|---|
|跨Lab概念/误解/资源替换|provider输入scope检查，Lab metadata deny未知ID；contentGovernance、labMetadata、session tests；原snapshot tests保留|
|资源恶意URL/metadata injection|原canonical URL测试+新source host/认证/markup检查；metadata不能自报human approval|
|伪造课程完成/AI改变成绩|旧authority validator保持，session snapshot必须与原引擎当前projection一致；verified-mastery/AI-approved/extra authority均拒绝|
|过期会话/已删除源/失效评估|bounded timestamp、原source重建、当前assessment参考校验，任一失效不恢复completion|
|反序列化extra/missing/version|closed envelopes、大小上限、plain data/accessor限制；可省略的resourceIds归一[]，必填字段拒绝缺失|
|元数据重新拉入React/执行面|import traps、只读JSON metadata、静态allowlisted lazy bindings；无外部module loader|
|资源打开=掌握/官方Accepted|明确review disclosure、原观看未知提示、原学习authority；未新增watch或verdict writer|

独立安全专项本轮179 passed，包含原Mock/Gemini-disabled和Judge readiness测试；它是后端全量903的子集。新增前端对抗测试属于全量Vitest，E2E验证无助教POST/草稿传输及错误回退。详细计数见测试报告。

## 信任与残余风险

本地source、元数据和JSON验证不是密码学作者认证；host若自己将不可信payload当当前verification输入，仍会破坏边界。当前Web adapter独立调用原engine/source校验，未来真正成绩必须有服务端身份/ownership/判分。本地storage可被使用者修改，不能宣称生产考试或tenant隔离已完成。

人工教学批准仍0，元数据historical而非实时复核；外部视频可变化或失效，后续内容审核/播放器政策需另核验。浏览器练习无生产级隔离/硬RAM上限，未因本轮产品整合解除Judge。原mock身份/预算账本不是SaaS多进程实现。跨语言schema一致性、账号同步、真机、live Gemini/真实沙箱均未验证。

本轮仅对新增/变更的安全文本做常见secret模式脱敏扫描，不输出匹配值、不读.env。不宣称扫描全Git历史或抓取全主机网络。原14截图保留并核对hash。所有改动保持未提交，等待审查。
