# M2.3B.1 — AWS 公开可行性核验与静态审查

核验日期：2026-10-29（America/New_York）。状态：**公开兼容性部分通过；不能部署，不能启用真实执行**。

仅访问无需 AWS 登录的官方文档、公开 GitHub 源码及 Docker Registry manifest/config。未读取账户凭据、backend/.env 或镜像层，未登录 AWS，未运行 AWS CLI/SDK、Terraform、Docker/Judge0 或学生程序。候选 region/规格获得暂定接受，未获得生产架构或资源批准。

配套：[架构决策](CS_JUDGE_M23B1_ADR.md)、[成本修订](CS_JUDGE_M23B1_COST_COMPARISON.md)、[下一阶段审批包](CS_JUDGE_M23B_APPROVAL_CHECKPOINT.md)。历史 M2.3B 文档、模型和测试结果保留，不视为本次验收结果。

## 1. 候选规格、区域和 AMI

| 项目 | 公开核验结果 | 结论边界 |
|---|---|---|
| us-east-1 | 官方区域目录列出 T3、C7i；规格目录列出具体 medium/large | 区域家族支持≠每个 AZ 支持≠当前库存 |
| application t3.medium | Intel x86_64、2 vCPU、4 GiB；20% baseline/vCPU、24 credits/hour | Standard 耗尽积分后可能限制 CPU；当前模板明确 standard，不采用 Unlimited 盈余收费 |
| worker c7i.large | Intel Sapphire Rapids x86_64、2 vCPU、4 GiB，EBS-only | 是 C7i，不是 C7i-flex；2 vCPU 是超线程配置，不能当两颗独立物理核心 |
| AMI 类别 | 同 region 的 Linux x86_64、HVM、EBS-root；ENA/NVMe 驱动 | 不能用 arm64 AMI；未选择、查询或验证任何实际 AMI ID/owner |
| Nitro | T3 属 Nitro v2，C7i 属 Nitro v4；Linux AWS 驱动/内核需匹配 | C7i 的 ENA 2.2.9g+ 为官方推荐；不宣称所有更低版本都无法启动 |
| OS/runtime | Ubuntu 22.04 x86_64 是 Judge0 1.13.1 上游推荐的宿主候选 | Ubuntu 版本本身不能证明 cgroup、kernel patch、容器权限或隔离正确 |

来源：[区域目录](https://docs.aws.amazon.com/ec2/latest/instancetypes/ec2-instance-regions.html)、[T3](https://aws.amazon.com/ec2/instance-types/t3/)、[C7i](https://aws.amazon.com/ec2/instance-types/c7i/)、[计算实例规格](https://docs.aws.amazon.com/ec2/latest/instancetypes/co.html)、[AMI 属性](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/AMIs.html)、[HVM](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/instance-types.html)、[Nitro 要求](https://docs.aws.amazon.com/ec2/latest/instancetypes/ec2-nitro-instances.html)。

后续必须核验 AMI region/architecture/virtualization/root device/boot mode、发布者、launch permission、内核/ENA/NVMe、补丁及镜像软件清单。模板 AMI=null，没有偷偷补入示例 ID。`/dev/sdf` 是 EC2 附件名，在 Nitro 内可能成为 `/dev/nvme*n1`，挂载须按卷标识识别，不能按固定次序格式化。[NVMe 设备映射](https://docs.aws.amazon.com/ebs/latest/userguide/nvme-ebs-volumes.html)。

## 2. 公开信息与账户信息分界

| 核验事项 | 本次状态 | 以后需要什么 |
|---|---|---|
| region 家族、公开规格、一般 AMI/驱动条件 | 已公开核验 | 部署前刷新文档 |
| AMI 宿主候选与 Judge0 安装要求 | 已阅读上游；未启动 | 确定版本/digest/内核的独立审查 |
| AWS 定价规则、公开示例 | 已核验，数值证据分级见成本报告 | 最终 region/OS/tenancy 目录重报价 |
| 指定 AZ offering / AZ-ID 映射 | 未验证 | 单独批准账户内只读查询；同名 AZ 在不同账户不一定对应同一物理区 |
| 实际当前容量 | 未验证 | Offering 仅表明可提供，不承诺启动时库存；真实启动仍是另一次收费资源审批 |
| On-Demand quota、占用、EIP/VPC/peering/EBS 配额 | 未验证 | 账户内 Service Quotas/EC2/网络只读检查 |
| 账户激活、Free/Paid plan 限制、付款、组织 SCP、权限边界 | 未验证 | 由账户所有者在受控访问中确认；本次不读取 |
| 现有 CIDR 冲突、实际 IAM、KMS、默认加密策略、预算、免费额度余额 | 未验证 | 账户内只读检查，不能推断为空账户 |
| AMI launch permission/Marketplace 订阅/账户可见性 | 未验证 | 审核真实 ID 和发布者，不接受仅正则匹配 |

两实例合计需要至少 **4 个可用 Standard On-Demand vCPU**（T/C 共享该配额池）。官方公布的默认 quota 不等于此账户当前值；8 GiB Worker 预案会使需求变为 6 vCPU。[EC2 配额规则](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-on-demand-instances.html)。本次不请求、更不执行提额。

## 3. Judge0 镜像和运行时核验

| 检查 | 实际观察／证据 | 不能据此声称 |
|---|---|---|
| 公共镜像 | `judge0/judge0:1.13.1` manifest/config：linux/amd64，User=judge0 | 没有拉层、启动、漏洞扫描、签名验证或供应链证明 |
| digest | `sha256:6b5d6a66aa19a8e878a52ea3c6a560afc1086734d96e2885b561fd5c6018f082` | 固定 digest 不代表安全或仍受支持 |
| 大小 | manifest 层压缩大小合计 3,297,236,526 bytes，约 3.07 GiB | 不是解压磁盘需求或内存；60 GiB 磁盘仅规划，日志/构建增长未测 |
| 基础系统 | Dockerfile → compilers:1.4.0 → buildpack-deps:buster-2019-12-28（Debian Buster 系列）；源码包含 Ruby 2.7.0、Python 3.8.1/2.7.17 | 镜像基础系统不是 Ubuntu 22.04；宿主升级不会自动更新容器依赖；不能宣称已有 Python 3.13 |
| 权限 | 官方 compose 的 server/workers 都 privileged=true；image 中 judge0 用户获 NOPASSWD sudo | USER=judge0 不能证明最小权限；privileged 可能使容器逃逸扩大为整个 Worker guest 失陷 |
| cgroup | 1.13.1 发布说明推荐 Ubuntu22.04 并要求切换到 cgroup v1 | 本次没有修改 GRUB、重启、挂载 cgroup 或验证限制生效；不能直接换成 cgroup v2 |
| 内存/并发 | 所查官方发布文档无可作为此组合容量保证的 RAM 最低值；默认并行 workers 为 2*nproc，2 vCPU 可能启动4个 | 不能把空闲内存、单例64MiB限制或默认并发当容量验收；不能直接采用上游默认并发 |

来源：[镜像 Dockerfile](https://raw.githubusercontent.com/judge0/judge0/v1.13.1/Dockerfile)、[编译器基础镜像源码](https://raw.githubusercontent.com/judge0/compilers/v1.4.0/Dockerfile)、[compose](https://raw.githubusercontent.com/judge0/judge0/v1.13.1/docker-compose.yml)、[发布要求](https://github.com/judge0/judge0/releases/tag/v1.13.1)、[并发/资源配置](https://raw.githubusercontent.com/judge0/judge0/v1.13.1/judge0.conf)。[内存询问 issue](https://github.com/judge0/judge0/issues/401)只是用户提问，不是维护者最低配置承诺。

manifest 及 config 为 Docker Registry 公共匿名访问，仅内存使用匿名 pull scope 的临时 bearer；未访问用户 Docker 凭据、未存储/输出该 bearer。精简非秘密证据在 `deploy/aws-judge-m23b/planning/public-feasibility/judge0-image-metadata.json`。

**容量结论：c7i.large 仅为待测候选。** 规划单并发，给 OS、控制服务和余量预留约2.5GiB；这是模型假设。应在后续独立批准的 disposable Worker 测 server/worker/DB/Redis RSS、OOM、timeout、磁盘、p95 和清理。4GiB 不足时先提交 8GiB 规格和费用变更审批，不自动扩容。不能以“amd64 能运行”替代 root/metadata/egress/filesystem/network/cgroup 的对抗性隔离验证。

旧 Judge0 的 DB/Redis 所在位置尚未落实：均置 Worker 则失陷可影响其队列/元数据；置 trusted app 则需另行开放跨边界 DB/Redis 连接并重审 SG/权限，现模板仅8443不支持此拓扑。不允许未经评审借用应用数据库或把应用秘密放 Worker。原始 compose 的 latest、2358公网映射、默认网络/并发不能原样采用。[上游安全公告](https://github.com/judge0/judge0/security/advisories)须在正式选版时逐项复核；本次无镜像漏洞扫描，不声称无已知漏洞。

## 4. Terraform JSON 静态审查

审查文件：`deploy/aws-judge-m23b/terraform/main.tf.json`、example、离线checker/model/test。共36个 resource blocks（是模板块，不是启用后的实例总数；count 会影响总数）。未运行 Terraform/provider，以下是源码判断。

### 保持有效的安全意图

默认 enable=false、worker_count=0、max_worker_count=1、AMI=null、invite CIDRs=[]，每个 resource count 均匹配关闭表达式白名单；example同样关闭。启用变量要求 owner/approval_reference/AMI/CIDR，但字符串不是人类授权，也不证明值正确。默认关闭不代表 provider 不会尝试账户认证，因此没有执行 plan。

Worker 无 publicIP、IGW/NAT、IAM profile、SSH key、user_data；IMDS关闭、独立VPC DNS关闭；仅控制端SG→8443。App outbound443可访问整个IPv4互联网，并非目标域名 allowlist。跨VPC双方私网/32路由显式引用实例IP，SG引用同region peer有官方支持；SG stateful 的响应流量可以返回，空worker egress不是双向数据禁绝。无IPv6配置，不能推广为已测IPv6隔离。

App role 只写指定 log group、读写指定 backup object prefix，可选精确 Secrets ARN；无 EC2 管理或 worker role。S3 TLS deny 的 Principal/Action星号是 **Deny**，不是管理员 Allow。磁盘加密、S3 public block/版本化、data/S3 prevent_destroy、7天应用日志保留存在。

### Findings（未修复；本次仅审查/文档）

| 严重性 / ID | 证据 | 风险与部署前要求 |
|---|---|---|
| High TF-01 | main.tf.json:224–239 两SG显式 ingress=[]/egress=[]，276起又有独立rule资源 | 规则所有权冲突，可能反复差异/覆盖。官方建议避免混用；需只保留一种所有权方式，在独立批准的模板修订中调整，并测试默认AWS全出站被移除、worker空egress、重复plan无规则漂移。本次结构checker**没有发现此类provider语义风险** |
| High RT-01 | 实例无bootstrap/证书配置；只开8443，未有mTLS控制服务 | 目前不是能直接部署的Judge服务。需安全镜像供应、证书发放轮换/撤销、无网络worker更新/恢复方案；不能把秘密烘入AMI/user_data/state或临时开公网解决 |
| High RT-02 | judge0.py:54；readiness.py:95；capabilities.py admission恒false | result_unverified及production/local-only gate仍然阻断；新stdio provider、安全审查、可信控制器和真实隔离验收未完成。不能靠改flag放行 |
| Medium TF-02 | main.tf.json:472–483 EIP/association不依赖IGW | IGW与关联可并行；官方提示可能需要显式IGW依赖，存在首次创建时序失败风险，未在AWS复现。修订依赖并进行provider验证 |
| Medium TF-03 | main.tf.json:148 仅拒绝0.0.0.0/0 | 两个/1或过宽网段仍可覆盖所有公网；CIDR allowlist也不等于邀请身份认证。需选定真实最小地址范围并校验集合/权限 |
| Medium TF-04 | main.tf.json:34 AMI正则{8,17}；region/AZ独立 | 接受9–16位无效AMI形式，且不能证明region/架构/owner/权限；AZ可与region不一致。需精确格式与真实AMI/AZ检查，不能伪造ID |
| Medium TF-05 | worker /32路由依赖动态privateIP；IMDS/DNS/egress关闭 | 替换worker会更新路由，期间可能不可用；worker也不能自行拉镜像/汇报CW日志/调用SSM。更新和取证机制未定；不是“网络配置完成” |
| Medium IAM-01 | application_secrets只GetSecretValue；无部署role/statebackend | 使用自定义KMS key时可能还需严格scoped Decrypt/keypolicy；不能直接加kms:*。部署执行身份、PassRole范围、state访问/锁定、组织限制均未审，不得借用管理员凭据 |
| Medium COST-01 | EIP、data/S3 prevent_destroy、日志与备份生命周期 | 停机仍有EBS/IP/秘密/存储费；prevent_destroy不阻止对象生命周期过期。删资源审批与备份恢复单列；无已创建预算或硬上限 |
| Medium OPS-01 | app-data /dev/sdf；单AZ/单app/单worker；无服务bootstrap | NVMe映射、格式化/挂载、恢复未验；单点失效，没有HA；app数据库和持久队列不是已实现服务 |

官方依据：[SG规则所有权警告](https://raw.githubusercontent.com/hashicorp/terraform-provider-aws/v6.71.0/website/docs/r/security_group.html.markdown)、[EIP依赖说明](https://raw.githubusercontent.com/hashicorp/terraform-provider-aws/v6.71.0/website/docs/r/eip.html.markdown)、[跨VPC SG](https://docs.aws.amazon.com/vpc/latest/peering/vpc-peering-basics.html)。

没有发现当前默认配置立即暴露公网Judge或授予worker AWS身份的源码路径；**这不是完整IAM可达性证明，也不是Terraform validate通过**。固定provider 6.71.0仅版本约束，没有lock/hash/schema验收。Terraform/Tofu/AWS CLI/tflint/checkov本机均未发现；未安装。

## 5. 当前验证记录

| 检查 | 实际结果 | 限制 |
|---|---|---|
| Pytest（项目外隔离副本） | 723 passed / 27 skipped / 1 deselected | app/tests/shared/scripts/deploy复制到临时目录，清洁环境，-B、no cache；无真实Judge/AWS |
| Git env metadata | backend/.env被ignore，未被Git跟踪 | 只查路径元数据，不读内容；补足隔离副本deselected的Git依赖测试 |
| 离线IaC checker | OFFLINE_STRUCTURAL_CHECKS_PASSED，errors=[] | 仅已编写断言，不能发现TF-01等全部语义问题；validate NOT_EXECUTED |
| Frontend typecheck | frontend目录 tsc --noEmit exit0 | 初次从仓库根执行路径错误 MODULE_NOT_FOUND；纠正目录后通过，无安装 |
| 成本模型/CSV | 离线复算，通过；与既有生成器逐项核对 | 新S3请求预留另加0.01；未查询账户价格 |
| Terraform validate/init/plan | Not Executed | 工具缺失，且账户/provider访问未授权 |
| Vitest/Playwright/build | 本阶段 Not Executed | 本次无业务改动，不引用历史通过结果冒充本次运行 |
| Live Judge、漏洞/隔离/负载/恢复 | Not Executed | 无运行时/资源/特权授权；27skip不是安全验收 |
| AWS account/CI/Git remote | Not Executed | 不访问账户、不提交、不push/merge |

后端命令：在项目外副本运行现有 `backend/.venv/bin/python -B -m pytest -p no:cacheprovider -q -k 'not test_backend_env_is_ignored_and_not_tracked' -rs`。命令使用原venv但cwd为副本backend，不载入原backend/.env。跳过明细和本轮保全记录见开发日志。

## 6. 完成判断

候选架构具备公开规格层面的可行性；单/双VPC选择与预算已有可审查依据。账户可用性、具体AMI、4GiB容量、运行时隔离、可信stdio provider、证书bootstrap与Terraform语义仍未验收。保留所有安全门槛，停在文档交付，不开始M3。
