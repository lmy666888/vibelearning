# Physics / CS 学习分析合约与证据审查

日期：2026-11-04。

## 证据 owner 与权限

| 来源 | 实际记录 | 可用结论 | 禁止推断 |
|---|---|---|---|
| 原 `intelligence/evidence` v1 | topic/concept/lesson、checkpoint、source、outcome、时间、ID | 原五条规则中的具体检查点信号 | 新活动成绩、硬件状态、未记录的选项 |
| 原 `learning/activityRecords` v1 | 完整校验的 LearningContext、prediction/exploration/practice、outcome、既有值域、itemId | 当前活动已有答案、题目/步骤、参数和选择快照 | 云端权威成绩、心理能力或无限历史 |
| 原 `activityObservations` | 有界 inspect/predict/practice 事件 | 已观察操作与实际结果计数 | 没有快照的历史参数 |
| 新 `analyzeActivity` v1 | 对上述补充过程记录只读投影 | insufficient / reinforcement / review、建议主题、当前/先前快照 | 新判题、人工批准、掌握、看完视频 |

旧记录最多80项、64KiB，未知/损坏版本保留并只读。新实现不迁移、不重写其值域。具体选项 operation 字符串尚未保存在此合约中；只显示已保存的 correct/wrong 和结果，不能复原一个不存在的选择历史。历史缺失不补造。新分析只是本地可修改数据上的形成性建议，不是可信服务端评测。

## 真实映射

| 活动/问题 | 概念 | 评估 owner | 推荐/复习意图 | 可诊断性 |
|---|---|---|---|---|
| 电场固定 q<0 加速度题 | charge-direction | 原 Journey 固定选项 + 原 evidence | qE方向、a=qE/m、C/kg/N/C | 原规则 negative-charge-field 仍需真实错误证据 |
| 电场 Ey 200→400 | charge-direction | 原 comprehension | 倍增关系，−0.4→−0.8 m/s² | 不新增与原规则不匹配的误区 |
| harmonic-motion 加速度符号 | restoring-force | 已有 harmonic 解析状态 + 原练习比较 | F=−kx、a=−kx/m、T=2π√(m/k) | 一次答错仅提示复习；无误区标签 |
| quick-sort 下一操作 | partition-recursion | 原 execute / trace | 末元素pivot、compare/swap/partition、递归区间 | 下一操作错不能证明特定认知误区 |
| heap-sort 下一操作 | heap-order | 原 trace | 最大堆不变量、sift-down、heapify、取最大 | 同上 |
| binary-search 下一操作 | search-invariant | 原 trace；load验证有序数组 | 有序前提、中点、缩小区间、复杂度 | 没有谎称增加了“选择下一个区间”评测 |
| bst 下一操作 | bst-order | 原 trace | 左<根<右、插入/查找路径、重复键 | 没有谎称增加了路径选择测评 |
| hash-table 下一操作 | hash-collisions | 原 trace | 17槽位、hash、碰撞、线性探测、负载因子 | 没有谎称增加了探测槽位测评 |
| Twin组件/真实连接选择 | 当前活动同一概念 | 原硬件拓扑和 Context inspection | CPU/指令、cache/RAM、存储vs内存、栈/堆的概念意图 | 仅实际选择，不是遥测；不是新考核 |

参考算法不是用户编辑器代码。旧 Reverse Linked List lesson 的 saved-successor 规则和视频保留，旧树遍历/heapify 编辑器、运行/提交门槛未改。

## 快照与参数

固定电场问题参数明确来自题目，并使用 `uniform-electric-field:question:direction:v1` / `...:scaling:v1` 标记；当前运行模型使用自己的 Context。两者分开展示，不能把当前正电荷参数当作负电荷题的科学事实。SI 与假设随 Physics 分析显示。

Twin Context 使用真实 snapshotId、revision、index、当前操作/下一操作、数组、逻辑栈深度、比较写入次数及缓存抽象。组件和连接保持闭集验证。分析只读，开关与播放器没有加载、seek、重置或原子参数更新权限。旧答案与当前 snapshot 不一致时提示旧快照或固定情境。

SHM 显示 kg、N/m、m、s，x(0)=A、v(0)=0；解析公式由原模型负责。本轮只消费现有科学结果，没有以 AI 生成替代物理引擎。六引擎的数值验证单独执行。

## 通用资源查询

原五课程用 `recommend`；新 Context 用 `recommendActivity`。后者验证 Context 后仅接受目录中已注册且绑定完全一致的资源。两入口共用资格、严格 locale、字典序排名和最大四条结果，旧推荐排序不改变。新绑定不能扩张 AI Context 的 resourceIds 权限；AI 不能因文档里出现了一个视频就引用它。

同语言缺失是覆盖缺口。显式 opt-in 是本地一次作用域选择，不是 Gateway 发数许可，不是内容审核，也不是跨设备同意。AI 可选解释尚未新增，绝不把本地分析标为 Gemini 结果。

## 已知限制

- 原五条规则的 `insufficient` 表示不足以形成误区假设；正确回答仍能获得课程资源，两者不矛盾。
- 新上下文分析有可追溯的复习主题，但不具有细粒度误区诊断或自适应难度能力。
- 实际原记录可能被容量裁剪、损坏或不可写，面板披露问题；不推断丢失历史。
- 当前 Context 和补充活动历史不是云同步权威，不能用视频访问授予测评信用。
- 其他五个 Physics 引擎没有在本次扩展为固定预测活动；SHM质量-周期、CS区间/路径选择可作为后续独立教学内容任务。
