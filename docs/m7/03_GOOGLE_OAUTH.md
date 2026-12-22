# Google 登录：逐步清单

写于 2026-12-22，依据 Google 官方帮助页面；控制台的文字以后可能变化。客户端密钥由你自己保管和填写，不要发给我。

我们只请求 `openid`、`email`、`profile`，不读取 Gmail、云端硬盘等任何数据。

1. **建项目**：打开 https://console.cloud.google.com ，新建一个项目，例如 `vibelearning`。不需要绑定付款方式。
2. **品牌信息**：Google Auth Platform → Branding。填应用名称、你的支持邮箱和开发者联系邮箱。先不上传 logo，上传后可能需要审核。
3. **受众**：Audience → 选 **External**，发布状态保持 **Testing**，在 Test users 里加入自己和要邀请的人（最多 100 人）。
   - 注意：我们只用基本权限，Google 说明这种情况下**不在名单里的人也能通过 Google 这一步**。真正拦住未受邀者的是本站的邀请名单，它在演练里验证过。
4. **创建客户端**：Clients → Create client → 类型选 **Web application**。先不填回调地址，点创建。
   - **密钥只在创建时显示这一次**，马上存进密码管理器。
   - 把 Client ID 和 Client secret 填进 Render 的 `M52_GOOGLE_CLIENT_ID`、`M52_GOOGLE_CLIENT_SECRET`。
5. **回调地址**（Render 建好网站、有了地址之后）：
   - Branding → Authorized domains 加入网站的主机名，例如 `vibelearning-xxxx.onrender.com`。`onrender.com` 是公共后缀，所以要填带前缀的完整主机名。
   - Clients → 刚才的客户端 → Authorized redirect URIs 加入：
     ```
     https://网站主机名/api/auth/google/callback
     ```
     必须完全一致：`https`、没有端口、末尾没有斜杠。Authorized JavaScript origins 不用填。
6. **检查**：打开网站 → 我的学习 → 使用 Google 登录。
   - `redirect_uri_mismatch`：第 5 步的地址不一致。改完可能要等几分钟才生效。
   - 回到本站并提示被拒绝：Google 已通过，但这个邮箱还没有受邀。
   - 登录按钮不可用：网站没有就绪，见[运维手册](02_RUNBOOK.md)的“告警与日志”。

来源：[受众与测试用户](https://support.google.com/cloud/answer/15549945)、[客户端与回调地址](https://support.google.com/cloud/answer/15549257)、[品牌信息与授权域名](https://support.google.com/cloud/answer/15549049)
