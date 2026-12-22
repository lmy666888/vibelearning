# 内容工厂

在 `frontend/` 下运行。

## 新建一课或一个实验

```bash
npm run new:lesson -- --subject cs --topic compilers --id lexer-dfa --title "…" --title-zh "…"
```

```bash
npm run new:experiment -- --subject cs --topic computer-networks --id queue-lab --engine des
```

可选：`--stage`、`--engine linalg|ode|probability|des`（示例模型用哪个引擎）、`--dry-run`（只列出文件）。

生成的草稿能通过类型检查和单元测试，包含：

- 课程或实验文件，示例答案由引擎算出
- 单元测试
- E2E 冒烟测试（`e2e/content/<id>.spec.ts`，发布前自动跳过）
- 目录条目（`coming-soon`，`contentReview: pending`）
- 主题设计文档 `docs/curriculum/<学科>/<主题>.md`（已存在则保留）

中英文写在课程文件里的 `L(英文, 中文)`，不另设 i18n 键：学习者只下载正在看的那一课的文字，漏译由 `validate:content` 检查。

## 发布

1. 把每个 `TODO(content)` 换成真实内容；还有剩余时会拒绝发布。
2. 新模型要在 [ENGINE_VALIDATION.md](ENGINE_VALIDATION.md) 里加一节。
3. 运行：

```bash
npm run publish:content -- --id lexer-dfa
```

```bash
npm run validate:content
```

发布会加上加载入口并把条目改为 `available`。`contentReview` 保持 `pending`：只有人审核过讲解后，才手动改为 `reviewed`。

## `validate:content` 检查什么

CI 会运行它。

- 目录：学科、主题、学段存在；先修主题存在且无环、不重复；每个 `available` 条目都有可打开的页面；搜索别名和学习路径引用的条目存在。
- 双语：中英文都有，且中文不是照抄英文。
- 课程：第一步是预测题，至少一道变式题，每个错误选项都有反馈。
- 答案：沿源码追踪，每题答案必须来自引擎的计算结果；直接写死会报错。人文课没有公式，允许从课内整理的数据表查出。
- 实验：同一种子得到同样的初始状态，状态能写成 JSON，什么都没做时检查不会通过。
- 每个引擎在验证文档里有一节。
- 体积：每课相对共用播放器最多增加 25 kB，每个实验相对共用实验台最多增加 40 kB（gzip 后的 JavaScript，不含 CSS）；引擎、原语和课程不进首屏。

它不能判断讲解是否正确、是否好懂，这需要人来审核。

## 可视化原语

`frontend/src/interactive/primitives/`。每个原语接收一个 spec，渲染前校验，不合格就显示说明而不是画错图；都有文字摘要，读数控件可用键盘操作。组件不自己算数据。

| 原语 | 用途 |
|---|---|
| StateMachine | 自动机、协议状态 |
| ParamSim | 参数滑块 + 读数 + 图 |
| CodeStepper | 逐行执行与变量 |
| ConceptMap | 先修关系图（目录图谱也用它） |
| Plot2D | 折线、散点、柱、相图、对数轴 |
| Field2D | 标量场热图与向量场 |
| MatrixView | 矩阵、行变换、特征值 |
| Waveform | 时域波形与频谱 |
| Grid | 网格、路径、元胞自动机、动态规划表 |
| Sequence | 几方之间的消息时序，含丢失的消息 |
| Lanes | 多条泳道上的时间段：甘特图、事务、操作区间 |
| Network | 节点与连线：路由、流量、冲突图、集群 |

开发时打开 `/gallery.html?theme=light&lang=zh-CN` 可以看到全部示例；这个页面不进入生产构建。
