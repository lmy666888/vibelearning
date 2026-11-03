# M2.2 — Isolated Deployment Plan

状态：**Prepared, not deployed**。日期2026-10-29。没有创建VM、安装软件、拉取镜像、启动容器或公开监听；所有方案均未通过运行时安全验收。

## Existing / 本次新增

沿用FastAPI ExecutionAdapter、JudgeService、服务端比较器、配额和Monaco；沿用本地API contract。新增非执行JSON计划、只读guest清单脚本、可信返回值硬阻断、协议／安全测试。原`deploy/compose.yaml`是Physics/AI部署，**保持不变，不把Judge挂进该应用网络**。

## Options comparison

| 方案 | 隔离与兼容性 | 运维／风险 | 选择 |
|---|---|---|---|
| A 专用Linux VM＋Judge0 | 最小API改动；私有控制面；每case isolate；官方1.13.1镜像实际amd64 | 官方server/worker privileged，guest可沦陷；cgroup v1要求与guest内核需审查；官方镜像Python版本和补丁未验证 | 本地兼容性评估优先，保持函数判题禁用 |
| B 专用Linux arm64 VM＋gVisor runsc executor | 原生arm64潜力，用户态内核减少guest内核syscall暴露；可选systrap路径，不以nested KVM为前提 | runsc是OCI runtime而非现成Judge API；需受审controller、短生命周期rootfs、网络/cgroup治理、新provider；不解决Python函数返回来源 | 中期替代，若A的特权／补丁要求不能接受则重新选择 |
| C 云端专用Linux worker VM | x86_64消除本地emulation；应用/worker独立私网、私有API | 计费、镜像维护、审计、容量／拒绝服务防护；metadata/IAM攻击面 | 后续方向，本次不创建资源 |

Piston官方Compose同样privileged，不构成免审替代。gVisor有维护中的arm64文档与发行版，但没有核实本机专用guest中的兼容性。不能因为工具较易启动就认定安全。

## Architecture decision / 推荐本地评估方案

推荐A作为**兼容性验证节点**：UTM5.0.8候选管理器，QEMU full-system x86_64 emulation，专用Ubuntu Server22.04 amd64 guest。本机48GiB RAM与约783GiB可用空间可承担4vCPU、8GiB RAM、48GiB稀疏磁盘的初步预算；arm64宿主的amd64 emulation性能未测，CPU限制／计时可能不同，不用于性能结论。不能声称native virtualization或nested KVM支持。UTM未安装，OS镜像精确point release/SHA256尚待下载前核实。

选择A是为了保留现有provider协议并在专用guest中观察真实服务；**并非批准使用老镜像或privileged worker**。现有reference镜像固定在`deployment-plan.json`的1.13.1@sha256身份，仅作审查参照。正式worker image必须重新审查基础OS、Judge0补丁、isolate、Python精确版本、cgroup需求与SBOM后记录独立immutable digest；目前approvedWorkerImage=null。若无法接受guest privileged，选B，并单独实现provider；不在macOS Docker Desktop里临时放松限制。

```mermaid
flowchart LR
  F[macOS FastAPI / trusted expected outputs] --> T[拟议 loopback SSH tunnel / private API]
  T -. 尚未批准 .-> G[专用 disposable Linux guest]
  G --> J[Judge0 control plane]
  J --> S[每case受限sandbox / untrusted Python]
  S --> O[不可信输出与服务元数据]
  O --> F
  F --> C[进程外比较器 / verdict aggregator]
```

图中执行节点为拟议，不是当前已部署架构。无宿主源码、backend.env、应用Redis、LLM凭据、Docker socket或用户目录共享。关闭clipboard、USB、目录共享与不必要guest integration。执行guest不得承担其他工作；snapshot也不得含应用秘密。

## Private networking / 需要审批的网络细节

API只在guest loopback监听；拟议host-only VM管理链路承载loopback绑定的SSH tunnel，不开公网服务或0.0.0.0宿主listener。host-only在UTM的具体配置／host route影响未验证，属于单独审批项，**未修改主机网络**。安装依赖阶段的临时NAT也不能默认启用；若批准，仅供guest provisioning，执行前撤除或由已批准规则限制。

“无公网”不等于“不能访问宿主”。需要独立guest/worker拒绝egress，阻断host management、应用私网、DB/Redis、cloud metadata及外网；由operator自有canary服务和guest侧网络观测交叉验证，不能仅信学生进程声明或超时。若host-only无法在不修改宿主安全策略的前提下隔离egress，停下评审，改用另一台物理／云端专用worker，不能偷偷加防火墙规则。

## Guest preparation / 未执行的步骤

1. 批准后核实UTM签名/来源与精确版本；核实Ubuntu官方ISO checksum。安装／建VM前再核对资源及用户已有工作。
2. 创建名为`vibelearning-judge-m22`的专用guest，按预算分配；关闭共享功能，保留干净无凭据snapshot。不自动创建network bridge/tunnel。
3. 在guest内部单独审查安装Docker/Compose/isolate的版本、kernel/cgroup要求和权限。Judge0 1.13.1发布指引涉及guest GRUB/cgroup v1与重启；这些guest系统操作及privileged server/worker需要明确后续批准，绝不更改macOS安全策略。
4. 审查并固定所有image digests（含DB/Redis，不能沿用旧示例版本或latest），提供guest私密配置。鉴权和授权使用独立随机令牌；不给学生容器暴露控制面令牌/完整配置。
5. 通过实际`/languages`选择受维护Python3，记录真实language_id和精确patch。不要猜ID，不假设3.13存在。FastAPI配置`JUDGE0_PYTHON_VERSION`支持reviewed minor或exact patch；smoke会断言所选版本。
6. 执行只读`guest-preflight.py`采集内核/cgroup/runtime清单，退出2是“没有安全认证”；补充namespace/capability/mount/网络/cgroup观测。不能执行“启动成功所以安全”的推断。
7. 只有单独批准运行后才启动服务和固定可信smoke。即使smokePassed，当前provider仍为result_unverified，Run/Submit保持禁用。先设计并审查可靠返回值提取，才允许学生路径。
8. 在已明确授权的disposable worker上逐组运行真实安全／功能测试。测试失败不得改成Mock或降低门槛；新快照／quota批次由operator按专用节点清理流程管理。

## Lifecycle and rollback / 未执行的运维步骤

未来启动：先guest预检与私有控制面health/catalog，核实独占资源、连接与凭据边界，再批准worker；不要对宿主已有Docker Compose执行up。停止：先暂停新admission，取消/等待在途job的wall deadline，独立观察case目录/cgroup清理，再停止guest worker和guest。DELETE无法删除queued/running submission，不等于kill；必须验证worker限时回收。

回滚：由operator关闭并移除**仅新建的命名VM、其磁盘和专属tunnel/网络资源**，撤销新token；不删除项目、已有Docker镜像／容器、用户VM或其他网络。VM项目外数据位置需要执行前确定，不提供通用rm/prune脚本。若发生隔离失败，将guest视为失陷并重建干净节点，而不是复用被攻击snapshot。

## Cloud future option / 未执行

独立EC2等VM，应用与worker隔离子网／security group，不开放public IP入口；API走私网mTLS或身份代理。最小IAM，优先无instance role；若需拉镜像，仅独立只读仓库权限。关闭metadata访问／IMDS，不把IMDSv2单独当隔离保证；不在user-data放秘密。记录job队列、超时、OOM、pids、清理、auth拒绝与费用告警，避免源代码／hidden I/O日志。成本取决于实例、区域、磁盘、流量、镜像和持续时间，当前无provider报价／云账号核查，**不虚构月费**；建立budget cap和停机计划后再审批。适配器继续使用私有API抽象，应用镜像不携带worker控制权限。

## Approval checkpoint

**Proposed action（仅下一阶段）**：下载安装并校验官方UTM5.0.8，在项目之外的专用位置创建并启动一台名为`vibelearning-judge-m22`的Ubuntu22.04 amd64 QEMU-emulated VM，4vCPU/8GiB/48GiB；关闭host目录/clipboard/USB共享。此阶段**不启动Judge0/privileged worker，不配置host-only/tunnel/NAT，不修改主机防火墙**。ISO checksum、安装artifact签名、VM路径需在批准后、安装前核实并记录。

**Why**：验证专用Linux边界、架构、guest kernel/cgroup和服务兼容性，为后续单独审查的smoke/安全验收提供场所；本身不会完成真实判题验收。

**Security impact**：新增VM管理应用与guest执行面；QEMU仿真／guest compromise／hypervisor漏洞仍有风险；无用户目录/密钥共享。任何guest root安装、privileged container或网络配置将另行提出精确审批。

**Resource impact**：最多计划8GiB常驻内存、4vCPU、48GiB磁盘预算加安装介质／image空间；实际磁盘按稀疏盘增长。网络默认不连接，需要联网时单独审批；性能未测。

**Alternatives**：用户提供已审查的外部私有amd64 Linux worker（免本机安装，但仍需trust/安全门槛）；审批arm64 Linux VM+gVisor替代评估（需新executor/provider）；或维持全部学生执行禁用。

**Rollback**：关闭并移除仅本次新建VM文件，按官方卸载流程移除本次新增UTM；保留项目和全部既有Docker/用户资产。不自动删除，执行前核对所有权。

**Approval request**：请明确批准或拒绝上面“仅VM评估阶段”的具体操作。尚未获批，本任务在此停止基础设施推进；不把一般继续开发视为privileged或网络授权。

## Primary evidence / verified vs assumptions

实际环境：[assessment](CS_JUDGE_M22_ENVIRONMENT_ASSESSMENT.md)。公开协议及权限、平台文档：

- [Judge0 v1.13.1官方发布要求](https://github.com/judge0/judge0/releases/tag/v1.13.1)
- [固定版本官方Compose](https://raw.githubusercontent.com/judge0/judge0/v1.13.1/docker-compose.yml)
- [Judge0 API](https://ce.judge0.com/)
- [gVisor security model](https://gvisor.dev/docs/architecture_guide/security/) / [platforms](https://gvisor.dev/docs/user_guide/platforms/)
- [UTM architecture settings](https://docs.getutm.app/settings-qemu/system/) / [v5.0.8 release](https://github.com/utmapp/UTM/releases/tag/v5.0.8)
- [Piston官方Compose](https://raw.githubusercontent.com/engineer-man/piston/master/docker-compose.yaml)
- [EC2 metadata风险](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-metadata.html)

资料核对不代表在本机部署／验证。下一行动是审批和可信返回值设计评审；不开始M3。
