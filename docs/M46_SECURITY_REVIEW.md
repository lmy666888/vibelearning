# M4.6 Security Review

2026-11-03。范围为本地新增 Digital Twin、上下文 Mock、严格语言资源和两个科学小模块。不是生产安全认证或完整供应链审计。

## 保持的边界

- 没有读取真实 .env/credentials；backend 测试及 Mock 服务在无 dotenv 的 `/tmp/m46-safe` 副本，清空继承环境。只检查原仓库 Git ignore/追踪元数据。
- Three.js 安装依据本次明确批准的 8 包清单，`--ignore-scripts`；lockfile 核验没有任何其他现有包变更。实际依赖许可文本在 `frontend/public/licenses/computer-twin.txt`，含 MIT/Apache-2.0。
- 几何、材质、硬件与流 ID 为本地静态代码；无模型 URL、外部 asset loader、任意表达式求值或学生代码执行。输入仅有限小整数。
- 原 Gemini 传输/预算、正式 Judge readiness/result_unverified、Pyodide iframe/Worker 权限、隐藏测试与原评分所有者不变。AI 请求只进入显式 loopback Mock。
- 新 HTTP 路由复用 Origin/Host/peer/proxy/session/CSRF、单次 grant、admission；未知 context 字段、ID、跨 Lab 参数、过大 body、伪造输出和权限字段拒绝。输出 React text，不执行 HTML/URL/工具。
- 取消/改变 snapshot、选择或语言会撤回待确认预览，旧答案明确关联旧 snapshot。没有借 Mock 接通真实 Gemini。
- 原 metadata/人工教学审核分开，0 人工批准；语言默认严格，跨语言须主动选择；视频 canonical/iframe/rel/referrer 不放宽。LLM 不生成候选链接。
- 没有新增外部统计/账号/云或公网暴露；此前未提交 beta consent 仍是 no-op。本次没有 push/deploy/付费 API。

## 现实限制

浏览器本地状态能被用户修改，不是可信考试/身份；backend context 只验证有界格式和归属，不证明提交事实来自不可篡改的算法或真实硬件。同步 Mock 不是生产计费 authority；真实多用户/分布式限流、IdP、云持久化仍未连接。模板式复盘不是理解/掌握证明。

WebGL 失败有可用文本/时间线 fallback；dispose 单测和多次进入退出的资源样本不能证明所有驱动/设备无泄漏。新教学内容和模型简化需要人工教育审核。公网部署前应独立检查 CSP、真实手机/辅助技术、预算/滥用、地区视频可达性和版本化学习存储。

实际执行的安全测试、secret 模式扫描与保留项核验在 TEST_RESULTS / ACCEPTANCE 记录，不把未执行项目标为成功。
