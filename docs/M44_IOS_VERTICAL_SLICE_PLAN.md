# M4.4 — Future iOS Vertical Slice Plan

2026-11-02。**这是可审批的未来计划，不是iOS开发授权或发布就绪声明。** 没有Xcode/Swift工程、平台依赖、签名、Simulator、TestFlight、账号或API部署。这里不声称已核验当前Apple政策/部署最低版本；启动下一阶段时须对官方要求另核验。

## 选择：Math Derivatives / secant-derivative

0–3分：0缺失，1需显著补齐，2现有基础可用但需适配/审查，3有稳定实现及相关测试。等权只是透明工程取舍，非客观教学效果评分。资源人工认可为0这一共同短板不能被总分抵消。

|指标|Math derivatives|Physics uniform electric|CS saved successor|依据|
|---|---:|---:|---:|---|
|确定性模型和参考|3|3|3|Math解析斜率、qE/m、immutable trace均实测|
|双语内容与目标|2|2|2|各有目标/解释/原问题，但均缺独立人工教学批准|
|可移植实践|3|3|2|Math参数实践、Physics场强实践可本地；CS Python Worker不能直接搬native|
|targeted + transfer|3|3|3|各两原题与真实source-linked规则|
|人工批准资源|0|0|0|三者0条human-approved，不能包装成已审核|
|移动交互复杂度（分高更可控）|3|2|1|单函数曲线/两点优于粒子向量/时钟或指针/代码/多面板|
|移植范围可控性|2|2|1|Math先x²/x³和原导数目标；物理仍有相机/时钟；CS trace+编辑器风险较大|
|合计/21|16|15|12|先证明一条完整原生学习链，非复制全平台|

推荐导数首切片，不代表Math教学已完成人工验收。应先批准/修订目标与双语材料、原题版本和适合资源。没有批准视频时仍提供明确待审/暂无已批准资源的fallback；不要把未审视频称作正式课程教材。

## 首切片范围与12步旅程

1. 打开App：解释离线本地练习范围、无真实AI/正式考试，不强迫账号。
2. 选择Math：只显示真实被批准的首切片，其他学科不伪装available。
3. 打开secant-derivative：版本化双语目标、已有两类问题/练习和review状态。
4. 交互图形：先现有x²/a/h与必要x³ transfer，改变非零h；显示割线、切线、定义域/浮点限制；不解析任意表达式，不默认移植12函数族。
5. Ask locally：复用有限别名/主题选择与受审本地文本，参数快照只含白名单，不伪装生成式聊天。
6. 查看资源：仅批准/明确待审的原资源ID，对照人工审核政策；缺资源不阻断原实践。
7. 显式打开视频原页：优先系统安全浏览体验；无后台加载、下载、第三方脚本搜索。
8. 返回活动：恢复相同a/h、viewport，停止的视频不转换为学习完成证据。
9. 完成原实践：差商和导数区分，沿原题与条件，不新增隐性评分标准。
10. 原targeted + transfer再评估：保留来源、版本、重试和完成语义；无错误来源时不能虚造诊断，可先回原课程。
11. 查看进度：短期练习/再评估反馈，Completed不是掌握认证；无可信考试成绩。
12. 重启恢复：恢复版本匹配的本地练习与来源，临时请求/动画保持暂停；无效/未知数据保留并提示，不能回填虚假进度。

## 原生架构：SwiftUI为主

- **Presentation**：SwiftUI学习页、可访问原生控件与说明；render模型只读，不把UI state写成authority。
- **Domain**：独立Swift Double确定性函数/差商/解析导数；TS只作为参考实现，不能直接执行于Swift。先对6个 `m44-derivative-golden.json` 样例跑跨语言一致性，包括h=0、h<0和cusp；范围外的模型应明确unsupported。
- **Rendering**：原生Canvas/Path或等效原生绘制，独立坐标变换、裁剪、缩放、两点/斜率标示。为VoiceOver提供数值表述和非颜色信息，不把原SVG/DOM事件直接移植。
- **Content**：显式版本的离线英中内容包和治理过的reference；原subject/concept/activity IDs保持；资源链接在host验证后才导航。
- **State/Persistence**：实例workspace、原规则对齐的有界本地source evidence、可重建的progress；写入原子性、未知版本保留、导出/删除与冲突策略必须先设计。Web localStorage key不直接变成native数据库布局；当前snapshot只是derived resume hint。
- **Lifecycle**：后台时暂停绘制/取消未完成任务，前台不自动续发AI或认定视频看完；保存已批准字段，明确memory-only状态。
- **Security/Privacy**：客户端无key/密钥，无外部AI请求、动态搜索、源代码传输；不嵌入loopback Mock身份，不引入正式成绩authority；只记录必要、非原问句/答案的学习metadata。

|方案|收益|代价/限制|首切片取舍|
|---|---|---|---|
|原生图形+本地模型|离线、生命周期/可访问性、轻量交互更可控|需独立实现数值/触控和黄金测试|推荐，用现有单概念证明native能力|
|有限WKWebView复用|可作为特定受控内容/可视化过渡|脚本桥、导航、生命周期/可访问性、隐私和平台规则仍需审查|不把整个Web App塞进去，不作为默认sandbox|
|服务端确定性结果|可集中版本/未来可信评估|离线能力、延迟、身份/费用/可用性；不能承诺每帧网络计算|首切片非必要；未来正式成绩另议|

视频系统浏览器与WKWebView两者都需要后续平台政策/隐私/导航审查，不自动继承Web CSP。浏览器Pyodide不作为native首切片依赖，正式Judge仍关闭。

## 后端能力与缺口

离线本地首切片可不新增后端；远端目录/内容包签发、账户/tenant、学习事件幂等同步、服务端判分、授权AI gateway均不存在生产实现。需求和权威划分见 [Portable Contracts](M44_PORTABLE_CONTRACTS.md)。当前FastAPI Mock仅loopback，不能当公开移动服务。

## 下一阶段里程碑建议（须另审批）

1. 内容/隐私gate：人工审核首概念、原题、资源和年龄/使用场景；冻结版本与适用域。
2. 合约gate：用相同golden/session corpus验证Swift Codable/strict decoder；明确未知字段/版本和source删除策略。
3. 项目gate：审批Xcode工程、最低iOS版本、开发者签名/构建工具；本轮全部未执行。
4. 本地原生切片：单页曲线、白名单local tutor、原实践/两道原题、退出恢复，无AI/云/账户。
5. 设备gate：Simulators和真实设备测量触控、Dynamic Type、VoiceOver、旋转、内存/后台恢复和视频返回。
6. 发布gate：仅在单独批准后准备TestFlight/签名、隐私披露/数据清单、网络安全、崩溃报告方案与App Store材料；不等于本报告给予发布权限。

## 未来发布核对清单

|项目|下一阶段要核实|本轮状态|
|---|---|---|
|Xcode/deployment target|工具版本、支持设备/OS、签名、构建与依赖审查|未创建/未选择最终最低版本|
|Simulator / physical device|不同屏幕、前后台、低资源、数值goldens、资源返回|未执行|
|TestFlight|人员/权限、签名、发布/回滚、邀请范围|未执行，需单独批准|
|Privacy / permissions|采集最小化、儿童/教育使用范围、披露、删除/导出；非必要权限不申请|设计项，未宣称合规|
|Crash / telemetry|是否需要、供应商/字段/consent/保留期/成本；不能默认加SDK|未接入|
|Network security|允许源、证书/ATS策略、认证、重放/限流、无client secret|待评审，未改Web或主机配置|
|Accessibility / localization|VoiceOver数值替代、Dynamic Type、reduce motion、对比度、键盘/英中术语|待真机验收|
|App Store / video policy|以实施时官方规则核查内容、外链/播放器、隐私及review材料|尚未核验，不做现时政策承诺|

本计划到设计为止，iOS App尚未开始。
