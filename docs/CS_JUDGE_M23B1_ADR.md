# ADR — M2.3B.1 邀请制 Judge 的网络隔离候选

日期2026-10-29。状态：**Proposed / conditional；仅完成公开核验，未批准部署**。本决策补充而不宣称已实现 M2.3B 架构。Region us-east-1、app t3.medium、worker c7i.large仅暂定候选。

## 背景与边界

不可信 Python 程序应只产生候选输出，由可信后端比较并生成verdict。Worker失陷不能获得应用秘密、AWS身份或直接写可信判题结果。VPC/SG提供网络边界，不能证明容器、kernel或控制器安全，也不能阻止通过允许的响应通道返回恶意数据。

## 两种方案

| 维度 | 单VPC，独立subnet/route table/SG | 双VPC，同region peering |
|---|---|---|
| EC2隔离 | app与worker独立EC2；不共享应用guest | 同左；不是独立AWS账户或专用物理硬件 |
| 路由 | VPC local路由天然覆盖其CIDR；独立subnet不能天然阻止东西向 | Worker只有controller私网/32 peering回程；不同VPC无天然local互通 |
| SG | app→worker8443，worker空主动egress；SG必须正确维护 | 同region peer SG引用可用；peering/routes/SG均需正确；stateful返回仍放行 |
| Amazon DNS | 同VPC共用enableDnsSupport，通常app需要开启；SG不能封锁Resolver | 可以仅workerVPC关闭DNS支持；有利于缩小DNS外传面，仍须实测DNS/IPv6/其他link-local流量 |
| 公网/更新 | worker无publicIP/defaultinternetroute；安全离线供应仍难 | 同左；peering不能借用app的IGW/NAT实现穿透；不因双VPC必须加NAT |
| IAM/IMDS | worker无role、IMDS关闭；app身份隔离另管 | 同左；worker被root控制后的AWS网络边界仍需对抗验证 |
| 维护 | 资源少，单一CIDR规划；SG误配可能扩大同VPC可达面 | 多一VPC/route/peering；/32替换协调、无DNS证书SAN/身份方案更复杂 |
| 同物理AZ费用 | VPC/subnet/SG无额外本模型月费，私网同AZ传输按免费规则 | peering创建无收费，同AZ传输免费；基础总额与单VPC相同 |
| 跨AZ | 两EC2端点流量费用需计入 | 同样计入；不是只有双VPC有跨AZ费用 |
| 高可用 | 同AZ单节点方案无HA | 同左；多VPC不等于HA |

依据：[Peering计费](https://docs.aws.amazon.com/vpc/latest/peering/what-is-vpc-peering.html)、[peering限制与SG](https://docs.aws.amazon.com/vpc/latest/peering/vpc-peering-basics.html)、[SG的DNS例外](https://docs.aws.amazon.com/vpc/latest/userguide/security-group-rules.html)、[VPC级DNS属性](https://docs.aws.amazon.com/vpc/latest/userguide/AmazonDNS-concepts.html)。费用数量和情景见成本报告，均非账户报价。

## 候选决策

**保留当前双VPC候选，后续须审批。** 主要理由是可独立关闭worker VPC DNS、缩窄跨边界路由，并沿用已有模板；不是因为单VPC不可安全设计，也不是因为双VPC提供已验收的沙箱。相同AZ下不需要为此新增NAT或TransitGateway收费。若改用单VPC，必须明确Resolver处理及其额外策略/费用，重新审查，不能只删一组资源。

8443仅拟议mTLS控制服务，2358原始Judge0 admin从不公网暴露。保留应用443 invite CIDRs与未来身份认证两层控制。SG默认出站移除和独立rule管理须先解决TF-01；不把现模板当可直接apply的配置。无ingress开放到worker SSH/DB/Redis。必须单独完成证书发放/吊销、无网镜像供应和worker日志取回方案。

```mermaid
flowchart LR
  U[受邀用户] -->|拟议 HTTPS 443 + 身份校验| A
  subgraph AV[候选 App VPC / DNS开启]
    A[独立应用 EC2 t3.medium\n可信后端与 comparator]
  end
  subgraph WV[候选 Worker VPC / DNS关闭]
    W[独立 c7i.large\n拟议 mTLS controller / Judge0]
    S[不可信 Python sandbox\n尚未安全验收]
    W --> S
  end
  A -->|peering 私网 /32 + SG / 8443| W
  W -->|有界 stdout + 可信控制元数据| A
  A -->|应用身份限权| L[日志 / 私有备份 / 指定秘密]
  X[当前执行阻断 result_unverified] -.-> A
```

图中网络/云服务均为候选，不是已部署系统；mTLS/stdin-stdout cloud provider尚未实现。判题输出始终不可信；controller观察可信性须另审，不能让student自己声明timeout/exit/verdict。

## 改变决策的条件

若真实AMI不能支持经审查的cgroup、4GiB不足、所需privileged权限无法接受、无网bootstrap无法安全落地、账户限制不允许或独立安全测试失败，应暂停并重新选运行时/规格/网络。不得通过解除result_unverified或改环境变量推进。8GiB、跨AZ、NAT、托管DB、多账户隔离均是新的具体审批项，无自动升级。
