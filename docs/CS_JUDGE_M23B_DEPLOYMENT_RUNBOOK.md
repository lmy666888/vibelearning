# M2.3B — Deployment and Operations Runbook (Not Executed)

日期2026-10-29。**所有AWS/部署步骤均是未来需明确批准的操作，不是执行记录。** 本次只生成本地文件与离线检查；禁止现在login/init account credentials、plan against AWS、apply/destroy、IAM/SG/DNS/billing变更或privileged service启动。

## Current readiness

M2.3A offline应用基础存在，stdio provider/API v2/身份/持久queue还未上线；production执行gate保留。Terraform/tofu/cdk/aws/tflint/checkov均未在PATH找到，未安装。IaC JSON格式可由本机Python检查，不代表Terraform fmt/validate通过。AMI、certificate、private endpoint、runtime version/language ID和credential路径均未知，没有示例假值。

## Safe checks allowed now

```sh
python3 -B scripts/check_judge_cloud_plan.py
python3 -B scripts/model_judge_cloud.py --assumptions deploy/aws-judge-m23b/planning/assumptions.json --output-dir /tmp/vibelearning-m23b-model
```

两者只读local配置/算术并可写指定local report，不接AWS、不运行学生source。当前完整app/mock tests和科学/AI offline检查见开发日志；不用live Gemini或用户Redis清库。

## IaC lifecycle — only after separate authorization

1. 用户确认region、实例/预算、网络、owner、账户权限；先批准只读账户/配额/AMI调查，不默认为apply批准。不向聊天索要key。安装Terraform/工具、AWS凭据配置也需明确许可，当前不做。
2. 核实official Terraform/AWS provider签名/checksum，生成lockfile，隔离TF_DATA_DIR；当前固定provider6.71.0只标版本不是审查。准备受保护remote state方案，应用role不能读Terraform state；本模板未创建state backend。禁止secret value放tfvars/state/user_data/outputs。
3. reviewed secret-free app/worker AMIs、架构/kernel、private key/bootstrap方案、安全测试设计完整后，填写真实AMI、invite CIDRs和owner。Terraform template examples默认false/count0，不是实账号配置。review only参数`approval_reference`只是记录引用，不是权限凭据。
4. 获准后才运行init/fmt/validate和account plan；review资源清单、意外IAM/NAT/公网、tags、ENIs/routes/data retention。没有plan review与新批准不apply；不得使用auto-approve。default false仍不意味着Terraform plan不会读账户/凭据，所以本次连plan也未运行。
5. apply仅创建已批准skeleton：2VM/2VPC/privatepeering/limitedSG/加密卷/backups/loggroup/app IAM。AMI boot与TLS/服务安装不在当前代码中，不能宣称apply后可用。worker先quarantine，不开放学生traffic。
6. 部署trusted frontend/backend固定image digest及reviewed版本；public HTTPS和invitation/user identity、明确CORS/Secure cookies/proxy trust；DB/Redis只app网络，quota Redis要求原AOF/noeviction策略。原compose绑定loopback，另经批准TLS ingress。不要开Vite开发服务器或public backend/Redis端口。
7. 完成独立review的private orchestrator/provider和durable queue；用真实provider controls discovery/catalog而非猜Python ID。M2.3A parser无需接触worker secrets，expected留app DB。原legacy provider不得因移动云端自动获批。
8. 通过已批准out-of-band方法provision worker TLS/private key/身份，证书与actual ENI/AMI/instance identity绑定；current assets无此方案，不允许临时放宽SG或把secret塞cloud-init。未解决则停在quarantine。
9. 实际health/catalog →固定trusted Python smoke →bad credential/invalid response/outage →独立sandbox隔离/limits →五题public/hidden正确错误测试 →多用户/取消/queue →真实browser →load。每一步记录Configured/Verified/Failed/Not tested；失败保留gate，不能改env强开。
10. 所有readiness/独立安全审查/预算/rollback通过后再请求**学生执行启用**；infra批准不自动包含启用、特权或付费Gemini评测。

## Discovery/configuration compatibility

- 当前`JUDGE0_*`只属于旧legacy adapter；不把TF输出privateIP拼成声称存在的Judge URL。未来control端口8443是设计预留，不是当前已安装服务；真实地址来自已验证部署manifest，不能让student指定endpoint。
- 区分公共前端API origin与worker private endpoint。学生永不接触Judge0/admin API。跨VM用mTLS/短期credentials、严格server/client identity、no redirects、bounded HTTP/body/deadline。secret rotation由可信orchestrator，不把expected/keys放worker环境。
- 未来language discovery查询真实catalog，记录selected ID和exact Python patch/hash及runtime image digest；版本变化使readiness/old leases失效。旧3.13 target不是云runtime存在的证据。
- public frontend Run/Submit shape尽量保留；新I/O语义必须明确problemVersion2和用户模板确认，旧draft/mode不自动改。保留Physics/AI/reference/i18n，队列需durable ownership/idempotency/attempt binding。
- planned queue age5s、job45s与约55s client margin；满/过期拒绝，poll/cancel不能复活旧attempt。worker故障标infra而非学生WA，保留幂等key避免double-billing，不自动无限重试。

## Startup / shutdown / rotation

启动检查：app `/api/live`与原`/api/ready`，Redis预算状态、versioned DB迁移兼容、private TLS endpoint/cert有效期、AMI/image/catalog/hash、no public worker/role/IMDS/DNS、case cleanup；真实Judge ready另外验证，不把application ready当executor ready。

停机：先关闭student admission，drain queue，按deadline取消/等待active cases并独立看worker回收；保存trusted job终态，再停worker/app。旧DELETE只能best-effort且queued/running可能不能删，不能当kill证明。停止EC2不释放EIP/EBS/backup或secret账单。不要销毁Redis预算以“清空状态”。

轮换：app secrets按原_FILE接口，stable session key分阶段替换；private control双证书窗口、更新allowlisted指纹/节点generation后撤旧证。worker替换应新身份新secret-free AMI，不能复用可疑disk/snapshot。IMDS/workerIAM仍不启用，如何安全bootstrap须先审查，不能自行加SSM role。

## Backup / recovery targets (proposed, not tested)

MVP data volume独立加密并prevent_destroy；app DB每日一致性backup至专属private S3 prefix，30day current/7day noncurrent retention，restore权限仅approved operator；Redis按AOF与isolated恢复演练保预算。worker临时source/input不进backup。当前无Judge DB schema/backup作业，IaC bucket不等于备份已工作。

邀请MVP暂定RPO24h/RTO4h，单AZ不承诺HA；必须在disposable restore测试实测后接受。跨region副本/managedDB multi-AZ是另行成本/权限审批，当前没有。

## Monitoring and incident response

7day日志仅safe aggregate，不录hidden/source/stdout/stderr/key。app上报readiness503、queue age/depth、active slots、timeout/OOM/pid/outputlimit、cancel cleanup、worker invalid reply/TLS失败、Redis/DB异常、AI预算。worker无CloudWatch身份，由controller拉取bounded metrics/health，不能为日志方便给学生node cloud role。观测/collector未实现，不能称monitoring active。

SLO候选：request errors>1%/5min、queue age>5s、OOM/cleanup failure任何一次、CPU长期>50%/15min、disk>70%、TLS/runtime integrity失疑触发operator处理；这是起始阈值，非benchmark成果。负载升高先reject/backpressure，不先无限扩容；maxworker1默认，不因DAU表自动改cap。

事件：停止admission→quarantine node→撤销身份→保留最小非敏感forensics metadata→冻结/重验可疑Verdicts→reviewed AMI替换→disposable isolation测试→人工恢复。Budget actual/forecast超过50/75/100%通知；预算更新有延迟，不是硬cap。AI与worker开关独立，local Physics/reference仍可用。

## Rollback / destroy (not executed)

应用rollback到上一个兼容immutable image/contract，保留原job revision与cookies，不能把v2stdout交旧decoder。基础设施先停止新admission，drain jobs，保留DB/AOF与必要data snapshot，替换worker而非放宽安全设置。

任何destroy需另行批准，先review destroy plan和data retention；**本模板backup bucket/data EBS有prevent_destroy，完整destroy会被阻止**。若用户明确要删除，先验证可恢复备份/法定保留，再review移除保护的专门变更；不要使用state rm或force_destroy绕过。释放EIP、ENIs/peering、IAM/logs及unusedvolumes须逐项对照Owner/Project标签，不能清理其他项目。保留的S3/EBS/IP/Secrets继续计费，rollback不等于账单归零。

## Measurable admission criteria

0 publicJudge入口；0workerIAM/IMDS/appsecret；全部隔离/limits有独立证据；M2.3A trusted-output/adversarial和真实五题测试通过；no hidden logs；ownership/持久state/queue/outage/cleanup通过；TLS/catalog/image/version绑定；实际load达目标rho/latency及budgetcap；operator runbook/restore演练通过并签署启用批准。当前这些runtime条件均未满足，Run/Submit保持禁用。
