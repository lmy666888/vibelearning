# M4.9 Gate A — Platform capability audit

2026-11-04。基线 `15e4d81d4f7a3a9cc4b9f479b86228ae5969e409`，其父实现 `d4228cd58f89ef5a3b6d5256397fe59158625a97`，再前为 `91ff96c2a83bc259aa1408da472c158898c9061b`。分支 feat/release-hardening-scientific-qa。已检查三者之间源码和文档提交；无其他介入提交。工作树只有原14张历史截图，递归SHA基线记录于 /tmp/m49-baseline-hashes.json；不纳入提交。

本表是**实施前**审计，不因后续设计存在就把功能标成完成。已阅读M44学习旅程、M46孪生/Context架构、M48验收/安全边界、M471旅程修复及最近Physics/CS推荐交付记录，并对照实际组件、契约和测试。

## 真实能力矩阵

Fully implemented仅指该单项本地能力，不表示整门课程、生产系统或真实AI已完成。

| Lab / 活动 | 模型/交互 | 预测/练习 | 七阶段与完成 | 分析/视频 | Context/持久化 | 分类与证据 |
|---|---|---|---|---|---|---|
| Math functions / derivatives / integrals | 已有函数图、解析/数值模型、拖动/键盘 | 固定选项+原数值练习，确定性检查 | 原Journey七阶段、条件门槛、完成/刷新 | 原5规则中的3条、严格语言目录 | 原Math state、原progress、补充records、Tutor | 本地完整；真实Gemini禁用 |
| Math unit-circle | 原三角函数模型、角度滑块、SVG投影 | 原符号题 | 没有独立七阶段进度 | 共享loop，暂无视频 | Context，模型参数不持久化 | Partially implemented |
| Math surfaces | 原3曲面、偏导/梯度/切平面、3D及fallback | 当前偏导数练习 | 有观察、practice、参与回顾，无七阶段推进 | 空资源+共享loop/review | 有界workspace/records/Context | Partially implemented |
| Math vectors / probability | 矩阵点积、统计/伯努利模型 | 当前数值练习 | 同上 | 同上 | 有界workspace/Context | Partially implemented |
| Physics uniform-electric-field | 原电场科学引擎、参数/播放/观察 | −2nC/1mg/200N/C固定题与加倍理解 | 既有完整Journey | 原误区规则；EN目录视频；CN空 | 参数与固定题分离，原progress/Context | 本地完整课程；当前旧Journey错误地仍随其他实验显示 |
| Physics lorentz-force-2d | Boris/Cayley、E/B、方向与能量约束 | 无离线固定课程题 | 只有原AI课合约/步骤，不是完整离线七阶段 | 无Context活动/资源映射 | 原workspace/科学context v2 | 模型Fully implemented；课程Partially implemented |
| Physics multi-zone-em | 区域几何、半开边界、场叠加、轨迹 | 同上 | 同上 | 同上 | 原workspace | 同上 |
| Physics double-slit-interference | Fraunhofer强度、固定seed事件、条纹 | 同上 | 同上 | 同上 | 原workspace | 同上 |
| Physics kepler-orbital-mechanics | Kepler方程、解析轨道、守恒观测 | 同上 | 同上 | 同上 | 原workspace | 同上 |
| Physics momentum-collisions | 连续碰撞时刻、恢复系数、动量/能量 | 同上 | 同上 | 同上 | 原workspace | 同上 |
| Physics harmonic-motion | 原无阻尼胡克解析模型/控制 | 加速度符号练习 | 未形成七阶段 | 新分析入口；两种语言视频均空 | Context/records，模型参数未持久化 | Partially implemented |
| CS reverse-linked-list | 原冻结reference trace、编辑器、浏览器练习 | 原checkpoint和公开样例检查 | 原Journey完整；实际Python只在Chromium支持 | saved-successor与EN视频 | 原CS独立workspace/progress/drafts | 本地完整（browser practice有环境限制） |
| CS binary-tree-traversal / min-heap | 原树遍历3序、堆trace/inspectors | 原算法checkpoint，不是自身完整课程 | 旧CSJourney仍指向reverse链表 | 没有专门Context课程 | 原CS输入/回放/草稿 | 模型完整，课程部分 |
| CS quick-sort / heap-sort / binary-search / bst / hash-table | Twin五种原确定性trace，参数/seek/硬件/flow | 下一operation预测 | 引导步骤列表+loop，无七阶段practice/completion owner | 共用分析，EN每算法1条+部分硬件缓存资料；CN空 | Twin本地input/index，Context、records | Partially implemented |
| CS Digital Twin硬件 | 实际Three WebGL、相机、爆炸、选择、flow、fallback | 参考算法预测；非硬件课程 | 无独立七阶段 | RAM/cache资源匹配，非遥测 | 同一trace/step驱动所有视图 | 真实交互原型；几何较简单，缺GPU/物理逻辑视图 |
| ML gradient-descent | 已存在回归/bowl/saddle/wave、解析梯度、η/iteration/path/loss | 实际下一θ练习 | 非七阶段；只有local participation review | 原loop，空视频 | bounded persisted workspace/Context/records | Partially implemented，不是仅规划 |
| ML neural-network | 已有2→2→1、9参数、forward/backward/update、神经元/连接 | ∂L/∂bo数值练习 | 同上 | 同上 | persisted weights/phase/updates、Context | 模型与交互完整，课程部分 |
| OS syscall / VM / scheduling / boot | 没有执行教学模型 | 无 | 无 | 无 | 无 | Not implemented |
| C++/Java lifetime/JVM/GC | 没有执行教学模型 | 无 | 无 | 无 | 无 | Not implemented |
| GPU transfer/physical assembly | 现有硬件没有GPU，不得说算法GPU运行 | 无 | 无 | 无 | 无 | Not implemented |
| AI Gateway | 已有严格Context、Origin/CSRF/consent/cancel与有界请求 | 不授予测评权 | 无自主推进 | 本地规则；HTTP Mock主动调用 | 无无限聊天记忆 | Mock only / 真实Provider Disabled；新真实调用需另批 |
| 正式Judge、发布/外部搜索 | 现有result_unverified与disabled provider | 不授予Accepted | 无 | 不生成URL | 保留既有安全边界 | Disabled / Blocked by external approval |

实际实现活动为24种：Math7、Physics7、CS8、ML2；当前platform domain catalog只覆盖原5主题+5扩展主题，遗漏的活动不能因renderer存在就当作已注册课程。当前17种LearningContext活动与课程目录也不完全对齐。

## 本轮实际浏览器核验

命令（frontend cwd）：`playwright test m471-journey.spec.ts m471-expansion.spec.ts physics-cs-videos.spec.ts platform.spec.ts --project=chromium --output=/tmp/m49-gate-a-browser`。

结果：**19 passed / 2 skipped / 0 failed，18.8秒**。包括原Math导数七阶段中英真实数值/纠错/完成/恢复、ML梯度及神经网络实际交互、Physics/CS分析/资源/返回、电场与Lorentz真实参数/renderer/科学proposal测试。2项需要显式隔离Mock backend，本次基线未启用故跳过。WebGL fallback测试刻意触发的console错误不算实际3D成功；有对应非WebGL可用断言。未声称本次已在UI逐课完成其他尚无Journey的活动。

原Science/算法单元测试存在但GateA未重跑全套；前轮1192/1032/539是历史数字，不当作本轮基线执行。后续逐Gate核验，再统一全量回归。

## 架构优先级与约束

1. 保留原五课进度/evidence/reassessment ID和评分owner；新活动使用版本化的formative适配，不得制造旧误区/再评估资格。
2. 在现有platform catalog上投影统一课程声明，不建四个独立catalog或资源系统。一个新七阶段控制器用于扩展活动，原五课由兼容适配保留；门槛显式、reset限选中课程。
3. 先接已有六科学引擎+SHM的真正模型/参数/观察；无新科学engine，无放松容差。
4. 再接Math拓展、现有ML、CS参考算法；不以课程卡壳作为交付。
5. Twin物理升级仅用已批准Three程序化本地几何，明确generic/non-scale、物理vs逻辑；不下载外部资产或新增依赖。
6. OS/C++/Java/GPU为纯数据、确定性、有界教学情景，不执行宿主命令、学生代码或系统调用。新Context注册必须前后端同步，严格closed IDs，不增AI操作权限。
7. 视频只复用原12条目录和资格规则，未核验专题保持空态；不新造来源或审核。没有真实Provider授权，不重试Gemini。

GateA通过：有源码清单和实际浏览器证据，允许进入共享Journey基础。此文件保留实施前状态，最终变化与尚缺能力将在M49_ACCEPTANCE和各专题文档另行记录。
