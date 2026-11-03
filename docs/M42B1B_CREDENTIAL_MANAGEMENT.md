# Server-only 凭据管理方案

2026-11-02；本次没有读取、创建、修改或验证实际密钥，没有读取真实 `.env`。只记录变量名称。

[官方 API key 文档](https://aistudio.google.com/docs/api-key)（2026-11-02核验）区分绑定service account的auth key和standard key；新AI Studio key默认auth key，未限制standard key被拒绝。用户实际key类型/权限/状态未知。不能从历史聊天或dotenv推断安全性。

## 未来流程（待审批，未执行）

1. 账户所有者在控制台确认单独测试项目、服务地域、模型资格、RPM/TPM/RPD、billing状态与数据处理条款；不为测试启用billing。若未批准账户方式则停止。
2. 所有者创建/选取专用 restricted key：Generative Language API限定，最小service-account权限，不授予Owner/Editor。具体权限与auth key可用性须按账户文档再核实；不能以限制API替代预算。固定出口IP限制仅在实际支持且不会暴露其他服务时另审；浏览器referrer限制不适合server secret。
3. 未来新增独立Live launcher（本轮仅提案）：保持mock_dev清理凭据行为不变；读取操作系统secret store或项目外0400/0600文件描述符，检查owner/权限/非symlink，进程内注入明确的 `GEMINI_API_KEY`，禁止同时存在 `GOOGLE_API_KEY` 等自动优先级别名。不用shell命令行/echo/export值，不由浏览器传输，不写持久 `.env`。读取失败/空值/冲突直接关闭。
4. 启动需有效审批artifact（exact model/USD/request count/expiry）且loopback单进程。敏感值只在执行后端认证header内存中。避免复制和生命周期过长；Python无法保证物理内存零化，进程退出不是可靠擦除证明。
5. 禁止VITE_*、localStorage/sessionStorage、frontend source、test fixture、截图、trace、HTTP access/debug log或异常正文出现key。禁用请求body、Authorization/x-goog-api-key捕获；不以脱敏后的完整请求作为日志。
6. 每次实验结束默认撤销实验专用key；若共享key不可直接撤销，先由所有者批准替代/轮换方案，在测试前解决，不影响其他应用。短期使用、记录无密钥的owner/到期/轮换状态。
7. 疑似泄漏：kill switch停止dispatch → 控制台撤销/轮换 → 审查用量与访问 → 清除敏感artifact并按事件响应要求处理。禁止将旧key送入任何测试验证撤销。

gitignore/metadata检查只查询路径是否被忽略/追踪，不读取内容。Git忽略并不能证明历史、shell、trace或既往聊天没有泄漏；本轮不扫描真实凭据、不假定旧key有效，不复用历史聊天中的任何值。未来key注入和轮换需另次明确批准。

## 当前证据范围

DisabledGeminiAdapter 无环境读取/HTTP import；新增离线测试对其构造及execute期间拦截文件、环境和网络访问。Mock dedicated launcher禁dotenv并清理继承变量。回归在排除dotenv的项目外副本、`env -i`与既有解释器执行。离线测试只能证明被执行路径，不能证明宿主其他进程没有访问凭据。
