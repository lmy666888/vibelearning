# 2026-11-02 — M4.3 Platform Foundation

## Objective / gate

先验真实M4.2C.0，再建立跨学科共享契约，保留原Web。修改前实际763 Vitest、69三浏览器、903 Pytest通过（27skip/1deselect）；source审查和服务capabilities确认真实封禁有效，才开始M4.3。

## Implemented

原labs唯一源上的Subject Registry facade；纯domain数据/验证/interaction表、JSON Schema结构参考；旧评分/来源验证上的只读progress projection；Web导航与LearningLoop接线。生产3 subject/5概念，37实体投影，不增教育内容。两个非公开planned Philosophy/Psychology探针，只做catalog与advisory契约表达；无iOS、IELTS、课程或测量引擎。

## Files / architecture

修改4个旧文件，新增23个文件；精确清单和命令见[验收](../M43_TEST_AND_ACCEPTANCE.md)。旧IDs、storage版本、评分、引擎和安全门不变。新域无React/DOM/Store/网络；旧耦合留在Web adapter边界。没有依赖安装或新store。

## Actual verification so far

800 Vitest/49文件通过（新增37）；TypeScript/build通过；首轮完整三浏览器374 pass/31skip/0fail；backend903 pass/27skip/1deselect且Git元数据另1pass；science6实验704样本passed。最终稳定浏览器及官方视频结果将在验收封存，不把中断或未执行计通过。

## Findings / fixes

新E2E中文导航定位错误修正，不改旧断言；增强新validator的actual subject/activity评估资格，防未来advisory冒充deterministic；增强disabled Lab可用性投影并测试。一次进行中浏览器套件主动中断为282pass/18skip/2interrupted/103notrun，另起稳定全套，不当最终验收。

## Limitations / next priorities

schema没有独立第三方validator可用，未安装，当前测本地refs与TS语义decoder。未来fixture不是教师认证或可运行实验；specialized research requirements sidecar不等于通用测量模型。原Web的封闭Lab/knowledge联合、数据同步/账号/可信成绩、资源人工审核、iOS渲染等仍是后续边界。

建议先审核内容与首次诊断、补跨语言schema一致性；不自动启动新学科/iOS/Gemini。

## Preservation / Git

525原文件基线，预期4改、521不变；backend/shared旧配置/依赖/原测试/资源/CSP保留。HEAD f63a0e647a8d74239a5264b2e47b5f7d8cad2a78，无commit/push/merge/reset/clean/stash或部署。未读.env/key，无模型调用和动态搜索，预算0、Judge disabled。

## Final acceptance seal

最终稳定源码完整三浏览器374 passed、31 skipped、0 failed，共405（5.0m）；官方视频1 passed（10.1s），连续+5.019916秒、frames17→168、单iframe且卸载通过。最终800 Vitest、typecheck/build、backend903+另1 Git元数据、science6/704通过。原有环境skip不计通过，独立JSON Schema工具缺失标Not Executed。新增37单测和6浏览器案例纳入上述总数。

bundle同一gzip9比较：main+13922 bytes/gzip+3449，全部JS+15459/gzip+4008，CSS不变；未来probe内容/概念ID不在production JS。未声称速度收益。27文件manifest（4改/23新增）已核对，其他521基线文件未变，文档链接及常见secret模式检查通过，不是完整历史密钥扫描。最终仅关闭自有18047服务，用户服务保留；到此停止M4.3。
