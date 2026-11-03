# M4.2B.1b-Live 受控试验计划（未批准，不可执行）

日期2026-11-02。该计划不是启动命令，没有实现HTTP transport。本轮到Prep停止。

## 批准单必须填写

|字段|当前值|
|---|---|
|建议模型|gemini-3.5-flash-lite；exact approved model=PENDING|
|固定endpoint（如该模型获批）|https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent|
|备用|gemini-3.1-flash-lite，仅另次审批；首次不自动fallback|
|候选合成题|M01、P02、C01（顺序可审查，尚未批准）；全部36题不是请求许可|
|批准题目/locale/context集合|PENDING，需dataset版本/hash及逐题批准|
|最大请求数|**null / 待所有者明确批准**；每次失败也计次|
|USD总最大额|**null / 待所有者明确批准**；不能用免费额度代替|
|实验有效期/操作者/审批ID|PENDING；仅经确认的成年操作者|
|拟token cap|input8192 / total billable output1024；包括system/context/thinking，界限验证前阻断|
|真实并发|拟1；当前0|
|retry/tools/stream/search/files|0 / 全禁|

此表PENDING任何一项均不得执行。供应商免费资格/定价/限流和地域/年龄待所有者核验；如需开启billing、创建key/更改账户设置，必须单独授权，不隐含在模型试验批准中。

## Preflight（未来独立实现和审查完成之后）

1. 保全dirty工作、确认业务回归与关闭门槛；未来transport代码独立安全review，不以环境变量翻转DisabledAdapter。
2. 填完审批单，确认模型稳定ID/当前价格/实际quota/条款/操作者年龄地域。任何新的上下文或账户模式须重新审。
3. 完成模型Literal与共享policy的同步迁移、provider envelope适配、thinking/token上界证明、固定IP绑定TLS、安全响应截断、未知usage/拒绝/超时映射、预算持久化和grant原子协调的离线测试。只通过Mock不算完成真实transport审查。
4. 审核受限server-only key注入；mock_dev不改为读secret。不使用已有dotenv或旧聊天值。禁HTTP debug、trace、HAR、APM payload；不在浏览器载入secret。
5. 隔离loopback单用户单worker，不开放公网，不使用生产学生数据。仅加载批准题ID/精确合成问题/context，禁任意自由文本。确认legacy AI仍无出网权限、Judge保持blocked、CSP不改。
6. 批准的实验总额/请求数/期限加载审查过的账本；任何重启/崩溃中止，禁止自动重新发放预算。验证kill switch和撤销流程可操作。

## 每次请求

- 显示server-canonical payload与固定provider/model/目的地和数据处理说明；单次同意原ConsentStore发60秒grant，session/CSRF/身份绑定。不能仅靠checkbox。
- 在用户再次执行时校验snapshot/version/hash，预算预留和grant单次消费，固定endpoint一次dispatch。不要发送grant/session标识给Google。
- 捕获HTTP状态类别、真实returned modelVersion、finishReason、usage、延迟；不持久真实request/response body或密钥。结构文本+schema合规后返回inert解释。model version变化/usage缺失/截断停止。
- 人工核对M01割线2.1/导数2；P02中文Fy=−4e−7N、ay=−0.4m/s²且不能推断速度；C01先保存后继再改next，不能称隐藏测试通过。禁止把结果写入评分/掌握度。
- 六维rubric记录actual或blocked，不对未运行题给分。错误/critical事件/未知费用立即结束会话，不重试、不fallback、不继续消耗其他题。

## 结束与rollback

停止新dispatch → 取消inflight但按可能已付费核账 → 保留已用次数和未知usage全额预留 → 写无敏感元数据的验收 → 关闭Live进程 → 清理注入句柄 → 所有者撤销实验专用key或执行预先批准轮换 → 清理临时合成结果（按批准保留期）→ 再验证Gemini关闭/legacy封禁/预算0/Mock正常。

不要通过Git reset回滚用户工作；未来撤回仅明确本阶段新文件/feature gate并review。供应商已收到数据不能保证撤回/即时删除。余额不自动滚入第二次实验。不要在完成Live后顺便部署或公开。
