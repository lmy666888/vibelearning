# M4.8 — Synthetic load / actual results

2026-11-04，macOS ARM64 / Python3.13.15 / PostgreSQL17.11。不是生产容量证明。

## 实际测试

backend/tests/test_m48_postgres.py::test_synthetic_real_http_pg_load[10/50/100] 使用自有 loopback HTTP uvicorn（ephemeral端口）、真实短期RS256合成身份、真实PG私有Unix socket，非TestClient替代网络。每用户：create session→ingest→重试相同事件→read；每次验证服务端user_id等于所属身份且只有1条事件。4次request/user，503/429最多4次受控退避，单独统计所有attempt，不把retry掩盖为零错误。

|并发合成用户|HTTP attempts|完成用户|RPS|p50 ms|p95 ms|p99 ms|non2xx/attempt|重复key|pool连接|
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|10|40|10|324.6|26.4|36.7|样本<100，不报告|0.0%|0|8|
|50|200|50|393.8|115.6|159.0|190.0|0.0%|0|8|
|100|400|100|422.5|214.0|281.1|310.7|0.0%|0|8|

上表为所有浏览器/构建完成后的独立3项负载采样（3 passed/25 deselected），避免将构建CPU竞争当作稳态容量；完整回归也包含这3项。原始聚合结果见docs/m48-evidence/m48-pg-load-{10,50,100}.json。RSS为同一test进程的ru_maxrss高水位，包含pytest/生成身份/HTTP线程，并非数据库RSS或精确存活堆；不能把顺序样本前后差当作单用户内存。pool_size上限8是配置与观测值，当前没有采样瞬间真实active SQL peak计数；不把它伪装测量值。

## 实际失败与修正

初版max_waiting16/timeout.1s突发50/100用户产生大量503，100用户542 attempts中仅36用户完成、392次503（72.3%），0duplicate。测试确实失败，没有把503从分母剔除。改为max_waiting64/timeout.75s，仍max_size8，保持数据库statement3s/lock250ms上限，重跑全部用户完成。最初失败聚合证据也保留。

旧benchmark_learning_api.py另跑10/50/100合成用户，全员完成、0duplicate，50有2次/100有13次non2xx（可恢复backpressure）；它是SQLite WAL reference，不算生产PG或JWT结果，单独保存m48-sqlite-reference-load.json。

## 解释限制

这是小时间窗、同机CPU/网络/PG、每用户一个活动的burst，非持续100真实用户、跨区域/公网、IdP/WAF/CDN/多worker或真实AI负载。个别重复执行受浏览器回归/后台任务竞争影响；不根据RPS采购或承诺SLA。下一阶段需审批后staging长时10/50/100 mixed workload、p95趋势/错误、连接利用、用户隔离、故障恢复和成本验证。
