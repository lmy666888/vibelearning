# M4.2B.1a Test and Acceptance

日期：2026-11-02。已完成本地Browser→FastAPI→确定性Mock集成，不是Gemini验证。停止于M4.2B.1a。

## 实际结果

|检查|命令/范围|实际结果|外部日志|
|---|---|---|---|
|Vitest|frontend `npm test -- --reporter=dot`|748 passed，45 files，0failed|`/tmp/m42b1a-unit.log`|
|TypeScript|frontend `npm run typecheck`|exit0|`/tmp/m42b1a-types.log`|
|Build|frontend `npm run build`|exit0；旧Monaco大chunk警告保留|`/tmp/m42b1a-build.log`|
|新增Mock六旅程×三浏览器|同下环境，`./node_modules/.bin/playwright test e2e/mock-gateway.spec.ts`|18 passed|`/tmp/m42b1a-focused-final.log`|
|完整Playwright|下面完整命令|350 passed，31 skipped，0failed（4.8m）|`/tmp/m42b1a-regression.log`|
|Pytest|安全副本已有venv，禁pyc/cache|856 passed，27 skipped，1 deselected，0failed|`/tmp/m42b1a-backend.log`, `/tmp/m42b1a-backend.xml`|
|Science|`python -B scripts/validate_science.py --output=/tmp/m42b1a-science.json`|6实验、704samples、passed|`/tmp/m42b1a-science.json`|
|原官方视频opt-in|headed Chromium，M40_REAL_VIDEO=1|1 passed（9.6s）|`/tmp/m42b1a-real-video.log`|

完整浏览器命令，从frontend执行，使用已有可执行文件：

```bash
M42B1A_BACKEND=1 \
M42B1A_SAFE_BACKEND=/tmp/m42b1a-safe/backend \
M42B1A_PYTHON=/Users/mingyi/Projects/vibelearning-ai/backend/.venv/bin/python \
LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18044 \
./node_modules/.bin/playwright test --output=/tmp/m42b1a-regression
```

安全副本仅复制源代码、测试与非敏感夹具，排除.env/pyc/cache；用原已有venv，无安装。后端：`env -i PATH=... <existing-python> -B -m pytest -p no:cacheprovider -q -k 'not test_backend_env_is_ignored_and_not_tracked' --junitxml=/tmp/m42b1a-backend.xml`。dotenv合成测试只读自己生成的临时夹具；实际服务禁dotenv并不含真实文件。

31浏览器skip来自原private Judge缺失、非Chromium练习范围和默认在线opt-in；27后端skip保留外部沙箱等前提，未计通过。副本没有.git，1项.env Git元数据测试在原仓库单独核验ignored/untracked，不读取内容。

## 六条真实端到端证据

A：手机Math参数h=.01；原本地解释先通过；服务端canonical精确字段、默认不勾选、批准和执行分开、MOCK标记、参数保留。
B：Physics仅charge/mass/fieldX/Y；批准后取消，不发送mock-explain，旧本地电荷讲解仍正常。
C：CS编辑器合成sentinel不进任何mock请求body或结果；关闭后草稿保留。审计无原问题/代码由后端同路径测试独立核验，没有为浏览器增加审计读取API。
D：真实执行后的grant/key重放409；后端调用计数测试证明无第二次provider执行。
E：改变参数、问题、Lab使旧approval卸载，不展示旧结果。
F：只停止fixture拥有的后端；新预览报非破坏性错误，原本地讲解仍可用。

新E2E每个case拥有独立loopback服务，避免共享既有8/min会话签发限额；没有放宽该限额。浏览器使用同源测试传输代理转发到这些真实FastAPI实例，成功响应没有被伪造。停止后代理生成503是故障传输模拟，非Mock Provider成功响应。新测试trace关闭，避免保存CSRF/grant/session/raw body。

## 安全结果

原同意存储逐字节复用：session/digest/provider/model/expiry/nonce原子消费；16线程同grant仅1成功。真实HTTP并发同grant至多1调用。独立Mock限额global2/session1、20/session、512幂等keys，store不可用拒绝。取消前provider0次；已开始尽力中止/抑制UI，但不承诺回滚。timeout/异常/格式/伪tool/资源全部无重试。

Gemini Adapter仍固定PROVIDER_DISABLED，旧`backend/app/services/ai/provider.py`网络硬门不改；显式新Mock请求Gemini也503。ExternalPolicy全部真实额度/并发/预算仍0。Mock Provider不调用HTTP/socket/open/getenv；没有SDK/secret/模型列表或可用性探测。输出不写评分、mastery或Judge。

## 网络与凭据观察限制

新浏览器请求仅本机，CS sentinel不在发送body、输出或后端metadata。runtime不开access log，不记录原问题/回复、Cookie、CSRF、grant或草稿。原资源目录/iframe权限/CSP无变化。独立官方视频是允许的外站回归：播放0.296045→5.320573（+5.024528秒）、frames13→164，单iframe导航、正常卸载；第三方console error=2，不宣称所有地区/资源可用，不是真AI评估。

未读取/修改真实.env、API key或账户。服务使用sanitized env与固定loopback启动器；没有公网绑定/代理信任。没有全主机抓包，不对用户原有其他进程独立网络作保证；未停止用户服务。

## 性能

构建前dist：Assistant19098bytes，ExternalPreview5300，index349033，jsx-runtime435750。本轮Assistant约19.88kB/gzip8.79kB（原19.10kB/gzip8.61），新增MockGateway约8.16kB/gzip3.49，仅明确打开Mock UI时加载；主index/runtime基本不变。无SDK、新worker、轮询、后台请求或依赖。

10次真实本机mock-explain HTTP往返：平均22.432ms、中位22.525ms、最大23.489ms；含默认20ms合成延迟。不是外部AI延迟或生产SLA，数据`/tmp/m42b1a-latency.json`。

SHA匹配的B.0安全源副本与本轮副本，各5次import+ASGI lifespan中位数0.135067/0.165680秒（约+30.6ms）；有缓存/顺序/系统噪声，不推导生产性能结论。`/tmp/m42b1a-startup.json`记录原数据与baseline_mismatches=[]。

## 中间失败与修复

- 初版轮询Request.is_disconnected导致ASGI任务清理挂起；只终止测试拥有的pytest，改成单次receive断线监听，99项专项重跑通过。
- 读取参数做版本检测导致旧“读一次”断言失败（747pass/1fail）。改成Lab提供小型版本信号，原断言不改；最终748pass。
- E2E Node内置模块类型不在浏览器tsconfig中，typecheck/build失败；改为仅测试时加载固定Node内置模块，无类型依赖安装。
- 首轮浏览器11pass/7fail，触发真实8/min签发限额；不改限额，使用各自拥有的后端后18pass，完整350pass。
- 最后审计避免pipeline异常和router重复记两次请求；后端全套再次856pass。未弱化旧断言。

## 限制与审批

单worker本机内存session/grant/限流/审计，不是production auth或共享账本。前端取消不是执行回滚保证；不缓存回答。未真实评估AI教学质量。所有Gemini/搜索/账户/生产身份/共享预算/真实计费/部署审批仍未解决，详见未来激活门文档。不启动M4.2B.1b。

## 精确文件清单与保留核验

修改：

- `backend/app/api/routes/assistant.py`
- `backend/app/governance/assistant_audit.py`
- `backend/app/governance/assistant_contract.py`
- `backend/app/governance/external_budget.py`
- `backend/app/governance/external_provider.py`
- `frontend/src/assistant/Assistant.tsx`
- `frontend/src/cs/components/CSWorkspace.tsx`
- `frontend/src/experiments/components/Platform.tsx`
- `frontend/src/math/components/MathLab.tsx`

新增：

- `backend/app/governance/mock_gateway.py`
- `backend/app/mock_dev.py`
- `backend/tests/test_mock_gateway.py`
- `docs/M42B1A_API_AND_CONSENT_CONTRACT.md`
- `docs/M42B1A_FUTURE_GEMINI_ACTIVATION_GATES.md`
- `docs/M42B1A_GATEWAY_ARCHITECTURE.md`
- `docs/M42B1A_LOCAL_IDENTITY_BOUNDARY.md`
- `docs/M42B1A_MOCK_PROVIDER_CONTRACT.md`
- `docs/M42B1A_SECURITY_AND_THREAT_REVIEW.md`
- `docs/M42B1A_TEST_AND_ACCEPTANCE.md`
- `docs/development/2026-11-02-m42b1a-mock-gateway.md`
- `frontend/e2e/mock-gateway.spec.ts`
- `frontend/src/assistant/MockGateway.test.tsx`
- `frontend/src/assistant/MockGateway.tsx`
- `frontend/src/assistant/MockGatewayAccess.tsx`
- `frontend/src/assistant/mockGatewayClient.test.ts`
- `frontend/src/assistant/mockGatewayClient.ts`
- `scripts/start_mock_gateway.py`

基线478文件中469不变，9预期修改、18新增、0删除。原ConsentStore、legacy网络硬门、shared policy JSON、旧测试和package/lockfile均逐字节保留。常见secret模式无命中，不等于全仓库完整密钥审计。

封存：最终typecheck再次exit0，diff --check通过；HEAD仍f63a0e647a8d74239a5264b2e47b5f7d8cad2a78。backend/.env元数据为ignored且未跟踪，未读内容。新增40后端测试、20前端单测、18浏览器案例全部计入上述结果；测试自有18044服务已停止，用户服务保留。没有提交/推送/部署或M4.2B.1b工作。
