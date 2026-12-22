# M2.3B.1 — 邀请制 MVP 离线成本复核

日期2026-10-29，USD，730小时/月，Linux On-Demand/shared tenancy规划。**不是 AWS 实时报价、账户估价或费用承诺。未登录、未创建任何资源。** 新数据在 `deploy/aws-judge-m23b/planning/public-feasibility/`；原M2.3B assumptions/CSV保持历史值，不默默覆盖。

## 单价证据等级

| 项目 | 本轮采用 | 证据／限制 |
|---|---:|---|
| t3.medium | $0.0418/h | [官方T3页面](https://aws.amazon.com/ec2/instance-types/t3/)当前可读表注明Linux/us-east-1；旧模型0.0416。是页面显示值，未取得最终SKU报价，部署前重核 |
| c7i.large / xlarge | $0.08925 / $0.1785/h | 保留原规划单价；[EC2定价入口](https://aws.amazon.com/ec2/pricing/on-demand/)动态具体表未提取成功，**未核实本日SKU价格**，不能称当前报价 |
| EBS gp3 | $0.08/GB-month | [官方示例](https://aws.amazon.com/ebs/pricing/)使用该单价，不单独证明us-east-1当日价；未额外配置IOPS/吞吐 |
| public IPv4 | $0.005/IP-hour | [官方明确费率](https://aws.amazon.com/vpc/pricing/)，闲置和使用中均收费 |
| snapshots / S3 | $0.05 / $0.023/GB-month | 规划输入；快照按实际增量存储、S3按版本保留累积；本轮未取得实时regional SKU |
| CloudWatch | ingest0.50/GB，storage0.03/GB-month | 保守规划输入；7天retention下仍按5GB-month预留；不是实测日志量或精确压缩后存储 |
| Secrets Manager | $0.40/secret-month，$0.05/10k calls | [官方示例](https://aws.amazon.com/secrets-manager/pricing/)支持，8个秘密/10k调用仅假设，不读取真实秘密 |
| DNS | hosted zone0.50/mo＋0.40/million query | 规划输入；100k query/mo，未购买域名或创建zone |
| Internet egress | $0.09/GB | 规划费率，对25GB全部计价；公开[聚合100GB/月免费规则](https://aws.amazon.com/ec2/pricing/on-demand/)存在，但账户余量未知 |
| NAT | $0.045/h＋$0.045/GB | [官方VPC页面](https://aws.amazon.com/vpc/pricing/)Ohio示例，不冒充本日us-east-1实价；另加public IPv4及可能的跨AZ费 |
| 跨AZ | 每EC2端点 $0.01/GB | 离线敏感性单价，部署前核region目录；同物理AZ的peering流量公开规则为免费 |

不抵扣新账户Free Tier credits、Savings Plans/RI/Spot折扣，也不声称此账户可用免费套餐。CPU credits=standard；若未来切Unlimited要另算surplus fees，不能沿用当前总额。

## 基础情景逐项核算（1 app + 1 worker，全天）

| 项目 | 数量／计算 | USD/月估算 |
|---|---|---:|
| Application EC2 | 730 × 0.0418 | 30.5140 |
| Worker EC2 | 730 × 0.08925 | 65.1525 |
| gp3 | (30 root + 20 data + 60 worker root) GB × 0.08 | 8.8000 |
| app EIP IPv4 | 1 × 730 × 0.005 | 3.6500 |
| VPC/subnet/SG/IGW/同AZpeering增量 | 无NAT/TGW/ALB/PrivateLink；不另外收费的基础网络对象 | 0 |
| CloudWatch | 5GB ingest ×0.50 + 5GB-month storage×0.03 | 2.6500 |
| EBS snapshots | 20GB stored ×0.05 | 1.0000 |
| S3 backup | 10GB stored ×0.023 | 0.2300 |
| S3请求 | 独立微小用量预留，未视为免费 | 0.0100 |
| Secrets | 8 ×0.40 + 10k retrieval ×0.05 | 3.2500 |
| DNS | 1zone0.50 +100k query0.04 | 0.5400 |
| Internet output | 25GB ×0.09；不抵账户免费余量 | 2.2500 |
| 托管DB/Redis | 0：仅假定自托管并使用已列EC2/EBS | 0增量云账单，**不是零资源/运维成本，也不是已实现** |
| **合计（AI另计）** | | **118.0465 ≈118.05** |

固定/预配约111.8165，用量/备份预留约6.23。与历史117.8905差0.1560：T3页面新规划输入增加0.1460，S3请求预留增加0.0100。旧模型未错算，此次修改输入与覆盖项，不冒充AWS价格调整通知。

数据库位置、Redis持久化和HA尚未落地；如需RDS/ElastiCache，必须按engine/instance/storage/backups/Multi-AZ/IO/transfer另报完整SKU。不能把“自托管零增量收费”当作已满足生产数据可靠性。Judge0私有控制数据不应直接连接应用机数据库而绕过现有8443边界。

## 拓扑和容量敏感性

| 情景 | 相对基础增量 | 总USD/月估算 | 说明 |
|---|---:|---:|---|
| 单VPC、独立subnets/SG、同AZ | 0 | 118.05 | DNS处理另设计；不是现有模板的新部署模式 |
| 双VPC、私有peering、同AZ（候选） | 0 | 118.05 | 独立VPC不要求NAT；没有固定peering月费 |
| 双VPC跨AZ，总共20GB线上流量 | 0.40 | 118.45 | 假设A→B10GB、B→A10GB；每GB在两EC2端点各0.01，不再把20GB翻倍一次 |
| 可选单AZ NAT，处理20GB | 37.40 | 155.45 | 730×0.045+730×0.005+20×0.045；非必需/未批准；internet egress已在基础列，跨AZ另算 |
| Worker改c7i.xlarge/8GiB | 65.1525 | 183.20 | 单价与大小预案未经新批准；EBS不变；先有内存测试证据 |
| 账户尚余25GB免费out额度时 | −2.25 | 115.80 | 仅条件情景，不能承诺账户实账 |
| 两EC2仅运行40小时/月 | — | 23.52 | EBS110GB/EIP/秘密/DNS/备份仍按全月保留；dev logs1GB、egress3GB；不是shutdown就零费用 |

[官方peering计费](https://docs.aws.amazon.com/vpc/latest/peering/what-is-vpc-peering.html)确认同AZ免费、跨AZ/region收费；不能把文档中的regional支持当实际AZ容量。

额外可能收费且**未含入118.05**：Gemini、域名注册、税/support、KMS CMK与调用、镜像构建与AMI snapshots/ECR存储和扫描、跨区备份、worker取证日志与Flow Logs、Logs Insights、CloudTrail超出免费管理事件部分、CloudWatch额外指标/alarms、S3超假设请求/版本/恢复、extra gp3 IOPS/throughput、DNS Firewall/WAF、ALB/LCU及其public IPs、PrivateLink/endpoints、NAT超额及跨AZ、RDS/Redis。服务选定前不得将这些成本认定为0；本模板没有创建这些服务或预算。

## 预算建议与审批边界

候选4GiB方案：AWS预算建议 **$150/月**，AI另 **$25/月**，合计建议 **$175/月**，不含税/域名等。4GiB若失败，8GiB预案建议AWS **$225/月**＋AI25，合计 **$250/月**；需要另批规格和预算，不能在现批准下自动升级。所有数值是规划资金预留，不是硬封顶或已批准支出。AWS Budgets告警有延迟，未创建告警/停止策略。[预算限制](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html)。

停止实例后仍需核查EBS、快照/S3版本、EIP、secret、日志、域名和托管网络对象。保留数据与EIP有持续账单；本次没有执行删除，未来清理必须先审批和恢复验证。

## 复算方法

新 assumptions 是原模型的独立snapshot，只将T3输入改为0.0418。用已有 `scripts/model_judge_cloud.py --assumptions deploy/aws-judge-m23b/planning/public-feasibility/assumptions.json --output-dir <项目外临时目录>` 可重算四情景；新costs.csv仅保留invitation情景，并另外加入S3请求0.01预留，因此旧生成器TOTAL比新CSV少0.01。topology-costs.csv按上表公式计算；不执行AWS调用。两CSV均是静态分析交付物，不是Terraform输入、资源批准或实测容量。
