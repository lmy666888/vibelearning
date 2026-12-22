# M2.3B — Cost and Capacity Model

日期2026-10-29；region **暂定us-east-1**，USD。**所有容量是规划假设、不是benchmark；所有金额是按假设算术估算、不是已核实当前报价或账单。** 未访问AWS账户／pricing authenticated API，未花费费用。公开EC2 current price-map两种URL请求失败；不以第三方价格站代替官方当前报价。

## Reproducible assets

`deploy/aws-judge-m23b/planning/assumptions.json`保存数值、来源、置信范围与scenario；`capacity.csv`16行（4种规格×4个DAU）、`costs.csv`分固定/usage/total。现有Python可离线重算：

```sh
python3 -B scripts/model_judge_cloud.py --assumptions deploy/aws-judge-m23b/planning/assumptions.json --output-dir /tmp/vibelearning-m23b-model
```

不读取AWS配置、不做SDK/网络调用。CSV不含公式注入前缀；模型公式在代码和下文公开。冻结rates必须在审批前重新使用[官方Calculator](https://calculator.aws/)或AWS Price List查询核价（此时需要另行批准account access，不能现在运行AWS CLI）。

## Rate assumptions / evidence

- 730h/month、Linux x86 on-demand、无Savings Plan/Spot/free-tier/credit抵扣、无税/support。EC2假设$/h：t3.medium .0416、c7i.large .08925、c7i.xlarge .1785、m7i.large .1008、m7i.xlarge .2016、c7i.2xlarge .357。AWS官方T3指南与instance-selector示例可支持基线，**不证明这些是当前所有区域报价**。
- gp3假设$.08/GiB-month，包含baseline IOPS/throughput，不配置paid extra；snapshot $.05/GiB-month、S3 $.023/GiB-month、logs $.50 ingested GB＋$.03 stored GB-month、secret $.40/secret-month＋$.05/10k calls、DNS zone $.50/month＋$.40/million queries、egress $.09/GB。上述是模型估算，具体unit/region/tier需re-quote。
- 官方IPv4页面直接显示$.005/address-hour；模型保留EIP每月730h，停机也不默认释放。CloudFront/ALB/NAT/Fargate模型有独立假设，见JSON：ALB .0225/h＋.008/LCU-h；NAT .045/h＋.045/GB；Fargate x86 .04048/vCPU-h＋.004445/GiB-h。没有把dynamic页面无法提取的数值伪称本次已逐项核实。

## Four scenarios (external AI excluded)

| 场景 | 假设规模 | 算术月估算 | 风险/说明 |
|---|---|---:|---|
| Always-on invitation MVP | 1×t3.medium app＋1×c7i.large worker，730h | **约$117.89** | 单AZ/非HA；app+worker compute约$95.52，另计storage/IP/secret/usage |
| Development 40h/month | 同两台，40h；保留volumes/EIP/secret | **约$23.50** | 停机不等于零费用；EBS110GiB和IPv4仍计整月 |
| Small public Beta | app m7i.large＋2×c7i.xlarge，ALB/NAT，managed DB$40/Redis$20 allowance | **约$494.23** | managed DB/Redis为budget allowance，不是实例报价或已实现集成；单app仍非HA |
| Future 1000DAU | 2×Fargate(2vCPU/4GiB)＋6×c7i.2xlarge，2NAT，DB$150/Redis$50 allowance | **约$2113.31** | 24个假设slots；需durable multi-AZ系统，超出MVP IaC默认max=1，不是自动扩容授权 |

MVP provisioning/scheduled subtotal约$111.67，其余约$6.22是usage假设；精确逐项见CSV。MVP EBS为app root30＋data20＋worker root60=110GiB；其余假设包括5GB日志、20GBsnapshot、10GB S3 backup、8个secret sets、100k DNS请求和25GB egress。当前MVP不部署CDN/ALB/NAT，CDN列为0，静态资产由app入口提供；public Beta及future才估CDN transfer/request。

DB/Redis在MVP同可信app EC2运行，incremental软件账单设0，不代表没有RAM/CPU、持久化和维护成本。实际app尚无Judge durable database schema。S3 versioning/lifecycle和EBS protection可能保留数据而继续收费。8个secret sets是预留账单假设，不包含任何真实值，也不是已创建secret。

未包括domain购买、税/support、WAF/Shield Advanced、DNS Firewall、超baseline gp3性能、额外cross-AZ/region流量、镜像构建/扫描/审查工时。前两项需取得实际域名/费用策略；同AZ peering traffic暂按0额外传输，跨AZ必须重算。ALB public IPv4、NAT IPv4和gateway processing均在未来模型中分别计，不因private service而忽略。

## External AI: separate category

不假定Free tier永久可用。实际Gemini价格/eligible model/quota本次未查账户、未发live请求。按`input_tokens/1e6 × current_input_price + output_tokens/1e6 × current_output_price`另算；例如10DAU×5calls/day×30day×(1000in/500out)＝1.5M in/0.75M out，**不套用未核实单价**。当前AI治理估价与provider实际账单不同，保留原kill switch和quota，建议独立$25/month envelope。免费额度不从AWS模型扣除。

## Worker capacity assumptions (not safe-capacity proof)

每active job同一时间只执行一个case，按1logical vCPU与.25GiB sandbox reservation规划（实际API请求64MiB不等于完整worker内存占用）。OS .5GiB，Judge control plane/DB/Redis暂估1.5GiB；另保留margin，**包括什么服务必须由最终runtime设计核实**。2vCPU/4GiB可能不足，若control实测超过预算，升级4vCPU/8GiB并重审批，不能超配。

| Shape | OS/control/margin GiB | 假设起步slots | 待排队数 | 服务时间3/6/15s理论吞吐 jobs/min |
|---|---:|---:|---:|---|
| c7i.large 2vCPU/4GiB | 2.5 | 1 | 2 | 20 /10 /4 |
| c7i.xlarge 4vCPU/8GiB | 3 | 2 | 4 | 40 /20 /8 |
| m7i.xlarge 4vCPU/16GiB | 4 | 2 | 4 | 40 /20 /8 |
| c7i.2xlarge 8vCPU/16GiB | 4 | 4 | 8 | 80 /40 /16 |

这些不是允许放开旧2-job governance的指令；新queue、slot参数尚未实现。VM全局CPU/RAM/tempdisk保护、每case limits和并发治理需同时验证。更多RAM不自动增加CPU吞吐；T3 credit、SMT争用、cold start与Judge0复杂control plane都可能显著降低吞吐。

## DAU, visitors and execution demand

假设每DAU每天10Run＋2Submit；peak hour占20% daily jobs，peak-minute再乘3 burst；每visitor session10min。Run mean3s/p95假设9s；Submit mean15s/p95假设40s；mixed mean=(10×3+2×15)/12=5s。**不能平均p95来得到aggregate p95**，aggregate尚未知。

`jobs_min_peak=DAU×12×.2/60×3`；concurrent website visitors约`ceil(DAU×.2×10/60)`；Run/Submit inflight分别按Little's Law `lambda_type×service_mean/60`估需求，不是已admitted worker并发。

| DAU | Visitors同时在线估计 | Jobs/day | Peak jobs/min | Run inflight /Submit inflight需求 | 单slot rho / M/M/1均值等候参考 |
|---|---:|---:|---:|---|---|
| 10 | 1 | 120 |1.2 | .05 /.05 | .10 / .56s |
| 50 | 2 | 600 |6 | .25 /.25 | .50 / 5s |
| 200 | 7 |2400 |24 |1 /1 |2.0 /UNSTABLE |
| 1000 |34 |12000 |120 |5 /5 |10.0 /UNSTABLE |

CSV还对每种worker shape重复这些DAU，给每slot的不同duration吞吐。目标rho≤.5是规划margin，非实测可用性。当前Judge global100/day、20/session/day、2active且production blocked，**连10DAU×12=120也超当前global quota**；模型是未admitted需求，必须先审查预算/防滥用政策，绝不为通过测试修改quota。

## Queue and waiting formulas

理论μ=60/mean_service_s jobs/min/slot；rho=lambda/(slots×μ)。M/M/c参考使用Erlang-C：a=lambda×mean/60，P0=[sum(a^k/k!, k=0..c−1)+a^c/(c!×(1−rho))]^-1，Pwait=a^c/(c!×(1−rho))×P0，Wq=Pwait×mean/(c−a)。rho≥1标UNSTABLE，不给虚假有限等待值。

此模型假设Poisson/exponential、无限队列；实际拟议queue有长度上限与5s age TTL，不能把理论Wq当p95 SLA。job deadline45s＋queue至多5s＋HTTP/poll margin5s用来保持现有约55s UI deadline；超queue TTL/满队列拒绝或取消，不默默等90s。12case长任务仍可能超job deadline，实际test套件耗时需bench。当前代码没有这个distributed queue，本次只准备模型。

## Budget recommendation (not created)

建议邀请MVP AWS预算$150/month、external AI$25、合计$175；AWS actual/forecast 50%/75%/100%报警，日均异常spend阈值待基线核实。预算报警不是硬cap，[AWS说明更新可能延迟](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html)。operator应暂停admission/停止新worker，保护数据；不能靠alarm确保绝不超支。本次没有创建Budgets/SNS/IAM deny策略或账户变更。

## Official re-quote sources

[EC2](https://aws.amazon.com/ec2/pricing/on-demand/)、[T3参考](https://docs.aws.amazon.com/prescriptive-guidance/latest/optimize-costs-microsoft-workloads/right-size-selection.html)、[gp3](https://aws.amazon.com/ebs/volume-types/)、[IPv4/NAT](https://aws.amazon.com/vpc/pricing/)、[Fargate](https://aws.amazon.com/fargate/pricing/)、[ALB](https://aws.amazon.com/elasticloadbalancing/pricing/)、[CloudWatch](https://aws.amazon.com/cloudwatch/pricing/)、[Secrets](https://aws.amazon.com/secrets-manager/pricing/)、[Route53](https://aws.amazon.com/route53/pricing/)、[CloudFront](https://aws.amazon.com/cloudfront/pricing/)、[RDS](https://aws.amazon.com/rds/pricing/)。
