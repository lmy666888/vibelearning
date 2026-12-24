# 界面审查基线

审查对象：`main` 的 `d2288c2`，静态版。263 项内容，6 组环境，每一步都打开检查。**只记录，没有修复。**

- 环境：iPhone SE 中文 / 英文、iPhone 15、iPad（WebKit）；Pixel 7、桌面（Chromium）。
- 同一处问题出现在多个步骤或设备上只算一次。
- 未能走完的内容：无。

## 总数

| 问题 | 处数 | 涉及内容 |
|---|---|---|
| 文字互相重叠 | 58 | 22 / 263 |
| 文字和图形重叠 | 16 | 8 / 263 |
| 内容超出屏幕 | 8 | 3 / 263 |
| 整页横向滚动 | 3 | 3 / 263 |
| 文字被截断 | 1796 | 194 / 263 |
| 被浮动元素遮挡 | 66 | 12 / 263 |
| 没有左右边距 | 188 | 4 / 263 |
| 字号小于 12px | 736 | 29 / 263 |
| 触控目标小于 44px | 10692 | 263 / 263 |
| 输入框名称不清或看不见 | 275 | 50 / 263 |
| 内部术语 | 2472 | 50 / 263 |
| 原始数据、长小数或病句 | 159 | 51 / 263 |
| 对比度不足 | 1 | 1 / 263 |
| 页面里嵌套了第二层外壳 | 6 | 6 / 263 |
| 写死的科目列表 | 0 | 0 / 263 |
| 画布文字无法检查 | 22 | 15 / 263 |

站点外壳（导航、页脚）另有 49 处问题，每页都会出现，只计一次：文字被截断 13、触控目标小于 44px 20、内部术语 8、写死的科目列表 1、字号小于 12px 5、输入框名称不清或看不见 2。

## 按科目

| 科目 | 文字互相重叠 | 文字和图形重叠 | 内容超出屏幕 | 整页横向滚动 | 文字被截断 | 被浮动元素遮挡 | 没有左右边距 | 字号小于 12px | 触控目标小于 44px | 输入框名称不清或看不见 | 内部术语 | 原始数据、长小数或病句 | 对比度不足 | 页面里嵌套了第二层外壳 | 画布文字无法检查 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 数学 | 9 | 8 | 1 | 1 | 162 | 12 | 187 |  | 1126 | 84 | 624 | 42 |  |  | 3 |
| 物理 | 1 |  |  |  | 200 | 36 |  | 363 | 1557 | 36 | 334 | 20 |  | 6 | 14 |
| 化学 |  |  |  |  | 102 |  |  | 4 | 465 |  |  |  |  |  |  |
| 生物 |  |  |  |  | 96 |  |  |  | 379 |  |  |  |  |  |  |
| 地球与环境 |  |  |  |  | 76 |  |  |  | 312 |  |  |  |  |  |  |
| 天文 |  |  |  |  | 57 |  |  |  | 239 |  |  |  |  |  |  |
| 计算机 | 10 | 3 | 5 | 1 | 369 | 18 | 1 | 306 | 2872 | 87 | 830 | 39 | 1 |  | 5 |
| 电子与芯片 |  |  |  |  | 120 |  |  | 27 | 742 | 1 |  |  |  |  |  |
| 材料科学 |  |  |  |  | 68 |  |  |  | 333 |  |  |  |  |  |  |
| 化学工程 |  |  |  |  | 52 |  |  |  | 230 |  |  |  |  |  |  |
| 机械工程 |  |  |  |  | 89 |  |  |  | 383 |  |  |  |  |  |  |
| 土木工程 |  |  |  |  | 55 |  |  |  | 265 |  | 2 |  |  |  |  |
| 航空航天 | 1 |  |  |  | 52 |  |  |  | 261 |  |  |  |  |  |  |
| 机器人 |  |  |  |  | 58 |  |  |  | 271 |  |  |  |  |  |  |
| 统计与数据科学 |  |  |  |  | 77 |  |  |  | 325 |  |  |  |  |  |  |
| 运筹与工业工程 | 1 |  |  |  | 58 |  |  |  | 250 |  |  |  |  |  |  |
| 量子计算 |  |  |  |  | 61 |  |  |  | 279 |  |  |  |  |  |  |
| 机器学习 | 36 | 4 | 2 | 1 |  |  |  | 8 | 361 | 67 | 680 | 58 |  |  |  |
| 历史 |  | 1 |  |  | 44 |  |  | 28 | 42 |  | 2 |  |  |  |  |

## 内部术语

| 规则 | 处数 | 涉及内容 |
|---|---|---|
| `snapshot` | 664 | 47 |
| `evidence` | 344 | 47 |
| `deterministic` | 296 | 47 |
| `tier` | 282 | 47 |
| `model-disclaimer` | 258 | 49 |
| `fingerprint` | 156 | 26 |
| `pretest` | 126 | 47 |
| `gemini` | 114 | 47 |
| `formative` | 107 | 44 |
| `local-mode` | 42 | 20 |
| `checkpoint` | 36 | 21 |
| `activity-word` | 28 | 14 |
| `invariant` | 19 | 7 |

规则和例外在 `frontend/scripts/ux/terms.json`。例外只给把该词当作知识点来教的内容，例如“确定性有限自动机”“数据库快照隔离”。

## 典型例子

| 问题 | 科目 | 内容 | 文字 | 截图 |
|---|---|---|---|---|
| 文字互相重叠 | 机器学习 | `ml-transformers` | One encoder-style post-normalized si ✕ Open learning analysis & videos | [截图](evidence/baseline/ml-transformers--se-en--free.jpg) |
| 文字互相重叠 | 数学 | `math-bayes` | 先验 ✕ 概率条：180像素=1 | [截图](evidence/baseline/math-bayes--iphone15--free.jpg) |
| 文字互相重叠 | 计算机 | `dist-two-phase-commit` | PREPARE ✕ PREPARE | [截图](evidence/baseline/dist-two-phase-commit--iphone15--1-predict.jpg) |
| 文字互相重叠 | 物理 | `th-heat-engines` | 4 ✕ 1.5 | [截图](evidence/baseline/th-heat-engines--iphone15--2-explore.jpg) |
| 文字和图形重叠 | 数学 | `math-derivatives` | x₀ | [截图](evidence/baseline/math-derivatives--iphone15--free.jpg) |
| 文字和图形重叠 | 机器学习 | `ml-neural-network` | 0.400 | [截图](evidence/baseline/ml-neural-network--iphone15--free.jpg) |
| 文字和图形重叠 | 计算机 | `reverse-linked-list` | n3 | [截图](evidence/baseline/reverse-linked-list--iphone15--free.jpg) |
| 文字和图形重叠 | 历史 | `industrial-revolution-timeline` | Spinning jenny | [截图](evidence/baseline/industrial-revolution-timeline--se-en--2-explore.jpg) |
| 内容超出屏幕 | 计算机 | `pl-evaluation-strategy` | 结果 | [截图](evidence/baseline/pl-evaluation-strategy--iphone15--2-explore.jpg) |
| 内容超出屏幕 | 机器学习 | `ml-neural-network` | 输入(1,0)、权重{"w00":0.4,"w01":-0.3,"w10":0.2,"w11":0.5,"b0":0.1,"b1":-0.2,"v0":0.7, | [截图](evidence/baseline/ml-neural-network--iphone15--stage-3.jpg) |
| 内容超出屏幕 | 数学 | `math-integrals` | Absolute error against reference | [截图](evidence/baseline/math-integrals--se-en--free.jpg) |
| 文字被截断 | 历史 | `industrial-revolution-timeline` | 变式：两个来源 | [截图](evidence/baseline/industrial-revolution-timeline--iphone15--1-predict.jpg) |
| 文字被截断 | 计算机 | `pl-garbage-collection` | 小结 | [截图](evidence/baseline/pl-garbage-collection--iphone15--1-predict.jpg) |
| 文字被截断 | 物理 | `qm-superposition` | 变式：一对量子比特 | [截图](evidence/baseline/qm-superposition--iphone15--1-predict.jpg) |
| 文字被截断 | 生物 | `ne-spike` | 变式：三分之一的脉冲 | [截图](evidence/baseline/ne-spike--iphone15--1-predict.jpg) |
| 被浮动元素遮挡 | 计算机 | `binary-tree-traversal` | 播放算法上一步下一步重置算法播放速度0.5×1×1.5×2× covers “我的解答” | [截图](evidence/baseline/binary-tree-traversal--desktop--free.jpg) |
| 被浮动元素遮挡 | 物理 | `kepler-orbital-mechanics` | 学习助手 covers “专注模式” | [截图](evidence/baseline/kepler-orbital-mechanics--desktop--free.jpg) |
| 被浮动元素遮挡 | 数学 | `math-derivatives` | 学习助手 covers “在 x²、a = 1 时，试试 h = 0.5，再试 0.0” | [截图](evidence/baseline/math-derivatives--iphone15--free.jpg) |
| 输入框名称不清或看不见 | 数学 | `math-vectors` | x | [截图](evidence/baseline/math-vectors--iphone15--free.jpg) |
| 输入框名称不清或看不见 | 机器学习 | `ml-neural-network` | x | [截图](evidence/baseline/ml-neural-network--iphone15--free.jpg) |
| 输入框名称不清或看不见 | 物理 | `harmonic-motion` | 练习：当前位移对应的加速度符号？ | [截图](evidence/baseline/harmonic-motion--se-zh--free.jpg) |
| 输入框名称不清或看不见 | 计算机 | `hash-table` | 问题 | [截图](evidence/baseline/hash-table--se-zh--stage-2.jpg) |
| 原始数据、长小数或病句 | 机器学习 | `ml-embeddings` | { "left": [ 1, 0 ], "right": [ 1, 0 ], "table": [ [ 1, 0 ], | [截图](evidence/baseline/ml-embeddings--se-en--free.jpg) |
| 原始数据、长小数或病句 | 数学 | `math-constrained-optimization` | { "target": [ 1, 0 ], "probe": [ 1, 1 ], "probeConstraintRes | [截图](evidence/baseline/math-constrained-optimization--se-zh--free.jpg) |
| 原始数据、长小数或病句 | 物理 | `multi-zone-em` | 0.0000045000 | [截图](evidence/baseline/multi-zone-em--desktop--free.jpg) |
| 原始数据、长小数或病句 | 计算机 | `reverse-linked-list` | 要先保存后继再反转指针，并预测新的头节点。。你会先检查什么？ | [截图](evidence/baseline/reverse-linked-list--se-zh--stage-2.jpg) |

布局问题的完整清单（含每处的截图路径）：[issues-layout.csv](issues-layout.csv)。路径相对于 `frontend/ux-report/`；截图约几千张，体积大，不提交，用下面的命令重新生成。

## 重新运行

```bash
cd frontend && npm run build:static && npm run preview:static
```

```bash
cd frontend && node scripts/ux/audit.mjs --devices se-zh --out ux-report/se-zh
```

可以用 `--only` 或 `--subject` 只查一部分，用 `--url` 查线上地址。

## 查不到的

- 画布里的文字：旧组件没有提供标签数据，只能标为“无法检查”。
- iOS 浏览器工具栏和 Home 指示条的遮挡：模拟环境没有这两样，要在真机上看。
- SVG 文字的对比度、斜着的文字是否重叠。
- 文字与图形的重叠是按取样点判断的，可能有少量误报或漏报。
