# M2.2 — Environment Capability Assessment

日期：2026-10-29，America/New_York。结论：**主机只读评估完成；专用执行环境不存在／未授权。** 本文不使用 M2.1 历史测试结果证明当前状态。

## Existing implementation / 当前代码基线

实际分支 `feat/release-hardening-scientific-qa`，实际 HEAD `f63a0e647a8d74239a5264b2e47b5f7d8cad2a78`。工作区已有大量 M1、M2、M2.1、国际化和其他未提交修改；本次开始保存338个非敏感文件的 SHA-256 基线到项目外临时目录，保留所有既有工作。未发现适用的 AGENTS.md。已阅读 M2.1 架构、安全验证、配置指引、开发日志及实际 adapter/readiness/harness/comparator/API/tests，未重建 Judge API 或改写物理引擎。

## Verified results / 实际只读发现

| 项目 | 观察值 | 检查 |
|---|---|---|
| 架构 | arm64 | `uname -m` |
| 系统 | macOS26.5.1，build25F80 | `sw_vers` |
| 内存 | 51,539,607,552 bytes =48GiB | `sysctl -n hw.memsize` |
| 逻辑CPU |18 | `sysctl -n hw.logicalcpu` |
| 硬件虚拟化能力标志 |1 | `sysctl -n kern.hv_support`，不代表已有专用VM |
| 数据卷空间 | 总926GiB，可用约783GiB | `df -h .`，APFS共享空间快照值 |
| Docker Desktop | 已安装且已有服务运行，4.88.1；Engine29.7.2 | `docker version`，本次没有启动Docker |
| Docker Linux guest | aarch64，内核7.0.12-linuxkit；约7.75GiB分配内存、18CPU | Docker info/version |
| OCI runtimes | runc / io.containerd.runc.v2；未配置runsc | 只读取 runtime名称，不视为隔离证明 |
| 容器 | 0个运行，6个既有退出容器 | `docker ps -a`，未启动／删除任何容器 |
| Docker contexts | default、desktop-linux | 仅名称，无私密端点信息 |
| 其他工具 | 未在PATH找到colima、limactl、utmctl、qemu-system-aarch64、prlctl、VBoxManage、virsh、multipass | `command -v` |
| 图形VM应用 | 常见/Applications位置未发现UTM、VirtualBox、Parallels、VMware Fusion | 只读目录存在性检查 |
| 常见VM数据目录 | ~/.lima、~/.colima、UTM默认Documents目录不存在 | 存在性检查，不扫描用户私人镜像 |
| Judge进程配置 | 当前工具进程未设置6个既有Judge开关／连接变量 | 仅输出存在性布尔值，未读取值 |

Docker Desktop自身包含Linux VM，但不是本任务独占、无共享的恶意代码执行节点。未找到可管理的专用Linux VM；这不等价于证明用户所有磁盘／远程机器上没有VM。

`backend/.env` 内容、私密鉴权文件、系统钥匙串和Docker凭据配置均未读取。故不能断言任何被忽略的私密文件中绝无配置；**没有已核实可用的私有Judge服务**，且用户在M2.1明确表示无可用服务。本次没有向未知地址发送请求、扫描网络或猜测语言ID。`.env`忽略且未跟踪的Git元数据检查通过。

## Newly implemented work / 新增评估资产

`deploy/judge-m22/deployment-plan.json`记录非执行方案与未知项（null）；`guest-preflight.py`仅读系统／固定Docker info，永远不返回安全合格。当前macOS运行该脚本退出2，linux=false、isolationVerified=false、studentExecutionAllowed=false；Linux Docker检查在macOS跳过。既有Docker命令证实其服务可达，不能把脚本的未检查项解释成Docker故障。

通过公开registry只读请求（无镜像拉取），核实 `judge0/judge0:1.13.1` 的manifest digest为 `sha256:6b5d6a66aa19a8e878a52ea3c6a560afc1086734d96e2885b561fd5c6018f082`，平台linux/amd64。此为兼容性参考，未进行镜像漏洞／依赖扫描，不批准运行。公开发行信息：UTM v5.0.8、gVisor release-20261026.0；未下载安装，不能宣称本机支持其组合。

## Unverified assumptions / 风险

宿主能力不代表QEMU emulation性能、guest cgroup兼容性、Judge0 worker安全或Python3.13存在。Judge0官方发布流程涉及Linux guest配置，官方Compose给server与workers privileged权限。专用VM可限制部分逃逸影响，guest仍视为可能完全沦陷，不能与应用或真实密钥混用。现有函数式harness的返回值来源也未解决；仅创建VM无法解除该风险。

## Authorization blockers / Next actions

未授权安装VM管理器、创建／启动VM、guest特权worker、主机网络／防火墙修改或云资源。完成独立代码／文档／Mock验证后在[精确审批检查点](CS_JUDGE_M22_DEPLOYMENT_PLAN.md#approval-checkpoint)停下。先审批专用VM评估阶段；镜像、guest特权与网络实施仍需下一轮具体审查，不自动包含在VM批准内。
