# M2.4 — Zero-Cost Local MVP：执行选项与决定

日期2026-10-29。正常仓库开发/本地测试获授权后，先形成具体Pyodide包、许可证、网络和风险提案，再通过本聊天单独取得用户明确批准：**“批准按提案安装与测试浏览器练习模式”**。批准不包含官方Judge、云资源、paid AI或系统安装。

## A — Pyodide：已选择并实现 browser_practice_v1

固定npm `pyodide@0.29.3`（MPL-2.0），实际解析依赖`ws@8.22.0`（MIT）、`@types/emscripten@1.41.6`（MIT）；保留lockfile版本/integrity。`npm install --save-exact pyodide@0.29.3 --ignore-scripts`实际新增3个包，没有system-level install。真实浏览器报告CPython **3.13.2**，不把npm latest 314.x当本版本。

仅安装阶段访问公开npm registry及上游许可证源；之后从node_modules复制同版本7个core文件到本地`public/practice-runtime/v0.29.3/`，总12,288,498 bytes，约11.72MiB（不含单独license/runner）。不复制完整科学包集合，不使用CDN fallback、不调用loadPackage/micropip；Runtime在Practice Run才加载。生成目录忽略Git，可由`npm run practice:assets`重建；首页不会下载WASM。npm dependency audit当前0 vulnerabilities；不是浏览器隔离或全部WASM组件的漏洞认证。

保留上游MPL和CPython LICENSE及notice/source链接；打包组件有各自适用许可证，不宣称所有组件仅MPL。npm包本身不包含完整license inventory，公开分发前仍需核对完整发行notice/SBOM。来源：[固定npm元数据](https://registry.npmjs.org/pyodide/0.29.3)、[固定源码](https://github.com/pyodide/pyodide/tree/0.29.3)、[官方本地部署](https://pyodide.org/en/stable/usage/downloading-and-deploying.html)。stable当前版本与本包不同，只作为部署原理资料。

**实际设计**：opaque sandbox iframe（只allow-scripts，无allow-same-origin）创建单Blob Worker，通过本地ES module动态加载0.29.3。最初module Worker创建路径在当前Chromium失败；最终classic Blob Worker动态import路径通过真实测试，未回退同源、未加JS unsafe-eval。父页面只传source/public stdin，通过专属MessageChannel收有限输出；CSP限制script/connect仅专用本地资产路径，worker-src允许blob；另禁用worker内常见fetch/Worker等global作为防御纵深。详情见安全文档，不能称为生产沙箱。

source≤20KB、stdin≤2KB、stdout/stderr各≤4KB；每页一次一个，加载30s、执行3s。Stop/离题/切题/超时/完成均清理frame/worker/port/timer；下次全新实例。浏览器没有此实现提供的硬RAM/CPU配额，不进行OOM/fork等资源破坏测试，无法承诺恶意程序绝不崩溃。用户代码可伪造练习输出；任何匹配都不是官方Accepted。

## B — Existing Docker Desktop：只读评估，不执行

本轮只读命令证实Engine29.7.2、aarch64 Linux guest、18CPU、8,317,267,968 bytes配置内存（约7.75GiB）、0运行容器。宿主arm64、48GiB、18逻辑CPU。Judge0 1.13.1公开镜像amd64，与ARM64 guest有原生架构差异；仿真、guest cgroup、privileged和真实隔离仍未验。本次未pull/start/stop容器、创建VM、更改Docker设置、暴露socket或修改主机网络。复用已有Docker不等于已有安全Judge，故不选择此执行路径。

## C — Trusted sample/mock lifecycle：保留为测试，不冒充Python

既有backend Mock adapter测试保留，覆盖官方API Run/Submit/轮询/取消/错误和可信comparator。新增ASGI练习比较仅从**公开examples**选case，调用既有parser/comparator，返回matchesPublicSample/official=false，不创建submission/verdict，不调用executor。

默认自动E2E的comparison HTTP可以Mock并标注；Pyodide执行本身是真实浏览器运行。专项设置`M24_REAL_COMPARISON=1`时使用真实本地FastAPI比较；故文档分别列出真实执行、真实比较和Mock失败路径。未另外增加一个面向学生的虚假Python模拟器，避免与真实Practice混淆。

## 选择结果

本轮采用A＋公开样例可信比较，保留C测试和未来server adapter；B不启动。无需云、域名、支付、订阅、UTM/VM或Gemini。正式Submit仍禁用。下一阶段如改动运行时、CSP边界、部署目标或执行authority，需要重新审查，不把本次local practice批准推广成production Judge批准。
