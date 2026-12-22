# 2026-11-02 — M4.2B.1a Secure End-to-End Mock Gateway

## 目标与审查

让既有助手通过本地FastAPI完成canonical preview→单次同意→显式Mock执行，不启用真实AI。检查旧router、ConsentStore、shared policy、预算、disabled Gemini/legacy硬门、前端预览和测试。assistant实际用随机server-side session（不是production identity），本轮复用它和原同意存储，新增同session CSRF与受审loopback runtime，没有竞争系统。

以项目外478个安全源/文档/关键配置SHA256为基线，不把历史dirty Git diff当作本轮工作。保留旧断言、引擎、真实预算0、Judge/CSP/依赖。

## 实施

原router新增mock-session/preview/grant/explain；固定bind/proxy禁用的专用启动器；复用strict payload与Output；MockProvider固定合成内容；MockAdmission独立开发限额；审计metadata与synthetic标签；同意仍用原锁/nonce/session/digest消费。前端lazy Mock UI、准确server canonical、checkbox默认关、批准/执行分开，失效/超时/取消/纯文本输出，本地讲解保持默认。

## 问题和验证

ASGI轮询断线监听初版挂起，改成单次receive任务并正确清理；原快照“读一次”测试失败，改Lab contextVersion，旧断言保留；Node测试类型问题用已有内置模块加载解决，未装依赖；真实浏览器首次11pass/7fail触发8/min限额，未降低安全标准，改用测试自有后端后18pass。

最终：Vitest748/45files；typecheck/build exit0；全量3浏览器350pass/31skip/0fail；Pytest856pass/27skip/1deselect；science6实验704samples；原真实视频1pass，连续+5.024528s、frames13→164，单iframe导航与卸载，第三方console error2保留说明。Mock不是Gemini评估。

成功浏览器响应均经测试代理转发自真实FastAPI，不伪造成功body；后端不可用fixture只停自己的子进程。新测试禁trace，首轮7个本轮/tmp失败trace已清除以避免保存合成CSRF/session。无审计读取HTTP或持久问答。

本机10次执行均值22.432ms；新lazy chunk8.16kB/gzip3.49，Assistant约+0.78kB，主bundle基本不变。ASGI lifespan中位0.135067→0.165680s；样本/缓存噪声限制，非生产SLA。详细命令/日志/清单见M42B1A_TEST_AND_ACCEPTANCE。

## 停止与剩余项

未读/改真实凭据、调用Gemini或模型列表、安装依赖/SDK、改legacy transport硬门/CSP/iframe/Judge、部署或执行Git commit/push/merge/reset/clean/stash。只结束测试自己拥有的loopback服务，保留用户其他进程。

生产身份/tenant/HTTPS-CSRF、持久共享grant与budget、实际pricing/usage/孤儿任务/计费、供应商条款与授权仍待审。停止M4.2B.1a，不开始1b。
