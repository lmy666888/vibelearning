# M2.3B — AWS Worker Preparation Security Review

日期2026-10-29。**离线代码/架构审查，非独立sandbox penetration、Terraform schema validation或AWS部署批准。** 无AWS credentials访问、account call、资源、服务、网络/主机策略变化或student host execution。

## Boundaries

可信app/orchestrator选择test、持有expected和owner/quota，处理cs-stdio-v1的bounded输出；worker只得到当前input/source/contract/limits。worker不能连接app DB/Redis、没有app IAM/LLM keys/Docker socket，没有DB write permission，不能发一个Accepted field让app存入Verdict。

执行状态/resource metadata必须来自经审查control plane并绑定job/source/version/case/attempt/期限，不从student stdout恢复。mTLS可认证worker端点，但guest失陷后身份和metadata仍可被伪造；VPC不证明安全。发现escape或worker完整性失疑时，撤销节点、冻结相关结果、暂停admission，不能继续信任同一VM。

## IaC configured controls versus actual proof

| 控制 | 模板/设计 | 实际状态 |
|---|---|---|
| 默认不创建资源 | 所有AWS resources count受enable=false，worker_count0，AMInull | 离线JSON/策略检查和mutant tests通过；无Terraform plan证据 |
| worker private control | 独立VPC、peering /32、8443仅app SG，no publicIP/IGW/NAT | Configured in template；云连通性/拒绝测试未执行 |
| worker身份 | 无IAM profile；IMDS disabled | Configured；真实metadata denial/无嵌入credentials未验证 |
| DNS/egress | worker VPC DNS off，SG initiated egress空 | Configured；DNS/IPv6/metadata/link-local/网络namespace需真实canary |
| 应用secrets | app-only exact ARN GetSecretValue；no secret Terraform values | IAM draft，未创建role/secret或审查账户现有权限 |
| server-side expected/verdict | 现有parser/comparator/aggregation；无worker DB路由/权限 | M2.3A offline测试；new cloud provider和durable store未实现 |
| CPU/wall/memory/process/output/temp | existing requested limits＋capacity预算 | 新runtime/host执行验证未做；不是enforced证明 |
| encrypted storage/privacy | EBS encrypted、S3 private/TLS/versioning、backup生命周期30d、logs7d | 模板；实际加密/备份恢复/日志不泄漏未测试 |
| runtime patch/image pin | AMI必须显式提供reviewed ID，无latest自动lookup | AMI/worker images/OS/Python未知，是硬阻塞 |
| public surface | app443 invite CIDRs，no SSH/publicJudge | 默认空CIDR；TLS/cert/auth未安装，不允许public beta |

SG的stateful reply channel仍能传数据；必须bounded payload和safe logs。DNS关闭不替代student network namespace隔离；真实worker AMI必须无应用源文件、secrets、云credentials或可访问Docker socket。cloud-init/AMI/debugconsole不放secret。

## Privileged Judge0 assessment

[Judge0 v1.13.1官方Compose](https://raw.githubusercontent.com/judge0/judge0/v1.13.1/docker-compose.yml)的server和workers要求`privileged:true`，赋予guest容器广泛capabilities/devices并放宽默认隔离；不能称其非特权。没有启动或在本IaC中配置它。

若未来选择该路径，权限属于**专用EC2 guest内部**，不是授权触及AWS hypervisor；应假设逃逸可取得guest root、控制所有同VM jobs与TLS identity。补偿控制：独占无秘密guest、无IAM/metadata/DNS/outbound、拒绝app DB连接、独立controller、每case sandbox syscall/namespace/cgroup验证、全节点替换与结果taint。它们降低影响但不保证无escape，也不能可信化已经失陷的control plane。

**当前判定：未批准此特权配置。** 1.13.1 tag只是旧compatibility baseline，不能证明2026维护/补丁/当前kernel适用；此前amd64 digest也不自动变为approved cloud image。须重新审查advisories/SBOM/kernel/isolate、精确image digest与Python catalog。若所需guest privilege不能接受，需另选受审runtime和独立provider；不能直接把Fargate、普通runc或AST blacklist作为自动安全替代。

## Bootstrap and operational hard blockers

worker无IAM/egress/SSH，如何安全初始化server mTLS key/cert、绑定privateIP/AMI、轮换与patch需独立out-of-band方案。**尚未实现该机制**，没有在user-data/AMI/state放秘密以绕过。不能为了bootstrap临时打开0.0.0.0/0或挂app凭据。API认证、owner持久化、proxy trust、durable job state、v2模式/provider、distributed quota及cancel reconciliation同样未完成。

当前JudgeBoundary明确production/local-only，anonymous owner secret与records/leases在内存。不要把AI_ENV改local绕过，也不要将proxy/loopback误当真实身份。AI Gateway production Redis已有控制，但不是Judge distributed state，原live API仍禁用。

## Prepared test matrix — NOT EXECUTED on cloud

| 类别 | 未来验收/观测 | 本次 |
|---|---|---|
| Static | Terraform fmt/validate/provider graph；IAM/SG review；JSON策略和成本一致性 | JSON自定义检查/单测已跑；Terraform/tflint/checkov未安装，未执行 |
| Mock | malformed worker JSON/status、错job/case/replay、outage/recovery、quota/owner/hidden | 原app/adversarial及本次策略mutation测试；不是新provider integration |
| Integration | private app→worker mTLS、错误证书/role拒绝、catalog/version、真实stdout/no verdict authority | 无环境/新provider，未执行 |
| Real sandbox | filesystem syntheticcanary、network controlled targets、metadata deny、CPU/wall/memory/pids/file/output、cleanup | 必须先批准disposable node；未执行 |
| Multiuser/E2E | 正确/错误五题、syntax/runtime、cancel、跨owner、hidden、Monaco/draft/双语/reference | 当前Mock browsers回归；真实runtime journeys跳过 |
| Load | queue满/TTL/retries/dupe、10/50/200/1000DAU rate shape、p50/p95/p99、OOM/CPUcredit、节点替换 | 仅数学模型，未benchmark |

不得对shared app、用户Redis、真实数据库/metadata或未知网络目的地做探测。用无秘密canary文件/endpoint和外部worker cgroup/flow观测，不只信student进程assert。任何resource-exhaustion仅限明确批准的disposable worker，并有VM总量上限及停止条件。

## Offline review scope and residual risk

`check_judge_cloud_plan.py`只检查已知结构策略，带synthetic mutation tests；不解析Terraform表达式语义、provider schema、实际AWS权限或整个攻击面。它输出Terraform validation Not Executed、approval/sandbox/student flags false。`s3:*`只在TLS-deny bucket policy中，app Allow actions限定prefix，不给worker任何IAM。Terraform operator仍需单独最小部署role审查，未准备宽泛AdministratorAccess。

日志禁止hidden input/expected/rawsource/rawstdout/stderr/token、完整jobURLs。只记录匿名聚合、opaque worker/job IDs、contract/version、exit category、duration/memory metrics和安全错误码；result hash也是潜在低熵input推断渠道，不能公开。备份不包含worker临时case/source目录；持久job schema和PII保留策略待定。

结论：资产可供静态审查，**不具备执行或发布条件**。阻塞包括Terraform/provider验证、current quote、reviewed AMI/runtime、认证bootstrap、app迁移、真实隔离/ownership/load、安全审查及明确AWS授权。审批包不等于授权；没有新增环境变量security bypass。
