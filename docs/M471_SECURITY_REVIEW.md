# M4.7.1 安全审查

日期2026-11-04。无新增依赖；既有M48安装/版本保持不变。未读/打印/复制真实凭据值，唯一真实传输由用户批准的专用服务端入口私密加载LLM_API_KEY。

## 保留
旧OpenAI-compatible provider的MockTransport阻断、DisabledGeminiAdapter、生产AI关闭、外部search/analytics关闭、Judge result_unverified与禁用保留。未创建云、VM、特权容器、主机网络规则、IdP或部署。既有多用户PG/RLS/预算测试继续回归，不把本轮匿名记录自动写云端。

## 新入口
生产app没有DevRuntime时503；独立launcher要求本机manifest+opt-in、私有ledger、明确短期预算、固定HTTPS模型目的、单worker/loopback/no proxy。共享session+Origin+CSRF+单次digest-bound grant，无环境变量可单独启用。输入context有限、question≤2000、请求≤12KB；没有模型tools、代码执行或任意URL请求。

countTokens→有限生成；最大8192输入/512输出/20s/并发1/10次、预留1024micro USD每次。SQLite事务防并发、重复、重启恢复额度；失败取消不退款；超用/kill持久阻断。kill取消在途请求，但不能撤回已发往Google的请求。仅对此入口的费用限额，不是Google账户总账控制。

返回schema/模型/usage/finishReason/字符串长度校验；拒绝functionCall、HTML、URL、截断。React文本渲染，模型不授予grade/mastery。前端只显示明确allowlist错误码，避免将provider原始异常或任意detail泄露。token、CSRF、grant不写报告/日志；运营日志只记录随机requestID、分组、status、duration。

## 新模型/练习
固定三曲面与2→2→1网络，参数/迭代/数组/网络尺寸/NaN/Infinity边界，后端独立重算。CS与ML inspection IDs不能互用。练习候选只metadata/link，固定已核验URL白名单，外部provider无transport；来源文本不能成为指令或评分。无eval或模型代码执行。

## 实际测试与残余风险
新后端专项覆盖持久预算/幂等/并发/权限文件、错误分类、超时/取消/HTTP kill、CSRF/Origin/proxy、假结构、注入HTML/functionCall、token/usage超限和模型更换。原攻击/跨用户/科学测试全部见TEST_RESULTS。

本地单用户ledger不能当成生产多用户服务；本机能改文件的同一用户不在此边界内。匿名浏览器事件可被用户篡改，不是考试证据。Google公开报价可能变化、model-list不证明项目额度；本次首个计数404，真实生成未验证。公网身份、运维、人工内容审核与设备/读屏器仍是发布阻断。

最终review进一步限制：只有真实Twin五活动或ML网络能返回inspectionTargets，旧链表课不能继承硬件target；参考计算也在try/finally内，异常释放容量且保留费用。新增恶意结果/跨域target与参考异常用例已覆盖。0真实生成成功，不能声称语义注入或模型科学准确率已真实验证。
