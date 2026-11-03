# M4.2B.0 Acceptance

日期：2026-11-02。准备阶段，**Gemini disabled；没有任何真实模型请求**。

## 用户验收

按原 `scripts/start_local_mvp.py` 启动，不读/改.env；原脚本禁dotenv并使用本地模式。进入Math/Physics/CS，打开学习助手，填写原支持问题，点击“预览外部请求（不发送）”。应看到固定Google服务/候选模型、精确问题和参数、排除项、隐私/费用未知提示。默认不勾选；勾选也只能“批准本地演示”，明确无服务端授权或Gemini调用。拒绝/返回后原本地提问、资源、再评估照常。换问题/语言/Lab不继承同意。CS代码不进预览，关闭回到原草稿。

后端流程只通过本地ASGI契约测试演示，不把匿名loopback身份当生产账号。有效grant执行仍503 PROVIDER_DISABLED；重放/替换/跨会话失败。官方Judge/readiness/result_unverified不改。

## 实际验证

|检查|结果|日志/产物|
|---|---|---|
|Vitest|728 passed /43files；新增9|`/tmp/m42b0-unit.log`|
|TypeScript|exit0|`/tmp/m42b0-types.log`|
|Production build|exit0，旧Monaco大chunk警告保留|`/tmp/m42b0-build.log`|
|新增预览+原助手三浏览器专项|24 passed|`/tmp/m42b0-focused.log`|
|完整Chromium/Firefox/WebKit|332 passed /31skipped /0failed（4.3m）|`/tmp/m42b0-regression.log`|
|Pytest最终安全副本|816 passed /27skipped /1deselected；新增68|`/tmp/m42b0-backend.log`, `/tmp/m42b0-backend.xml`|
|独立科学验证|6实验、704samples、passed|`/tmp/m42b0-science.json`|
|真实官方视频opt-in|1 passed；非AI测试|`/tmp/m42b0-real-video.log`|

31浏览器skip保留原private Judge缺失、非Chromium练习范围与默认在线opt-in；27后端skip保留真实外部运行时条件。副本缺.git的1项env元数据测试单独核验，未将跳过计通过。MOCK不等于Gemini教学准确率。

## 网络和凭据证据

新浏览器预览/同意/fallback测试监听：无POST或非本机请求；UI源无fetch。ASGI请求走进程内transport；旧真实出口AsyncClient spy为0，只有明确MockTransport可过。新Adapter无HTTP/SDK/环境读取路径。实际临时服务bind127.0.0.1:18043、Origin5174、--no-proxy-headers，安全源副本不包含.env，服务PYTHON_DOTENV_DISABLED=1。原仓库真实.env只查Git忽略/未跟踪状态，不读值。

本轮允许的外部网络是公开Google文档和原官方视频opt-in；没有访问模型endpoint、账户、配额或搜索API。不能把测试观察宣称为全主机网络抓包；既有用户服务未被重启或修改，其运行中旧代码不受本次文件修改自动升级。

## 性能

构建前既有dist实测：Assistant18061bytes，index349033，jsx-runtime435750。构建后Assistant约19.09kB/gzip8.61kB，比旧18.06kB/gzip8.17kB约+1.03/.44kB；仅显式打开预览才载入ExternalPreview约5.30kB/gzip2.89kB。主index和jsx-runtime基本相同。没有SDK、新依赖、全局polling或后台AI请求。

项目外对比副本移除新router import/include，测5次模块导入和5次完整ASGI lifespan，见 `/tmp/m42b0-startup.json`、`/tmp/m42b0-lifespan-startup.json`。顺序执行有文件缓存/系统噪声，只记录观测，不宣称性能提升或生产SLA。启动未读真实env、未做Judge probe或Gemini请求。

## 中间问题

- 新测试静态node:crypto导入缺浏览器tsconfig的Node类型，Vitest通过但typecheck/build失败；改用Vitest的内置模块加载方式，不安装类型依赖。
- 两次辅助命令工作目录不匹配：不存在的根目录tsc和双frontend测试写入路径直接失败，未安装或改依赖；修正目录后测试文件真实执行。
- 首个24项浏览器专项在临时后端尚未启动时完成，本地助手正常但日志有预期proxy ECONNREFUSED；最终332项全量是在后端健康后完整重跑。
- 对抗检查确认Literal[1]原会接受True；加显式整数validator及回归，最终Pytest816通过。

已实现/设计/生产待建/待授权边界详见架构、预算、隐私、威胁模型与审批清单。没有开启M4.2B.1或2。


真实视频：原ka-shifts官方播放器连续0.005340→5.972683秒（+5.967343）、frames5→184，paused=false/error=null/ad=false/connected=true，单iframe navigation且卸载通过；第三方console error计数2，未阻断播放。不宣称所有资源或地区可用。

ASGI import+lifespan对比5次中位数：去掉新router的副本0.130443秒、新router0.129637秒；同机顺序与缓存噪声，不推导速度收益。启动没有网络探测或新增后台服务。

## 精确修改清单与保留核验

本轮SHA基线456文件中453不变，仅3个预期修改；新增22文件，0删除；HEAD仍f63a0e647a8d74239a5264b2e47b5f7d8cad2a78。关键package/lockfile、CSP相关配置、旧测试和原引擎保持原SHA。检查不将历史未提交diff计作本轮修改。

修改：

- `backend/app/main.py`
- `backend/app/services/ai/provider.py`
- `frontend/src/assistant/Assistant.tsx`

新增：

- `backend/app/api/routes/assistant.py`
- `backend/app/governance/assistant_audit.py`
- `backend/app/governance/assistant_contract.py`
- `backend/app/governance/consent.py`
- `backend/app/governance/external_budget.py`
- `backend/app/governance/external_provider.py`
- `backend/tests/test_assistant_gateway.py`
- `docs/M42B0_ACCEPTANCE.md`
- `docs/M42B0_AI_GATEWAY_ARCHITECTURE.md`
- `docs/M42B0_APPROVAL_CHECKLIST.md`
- `docs/M42B0_CONSENT_AND_PRIVACY.md`
- `docs/M42B0_GEMINI_COMPLIANCE_REVIEW.md`
- `docs/M42B0_PROVIDER_AND_BUDGET_CONTRACTS.md`
- `docs/M42B0_SECURITY_TEST_PLAN.md`
- `docs/M42B0_THREAT_MODEL.md`
- `docs/development/2026-11-02-m42b0-ai-gateway.md`
- `frontend/e2e/assistant-gateway.spec.ts`
- `frontend/src/assistant/ExternalPreview.tsx`
- `frontend/src/assistant/ExternalPreviewAccess.tsx`
- `frontend/src/assistant/externalConsent.test.tsx`
- `frontend/src/assistant/externalConsent.ts`
- `shared/assistant-policy.json`

25个本轮安全源/文档常见secret模式0命中；不是完整密钥审计。真实.env未读。`git diff --check`通过；metadata确认backend/.env ignored且未跟踪。

封存：最后4项Host对抗补测已纳入816项Pytest通过；临时18043服务停止。未结束用户原服务，未执行Git修改历史/提交/远程操作。停止M4.2B.0，所有未来执行/身份/预算/条款审批保持未批准。
