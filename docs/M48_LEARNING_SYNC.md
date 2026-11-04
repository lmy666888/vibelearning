# M4.8 — Learning events and synchronization

2026-11-04。保留 shared/learning-sync-contract.json 原五个 scope 与事件类型；新 Digital Twin/扩展模块没有伪造可同步 assessment。新增科目仍需正式注册合约后才可上传。

## 服务端已实现

/api/v1/learning 下 sessions、events、sessions/{id}、export、preferences、feedback、delete；新增 profile/signout/account/delete。运行时未配置默认拒绝；合成测试显式注入真实 PG repository 与成熟 JWT verifier。所有 user-owned SQL 同时显式 owner filter + RLS，而非只靠 opaque UUID。

Batch≤20、request≤16KiB、session≤500事件、user≤100session；事件是空白名单 payload，仅 client-reported 状态，不含代码/完整答案。schema/event version、UUID、30天事件时间窗口、duplicate key/nonfinite JSON/body timeout 均保留。合法状态 not-started→activity-opened→practice-attempted→user-reported-completion；AI review/video click 不能变 mastery/assessment。

## 确定性冲突

|情形|行为|
|---|---|
|同ID/key且内容相同|返回原 receipt，不再次写入；lost ACK 后 expectedRevision 旧也可重试|
|同ID/key但内容不同|409 idempotency_conflict，事务无部分写入|
|新事件 revision 过旧|409，保留队列，不能覆盖服务器|
|非法/乱序状态|422，整批回滚|
|并发设备|PG user-row lock + revision，重复只产生1条，新冲突要求读取并明确 reconcile|
|删除后旧 generation|410，旧queue tombstone，不自动改成新generation继续上传|
|账号暂停/删除|身份验证拒绝；不是重试绕过|
|未知版本|422；旧本地数据保留而非隐式迁移|

## 客户端

既有 queue.ts 100条/64KiB/20批、稳定ID、同queue单flush、ACK只移除已发送ID、未知存储只读保护。新增 http.ts 使用固定same-origin路径、内存Bearer、omit cookies、拒绝redirect、5s截止、1MiB响应限额、不记录token或响应原文错误。网络失败保留队列；410失效；409要求reconcile。不自动导入匿名进度。

## 当前缺口

HTTP适配器经过mock网络测试，但未与真实IdP账户UI和产品活动自动接线。真实端到端跨设备用户旅程未完成；只能确认两个独立PG服务实例能恢复同一受控session。export每表2000条上限，超过返回明确冲突，尚无分页导出；不能承诺无限导出。反馈是封闭选项，不上传自由文本。生产 retention cleanup/备份删除尚未执行，详情见安全与Beta计划。
