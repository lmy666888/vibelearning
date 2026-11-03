# M4.2B.0 Security Test Plan and Evidence

日期：2026-11-02。所有AI相关验证均离线或Mock，不是Gemini评估。

## 已执行

- 原M4.2A与本轮React/Vitest：本地讲解、共享registry投影一致性、不可变载荷/摘要、默认未勾选、明确拒绝、取消/卸载/换语言/Lab、CS marker排除、无fetch、无assessment写入。
- 后端新68项：disabled registry/adapter、非法provider/URL/model、单次grant、到期/重放/跨用户/替换、strict context/未知字段/嵌套/非有限数、boolean version、资源ID/编码/长度、score/verdict/tools拒绝、错误归一化、零policy、缺价/store故障/kill、用户速率/并发、64并发预算争用、idempotency、取消预留与usage调和、审核metadata边界。
- ASGI集成：真实本地Cookie签发→server preview→grant→执行拒绝；同一grant重放失败；跨会话替换失败；Cookie flags；evil/missing Origin、非loopback peer、伪X-Forwarded-For/userId、body限额和session签发洪泛。
- 旧适配器防逃逸：设置合成AI_ENABLED/GEMINI_ENABLED，使用合成设置，不提供MockTransport；AsyncClient spy从未调用，PROVIDER_DISABLED。原MockTransport测试仍通过。
- 浏览器新增3案例×3引擎=9通过；原M4.1/M4.2A全套保留。网络监听显示预览/同意演示/本地fallback没有POST或非本机请求。

## 实际命令与隔离

frontend使用已有npm scripts或`./node_modules/.bin/playwright`，不使用可能下载的npx、不装依赖。原仓库src/共享目录只读扫描，真实.env不读取。后端在`/tmp/m42b0-safe`安全源副本运行，排除.env与凭据，原已有venv，`env -i PATH=... python -B -m pytest -p no:cacheprovider -q -k 'not test_backend_env_is_ignored_and_not_tracked' --junitxml=/tmp/m42b0-backend.xml`。合成dotenv测试需要自己的临时文件，因此测试进程不设PYTHON_DOTENV_DISABLED；实际临时ASGI服务设置该开关且未复制.env。

临时ASGI只绑定127.0.0.1:18043，显式允许测试Origin5174，--no-proxy-headers；不启动Judge。原服务未重启/改配置。没有运行原仓库真实.env加载；生产服务升级/重启不是本轮授权。

完整结果见ACCEPTANCE。原Git元数据.env测试因副本没有.git单独核对ignored/untracked，跳过/未执行不算通过。

## 未执行/仍需审批

真实Gemini、账户配额/Free资格、密钥权限、上游安全/数据保留、真实token/取消计费、生产CSRF/SSO/tenant、Redis/SQL分布式竞态、生产负载/DoS、真实攻击面渗透测试均未执行。原private Judge仍不可用，禁止为了测试调整result_unverified或执行门。跨站视频仅原明确opt-in允许，不能用播放器测试证明AI连通性。

供应商输出测试只验证schema和信任边界，不证明教育准确率或所有prompt injection都可被语义识别。内容审查不是授权机制。
