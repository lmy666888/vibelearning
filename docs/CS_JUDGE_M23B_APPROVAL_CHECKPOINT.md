# M2.3B — 分阶段审批包（M2.3B.1 更新）

更新日期2026-10-29。**STOP：本次仅批准并完成无AWS登录的公开信息核验、离线静态审查与成本分析。没有账户访问、工具安装、资源创建或执行启用授权。** 此文件替代原“Exact next approval request”的宽泛表述，不把用户本次批准解释为账户内只读批准。

## 本轮已接受与未接受

- `us-east-1`、app `t3.medium`、独立x86_64 worker `c7i.large`仅为暂定候选，不是最终生产架构批准。
- 公开区域/硬件/AMI一般要求及Judge0源码已核验；双VPC仍为提案。同AZ双VPC不必增加NAT费。
- 账户配额/限制/实时容量、具体AMI、Terraform provider语义、安全隔离和真实程序执行均未验收。
- **没有授权AWS登录/凭据设置、账户CLI/SDK、安装工具、创建/修改/删除资源、网络/安全配置、privileged、apply/destroy、Git写入或M3。**

依据：[公开核验及问题清单](CS_JUDGE_M23B1_PUBLIC_FEASIBILITY.md)、[ADR](CS_JUDGE_M23B1_ADR.md)、[修订费用](CS_JUDGE_M23B1_COST_COMPARISON.md)。

## 可审查候选资源包（尚不能执行）

| 项目 | 候选范围 |
|---|---|
| Compute | 1app t3.medium/2vCPU4GiB standard credits +1worker c7i.large/2vCPU4GiB；无ASG；模板仍enable=false/worker_count=0/max1 |
| Region/AZ/AMI | us-east-1候选；同物理AZ待账户核验；AMI仍null，不填虚构ID；Linux x86_64/HVM/ENA/NVMe +经审查kernel/cgroup |
| 网络 | app10.40/16与worker10.50/16；各subnet/route table；peering私网/32；app DNS开，worker关；仅app一个IGW/EIP；无NAT/TGW |
| Exposure | app443仅用户明确invite CIDRs，另需真实邀请身份认证；worker8443仅controller SG；无SSH/2358/DB/Redis公网 |
| Worker identity | 无IAM profile/IMDS/公网/主动egress；安全bootstrap和取证机制尚未确定，不允许临时开放解决 |
| Storage | app root30/data20 + worker root60GiB encrypted gp3；data/S3保留防误删；20GBsnapshot/10GBS3为预算假设 |
| App IAM | 仅指定日志写、backup prefix Get/Put、可选exact Secret ARN读取；无管理员role；自定义KMS和部署PassRole/state权限仍需审查 |
| 软件和特权 | 没有批准Judge0 privileged；官方1.13.1基础镜像老旧且无Python3.13，必须明确选版/补丁/安全扫描及运行时权限审查 |
| 费用 | 基础约118.05/月，AWS建议预算150+AI25=175/月；不是AWS报价或支出授权；8GiB敏感性183.20，预案预算225+25=250须另批 |
| 数据/恢复 | 单AZ非HA，DB/Redis/persistent queue/证书轮换/备份恢复未实现或未验；不能称可直接apply的一键服务 |

## 下一阶段必须单独审批的具体操作

以下为**未来审批清单，本次全部不执行，也不要求在聊天提供任何凭据**。

1. **账户内只读核验**：用户选择既有受控访问方式后，单独批准只读Service Quotas、EC2规格AZ offering/AZ-ID、真实AMI属性及launch permission、已有网络CIDR、SCP/IAM/KMS限制、计费套餐/价格/免费余量。不给写权限，不含登录配置或工具安装。库存只能在后续真实启动时验证，offering查询不能保证容量。
2. **本地准备修订与离线工具验证**：单独批准修订TF-01规则所有权、EIP→IGW依赖、CIDR集合/AMI/AZ校验、bootstrap/DB拓扑/日志/state方案及测试；如需安装Terraform/provider，另列版本、下载/lock校验、项目外输出与无账户访问的validate步骤。目前未安装/未validate，不能跳到plan。
3. **账户内plan审查**：在工具/模板/IAM方案齐备后，另批受控账户读取和plan及state位置；核对完整resource diff、操作role、预算、AMIs、收费项、无student execution。plan不等于apply批准。
4. **收费资源创建/修改**：针对实际plan、AMI/digest、资源数、期限、region/AZ、权限、预算/告警、回滚/清理清单单独批准apply。创建budget/secret/EIP/DNS也属于资源变更，不隐含授权。无force push或Git操作。
5. **guest运行时与安全测试窗口**：另批明确的cgroup/kernel/guest privileges、mount/device/capabilities、受控测试和停止条件，先测试无秘密的disposable worker。不能在本机或trusted app运行privileged。漏洞/隔离/metadata/DNS/网络/资源/cleanup/负载/恢复均需真实证据；不默认准许运行学生代码。
6. **启用邀请用户**：先完成新版stdio provider独立设计/代码审查/mock+真实沙箱验证、可信controller观测、身份和持久状态、端到端verdict验证与回滚；再单独审批真实用户入口。保留result_unverified直到有完整、经审查的契约迁移验收；禁止改flag绕过。

任一步不通过就停止；规格升级、NAT/跨AZ/托管DB/新provider均需重新列清变更及费用。没有本轮自动继续项。

## 已知阻塞与停止条件

TF-01：SG内联空规则与独立rule混用；TF-02：EIP关联缺IGW显式时序；宽CIDR与AMI格式/属性校验不足。4GiB容量未测试，Python3.13不在旧镜像源码目录，privileged/cgroup及供应链均未验收，证书/无网bootstrap未完成。账户访问与全部基础设施操作尚未授权。

本轮到文档交付停止；不安装UTM、不建VM/云资源、不操作主机网络、不启动Judge0、不commit/push/merge/reset/deploy，不开始M3。当前result_unverified、production/local-only及其他安全门槛原样保留。
