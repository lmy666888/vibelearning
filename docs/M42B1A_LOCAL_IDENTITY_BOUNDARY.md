# M4.2B.1a Local Identity Boundary

日期：2026-11-02。非生产身份。

专用`app.mock_dev`通过受审代码安装MockRuntime，uvicorn固定host127.0.0.1、workers1、proxy_headers=false、access_log=false；不提供public host选项。默认普通`app.main`没有此能力，环境变量/模型/key不能创建runtime。AI_ENV=production拒绝。启动在app import前禁dotenv，并按名称清除继承的AI/LLM/Gemini/Judge配置，AI_ENABLED=false；不读取这些secret值。

推荐启动器从非敏感PATH/TMP/LANG等白名单建立子进程env，明确frontend Origin，不继承凭据或Judge设置：

```bash
cd /Users/mingyi/Projects/vibelearning-ai
python3 scripts/start_mock_gateway.py --port 18044 --frontend-port 5175
```

另一个终端启动已有Vite（不安装）：

```bash
cd /Users/mingyi/Projects/vibelearning-ai/frontend
LOCAL_MVP_BACKEND_URL=http://127.0.0.1:18044 npm run dev -- --port 5175
```

端口占用让启动失败，不终止其他服务。测试使用排除.env的安全副本与已有venv，未在原真实env上运行app import。

每个新请求检查：可信runtime、实际ASGI server为127.0.0.1、loopback peer、允许且无userinfo/path的Host、明确allowlisted HTTP loopback Origin，拒绝Forwarded/X-Forwarded-*。Cookie是服务端随机session标识、HttpOnly/SameSite Strict/path=/api/assistant；session15分钟，最多128，签发8/min/peer保持旧限额。已有有效Mock session可复用，不轮询续期。

CSRF随机nonce绑定同session，必须和Cookie一起验证。客户端userId、storage、Origin单项、转发头不构成身份；不自动信任代理。固定启动器是服务bind证明的可信根；任意受信Python代码当然能改app.state，这不属于本轮的敌对代码沙箱。

局限：HTTP loopback Cookie非production Secure配置，不隔离同机恶意进程/同源XSS；不处理账号、tenant、SSO、多worker、可信反向代理或远程用户。不得公开端口、通过公网代理转发或把本机制描述为生产认证。真实公开AI访问仍blocked。
