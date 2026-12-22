# M2.4 — Practice Run 安全边界

日期2026-10-29。**本实现是已批准的本地练习执行面，不是production-grade sandbox或secure official Judge。** 真实测试通过只覆盖所列场景，不证明抵御所有恶意Python/JS/浏览器漏洞。

## 四种不同的authority

| 层次 | 本轮真实行为 | 不能声称 |
|---|---|---|
| Browser practice | 在WASM CPython运行编辑器源码，收集有限输出，父页面可终止 | 可信执行证明、算法身份/复杂度/原地修改证明 |
| Trusted backend semantic comparison | 仅公开sample，strict stdout parser+原comparator生成布尔matchesPublicSample | 官方Accepted、隐藏测试通过、用户掌握程度 |
| Real isolated server execution | **未启用/未验证**；Judge0原gate保留 | 因浏览器运行成功就证明服务器沙箱安全 |
| Official submission verdict | local模式按钮禁用，不创建官方submission | 前端或practice返回值可升级为正式verdict |

Python可以更改自己的流、反射包装、使用JS桥接甚至伪造练习postMessage；后端也允许学生提交一个手工构造的公开答案用于比较。匹配只代表该候选输出满足公开样例，不能作为学生确实使用某算法/运行成功的认证。UI始终显示非官方标签。

## 边界和限制

- iframe只有allow-scripts，没有allow-same-origin、top navigation、popup、form等授权；Worker没有DOM。学生不能读取应用localStorage/cookie/parent DOM。没有向iframe传递秘密、owner cookie、hidden input/expected或后端凭据。
- 父页面专属MessageChannel，先核验本地frame HEAD响应包含完整预期CSP，再创建frame；生产静态host缺响应头时不加载。script/connect白名单是**本机 /practice-runtime/ 静态目录**，不是整个self origin，防止通过同源API路径访问后台。公开静态资产ACAO:*只为opaque module import/wasm，不为API开放credential。
- CSP `default-src 'none'`，script限制资产目录与wasm-unsafe-eval，**不启用JS unsafe-eval**；worker-src blob用于创建唯一练习worker。Worker内隐藏常见fetch/WebSocket/XMLHttpRequest/Worker/SharedWorker/importScripts仅是防御纵深，不被当作独立安全沙箱。
- 上游Pyodide支持JS桥接，所以不能只删Python的import js或信任包装器。实际CSP与opaque origin才提供部分浏览器权限隔离。当前实现与测试仍不排除所有浏览器API/模块加载/资源攻击，不能公网放行。
- 一页一次一个run，source UTF8≤20000 bytes且无NUL，stdin≤2048，stdout/stderr各≤4096；正常Python流写入会检查字节，父页面独立验证返回消息。绕过包装的巨大postMessage可能在验证前消耗浏览器内存；无浏览器硬RSS、CPU或全机/跨标签页限额。
- 父页面独立30s加载/3s执行超时；frame也设3s终止。完成/取消/超时/导航/换题关闭ports/timers、移除frame；frame stop/pagehide调用terminate并撤销blob。真实测试检查iframe消失及Playwright blob:null Worker关闭。下次全新实例，无共享Pythonglobals/虚拟文件系统会话。
- 输出只以React文本显示，不渲染HTML。超过限制、未知状态/格式不会成为成功；Python正常exit仍只允许公开比较。语法/运行/超限/超时不发比较请求。后端比较错误/不可用时显示unavailable，不假定正确。
- Practice只能使用公开example索引0/1，不能上传source/custom/hidden selector；schema额外字段禁止。后台不调用get_adapter/JudgeService/cases_for(hidden=True)。继续使用既有loopback/production/origin/body-size边界。
- 新draft key与server v1完全独立；corrupt practice storage不自动覆盖；重载starter须确认。运行时输入和结果绑定捕获的sample/source，编辑后标旧结果。Reference回放永不被描述为Python trace。

依据：[iframe sandbox](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/iframe#sandbox)、[Worker constructor](https://developer.mozilla.org/en-US/docs/Web/API/Worker/Worker)、[Pyodide Worker](https://pyodide.org/en/stable/usage/webworker.html)、[MPL源码](https://github.com/pyodide/pyodide/tree/0.29.3)。实现使用的classic Blob bootstrap与stable文档的当前module Worker示例不同，兼容性以本项目真实测试为准。

## 真实检查与Mock分界

Chromium真实检查：Python success/wrong/syntax/runtime/output-limit、3s timeout、Stop、重复运行、离开清理、五ID公开样例、opaque storage拒绝、nested worker global不可用。独立从opaque frame调用原生fetch到API和example.invalid，CSP拒绝且路由拦截计数0；不会实际发出外网连接。未做破坏性资源压测。

原始结果的program stdout仍不可信，所有自动测试程序是固定审阅源码。后端ASGI测试真实parser/comparator，禁止executor被访问，测试extra source/hidden ID/index、oversized/malformed/invalid unicode和production/non-loopback拒绝。默认E2E只Mock比较HTTP，Python本身真实；专项real-comparison使用实际本地FastAPI。missing-CSP和comparison-outage是刻意Mock的失败路径，不能报成真实provider故障。

## 未改变的门槛

`Judge0Adapter.result_extraction_verified=False`、readiness `result_unverified`、capabilities admission=false、现有production/local-only限制均保持。没有新增Judge0 provider、私有endpoint、语言ID或安全attestation，也没有放宽IAM/SG/主机防火墙、运行特权容器/VM/云资源。正常server API合同与physics validation回归保留。

未登录AWS、未启动付费服务、未调用Gemini。安全启动器不加载.env、不给子进程provider credentials；零费用demo没有live AI请求。未来新runtime/公网执行/正式Submit须另行安全设计、审查、真实隔离验证和明确审批。
