# M2.2 — Trusted Verdict Design and Unresolved Result Provenance

日期2026-10-29；结论：**比较器在可信后端，但函数返回值来源未证明；学生执行保持硬阻断。**

## Existing implementation

`JudgeService`从服务端registry选择case；`ExecutionRequest`只含problem/source/input，无expected；hidden期望值留在后端。`ExecutionResult`是外部返回的不可信data与service状态。`comparator.compare`在FastAPI中执行：list/tree按expected sequence；min-heap按length＋multiset＋父<=子语义检查，接受多种合法heap布局。`aggregate`保留infrastructure error，禁止adapter直接赋予Accepted，所有预期case完成才能Accepted。此部分已有unit/mock测试。

但`serialization.py + harness.py.txt`作为同一Python脚本送入外部sandbox，`exec`学生源码之后继续在**同一解释器**读取、序列化返回值。OS sandbox可以隔离guest/host，不能把同一解释器的Python globals变为可信。

## Threat model / 可观测的代码攻击面

学生代码能导入sys，沿frame访问harness的globals（如`_data`、`serialize_list`）；可修改builtins、json、上下文管理器、类方法／对象属性与序列化函数，可直接os.write协议、os._exit伪装正常退出，或用可执行属性访问干扰对象遍历。对象／返回序列来自攻击者，不能在可信进程pickle/unpickle或调用其自定义属性。stdout/stderr/result file和退出0都不能证明某个函数真实返回了给定值。

现有真实测试中的示例：错误`reverseList`返回None，但通过frame替换`serialize_list`以输出反转input；独立后端只看到正确sequence，会可能授予Accepted。此为**静态可推导攻击路径；本次未执行恶意源码或宣称已实测利用成功**。攻击者计算出expected并不等于读取了服务端hidden expected，仍然违反当前函数式契约的return-origin保证。不要把“JSON没有verdict字段”描述为防止所有伪造。

## Newly implemented fail-closed boundary

生产`Judge0Adapter.result_extraction_verified=False`是代码层固定能力声明，无env、secret marker或remote JSON开关可改变。真实smoke仍可在基础设施独立获批后验证Python／protocol，但smoke成功只得`result_unverified`；`ready=false`、executionEnabled=false、health503，API Run/Submit503。前端中英文显示明确原因并保留draft。可信结果未解决前，单独设置`JUDGE_SANDBOX_VERIFIED=true`不能开放学生执行。

未来provider必须经过独立设计和审查才能实现该能力；本次没有创建一个“信任开关”或伪造一个安全provider。测试Probe明确为可信**Mock channel**来覆盖后续cache/lease/outage逻辑，不是可部署adapter，不能当验收证据。

## Trust flow / 必要而非充分条件

```mermaid
flowchart TD
  B[Trusted FastAPI: select input / keep expected] --> E[Adapter sends source plus input only]
  E --> S[Untrusted Python in independently restricted sandbox]
  S --> U[Untrusted serialized output / diagnostics]
  U --> P[Bounded parse; no eval / pickle]
  P --> G{Verified function-return extraction?}
  G -->|Current provider: no| X[Fail closed / no student admission]
  G -->|Future reviewed mechanism only| C[Trusted comparator outside sandbox]
  C --> A[Trusted aggregate / owner-scoped response]
```

实际实现是在admission前由provider能力拦截；图中parse后gate表示信任要求，不是新增运行路径。当前没有学生代码执行。

## Candidate mechanisms / 未实现、未证实

1. **程序I/O语义**：将整个Python程序的最终output视为答案，由外部比较器判断，承认学生可控制所有output。这是常见可用Judge信任模型，但不能证明`Solution`函数返回值；会改变当前function-style contract，**本任务不擅自切换**。
2. **受限语言／VM**：禁用反射和任意native extension，用可验证解释器／instrumentation产生不可被学生修改的返回事件；需要明确语言子集、兼容性及隔离模型。不能把AST/import denylist当成安全实现。
3. **解释器外return extraction**：经审查的native/runtime机制，可信extractor在独立权限域中读取不可由学生伪造的调用结果；须排除frame/monkeypatch、fd、文件、ptrace/shared memory等路径。单纯fork一个Python父进程接收学生JSON依然只收到攻击者数据，**不是解决方案**。

上面均为设计备选，没有代码冒充安全证明。当前public/hidden function题不开放；产品需决定是接受I/O契约还是投入受限runtime。隔离VM、安全网络和patching仍是独立门槛，不因result机制改进而省略。

## Problem contracts and edge matrix

| 题型 | 当前真实契约 | 检查／限制 |
|---|---|---|
| reverse-linked-list v1 | ListNode输入，返回有界ListNode链；比较value序列 | 空、单、多、重复、负数、64节点；serialize_list拒绝cycle、invalid node、oversize；**不要求原节点identity或原地重连**，新建合法节点可符合当前value契约 |
| tree-preorder/inorder/postorder v1 | compact level-order有界TreeNode输入，返回int list | empty/skew/repeated/depth16；严格int／len64；pre/in/post顺序。递归／迭代学生实现仅在未来真实环境验收，不把helper测试称为真实执行 |
| min-heap v1 | 返回与输入同长同multiset的min-heap array | 不要求某个固定heap排列；bool、wronglength/multiset、违反heap property拒绝 |

list/tree输入validation和trustedhelper unit验证的是后端数学／shape，不证明远端harness不可篡改。Python版本从真实catalog选择，可配置minor或exact patch；当前没有可报告的实际远端版本或language ID。

## Hidden tests and telemetry

hidden定义／expected保留在可信后端；学生必然可以看到其执行所需input，不能宣称input加密隐藏。submit结果不给case input/expected/actual/stdout/rawerror/source，owner-signed session隔离结果读取。控制面worker可能持有source/input，需配置禁用原文日志和retention清理；本次未核实worker日志。进程外server日志也不能泄漏hidden details。debugartifact仅使用syntheticcanary，不读取真实env或credentials。

## Verification and next actions

新Mock覆盖真实官方POST/empty-body契约、独立authn/authz、版本匹配、异常exit metadata、smoke通过仍禁止Run/Submit。当前回归结果见[开发日志](development/2026-10-29-judge-m22.md)。真实forgery、isolation和Accepted尚未执行。授权阻塞见[部署计划](CS_JUDGE_M22_DEPLOYMENT_PLAN.md#approval-checkpoint)。先确定产品信任语义，再实现与验证；本次不做M3。
