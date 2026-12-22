# M2.3B — AWS Judge Architecture Preparation

日期2026-10-29，America/New_York。**准备完成不等于部署批准。没有AWS账户操作、资源、费用、登录、凭据读取、服务启动或学生执行。** `us-east-1`仅为成本模型和模板的暂定region，不是用户已选区域。

## A. Actual M2.3A dependency assessment

已核实source与final report：`cs-stdio-v1`候选规范、严格UTF-8/JSON depth1 parser、server comparator/aggregator、描述性capability、独立v2模板及离线adversarial suite具备。active API仍为problemVersion1；v2未激活。`Judge0Adapter`只支持legacy function envelope，`result_extraction_verified=False`；`RuntimeReadiness`、`JudgeBoundary`在production继续拒绝执行。

因此M2.3A**离线应用契约范围**是可用前置基础，但不意味着云Judge已实现。当前没有新stdio provider、持久化Judge job/queue、云用户认证/ownership策略、control-plane认证或可信job/case绑定。基础设施准备可以独立完成；这些应用依赖必须在任何启用前另外完成。不能改JUDGE0_URL或环境变量就宣称cloud migration完成。

现有路径证据：`backend/app/cs/{io_contract,comparator,judge,governance,api,readiness}.py`、`execution/{base,judge0,capabilities}.py`、`shared/cs/io-contract-v1.json`、M2.3A security review。原`deploy/compose.yaml`仅为应用/Redis的review template，本次不修改。

## B. Recommended smallest invitation MVP

推荐候选A：**一台可信应用EC2 t3.medium（2vCPU/4GiB）＋一台独占x86_64 Judge EC2 c7i.large（2vCPU/4GiB，初始1active job）**。单AZ、one application process、self-managed Redis和未来持久job DB只在可信侧。React/Physics/CS/reference以静态资产由应用HTTPS反向代理提供；CDN为未来可选，不依赖MacBook。AI Gateway仅在应用侧持有Gemini secret和预算。

这是最小**待验证**候选，不宣称当前软件或该容量已满足上线条件。t3.medium在standard credit模式避免unlimited超额费用，耗尽credit会节流；持续CPU工作应换m7i.large等非burstable实例并重报价。worker不用T系列：防止burst credit把用户CPU quota和费用混在一起。c7i为原生x86_64、logical vCPU并非physical core；没有ARM→AMD64仿真。实际AZ供给、AMI kernel/architecture、privilege和memory overhead未核实。

## Proposed trust architecture (not deployed)

```mermaid
flowchart TD
  U[Invited students] --> H[HTTPS entry: explicit invite CIDRs + future identity enforcement]
  H --> F[React static frontend / optional future CDN]
  H --> A[Trusted FastAPI application EC2]
  F --> A
  A --> P[Physics / CS deterministic reference services]
  A --> R[Trusted Redis quotas + future durable job DB/queue]
  A --> AI[Governed AI Gateway]
  AI --> G[External Gemini API]
  A --> O[Private trusted orchestrator: expected / source-version-case binding]
  O -->|mTLS 8443 over peering| W[Separate isolated worker VPC / disposable EC2]
  W --> S[Reviewed sandbox / untrusted Python stdio]
  S --> D[Untrusted bounded output + control-plane observations]
  D --> O
  O --> C[Trusted parser / semantic comparator / final verdict]
```

图中orchestrator durable queue、新provider、mTLS bootstrap和sandbox为拟议；不是已经存在的服务。worker无app DB权限，不能直接写Accepted；可信app不接受worker返回的verdict JSON。worker只接当前input、source/contract/limits，不接hidden expected、API keys、quota数据库、backend.env或app Docker socket。

## C. Networking and identity plan / IaC scope

- 两个新VPC：app `10.40.0.0/16`、worker `10.50.0.0/16`；各一个暂定同AZ subnet、独立route table/SG。CIDRs仅模板，须与账户现有网络做只读冲突核验。
- app有IGW与一个EIP，只有显式invite IPv4 CIDRs可访问443，无22/80/DB/Redis公网入口；默认CIDRs为空。TLS/certificate/domain和真正用户身份验证未配置，是启动前阻塞。IP allowlist不是用户身份。
- worker无public IP、IGW、NAT、VPC endpoint或IAM profile；VPC DNS关闭、IMDS endpoint关闭，root EBS加密，销毁即删。没有在线package pull/SSM/CloudWatch agent凭据；必须使用已审查prebaked secret-free AMI和离线镜像。
- 同region VPC peering仅配app→每个worker privateIP/32和worker→controller privateIP/32返回route；worker SG仅允许app SG发起8443，**无initiated egress**。SG是stateful，回复仍允许，所以它不是单向data diode；worker对controller响应必须bounded/untrusted。
- app outbound443允许Gemini/AWS trusted-service访问；SG不能做FQDN过滤，这是真实剩余trusted-side风险。worker关闭DNS是为了避免仅SG deny-egress仍不能阻断AmazonProvidedDNS的漏洞假设；需要真实DNS/metadata/IPv6/路由canary验证。
- app runtime IAM只有指定LogGroup写入、专属backup prefix读写、可选精确Secret ARN GetSecretValue；无worker role、DB写权限或通配secret。Operator的Terraform deployment权限是另外的未批准权限，不能拿app runtime role做部署。

VPC/SG是配置边界，不是sandbox安全证明。若worker guest被完全攻破，controller metadata可能伪造、TLS identity可被盗；必须隔离、撤销身份、暂停任务并按incident runbook重建，不能只重启container。

## D. Compare A/B/C

| 方案 | 模型月费（非当前报价，外部AI另算） | Isolation/operations | Scaling/availability/recovery | Migration |
|---|---|---|---|---|
| A app EC2＋worker EC2 | 邀请MVP约$118；见CSV逐项 | 两台专用VM，small ops；DB/Redis只可信侧 | 单AZ/单app SPOF；snapshot恢复，不是HA | 最少infra复杂性，但仍需provider/identity/persistence |
| B managed trusted app＋worker EC2 | 初步$250–400区间，需对选定RDS/Redis/ALB/NAT逐项重报价 | Fargate/App Runner可托管可信app，worker仍单独VM | app扩缩容会杀死现有in-memory job/task，必须先durable state | VPC connector/private routes、Gemini outbound NAT费用及cookies/proxy需审查 |
| C trusted containers＋dedicated VM pool | 1000DAU假设约$2113，不是承诺；max cap另审 | queue/orchestrator与worker池分离，无worker AWS identity | 多AZ、durable dispatch、实例替换；需capacity cap与abuse control | 最大改动，非本次MVP implementation |

现有Run是长请求，Submit在FastAPI event loop创建asyncio task，45s deadline；记录/owner secret/Judge quotas是本进程内存。没有发现Judge需要WebSocket，当前API是HTTP/polling；不能因此假定stateless autoscaling安全。应用shutdown/restart会失去Judge job状态，云provider需显式处理取消和reconciliation。AI已有production Redis治理不等于Judge已共享状态。

Fargate不提供privileged容器、CAP_SYS_ADMIN/NET_ADMIN等；不能承载当前官方Judge0 privileged server/worker配置。App Runner VPC connector会改变outbound路由，Gemini联网通常需要NAT或额外代理；不能只算app compute。见官方资料。

## E. Prepared IaC and limits

选择Terraform official JSON syntax：repo无现有Terraform/CDK偏好；JSON可用现有Python离线审查，无需安装HCL工具。`deploy/aws-judge-m23b/terraform/main.tf.json`固定AWS provider6.71.0（公开registry核实版本，不代表安全批准）；所有resource count均受enable_infrastructure=false默认门控，worker_count=0/max=1，AMI null，无bootstrap/provisioner/user-data/secret value。

模板包含network/EC2/IAM/EIP/encrypted EBS/private backup S3及7-day log group，不包含安装服务、runtime image、credential provisioning、TLS、DNS/CDN、ALB、DB schema、IAM operator权限或budget alerts。Terraform不存在，fmt/validate/provider schema/plan均**Not Executed**；Python检查仅静态结构/策略，不是Terraform验证或AWS plan。完整inventory在部署目录README和日志。

## Unverified requirements / next actions

AMI与Terraform供应链、instance availability、identity、mTLS private-key bootstrap、durable queue、v2 provider、logging/privacy、真实sandbox隔离和load tests未完成。worker无IAM/egress/SSH导致cert/bootstrap/patching不能用临时开网络解决：必须先评审out-of-band provisioning方案，不在本次虚构已可启动的服务。

本次不申请或创建云资源；[审批包](CS_JUDGE_M23B_APPROVAL_CHECKPOINT.md)列出拟议变更和阻塞。任何真实account API/login/plan/apply/IAM/SG/DNS或billing操作前须另行批准。没有M3。

## Primary sources consulted (2026-10-29)

- [Fargate security limitations](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/fargate-security-considerations.html)
- [App Runner VPC networking](https://docs.aws.amazon.com/apprunner/latest/dg/network-vpc.html)
- [Same-region peering and SG references](https://docs.aws.amazon.com/vpc/latest/peering/vpc-peering-basics.html)
- [SG rules and DNS exception](https://docs.aws.amazon.com/vpc/latest/userguide/security-group-rules.html)
- [VPC DNS settings](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-dns-updating.html)
- [Metadata settings](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-IMDS-existing-instances.html)
- [Terraform JSON syntax](https://developer.hashicorp.com/terraform/language/syntax/json)
