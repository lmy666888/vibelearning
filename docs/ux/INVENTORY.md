# 内容界面盘点

由 `node scripts/ux/report.mjs --inventory` 从实际打开的页面生成，共 263 项。机器可读版本：[inventory.json](inventory.json)。

全部功能的清单（图 2、M1–M5、M6、C1）和每项功能的新位置：[FEATURE_MAP.md](FEATURE_MAP.md)。

## 按界面类型

| 界面 | 项数 | 外壳 | 有哪些功能 |
|---|---|---|---|
| 旧实验室 + 最早的数学引导 | 3 | 旧外壳（实验室标签 + 第二条导航 + 课程选择器） | free-exploration、reset-progress、learning-analysis、videos、tutor |
| 旧实验室 + 七阶段课程 | 44 | 旧外壳（实验室标签 + 第二条导航 + 课程选择器） | free-exploration、reset-progress、learning-analysis、videos、tutor |
| 实验台 | 29 | 站点外壳（两行导航） | undo-redo、prediction、notebook、checks、export-report、safety、levels |
| 交互课播放器 | 187 | 站点外壳（两行导航） | steps、hint、feedback、reset-step、summary、related、animation |

## 旧实验室用的组件

| 组件 | 项数 | 内容 |
|---|---|---|
| `MathLab` | 3 | math-functions、math-derivatives、math-integrals |
| `VisualModule` | 2 | unit-circle、harmonic-motion |
| `SurfaceWorkspace` | 1 | math-surfaces |
| `AdvancedMathLab` | 4 | math-curvature、math-eigensystem、math-bayes、math-constrained-optimization |
| `Foundations` | 2 | math-vectors、math-probability |
| `PhysicsLab` | 6 | kepler-orbital-mechanics、momentum-collisions、uniform-electric-field、lorentz-force-2d、multi-zone-em、double-slit-interference |
| `CSWorkspace` | 3 | reverse-linked-list、binary-tree-traversal、min-heap |
| `ComputerTwin` | 5 | bst、hash-table、quick-sort、heap-sort、binary-search |
| `SystemsWorkspace` | 11 | computer-hardware、cpu-gpu-transfer、system-call、virtual-memory、process-threads、boot-sequence、cpp-call、cpp-allocation、java-method、java-allocation、garbage-collection |
| `MLLab` | 2 | ml-gradient-descent、ml-neural-network |
| `AdvancedLab` | 8 | ml-cnn、ml-tokenization、ml-embeddings、ml-attention、ml-transformers、ml-rag、ml-inference、ml-evaluation |

## 步骤的组合

同一种播放器里，课程的步骤顺序也不一样：

| 界面 | 步骤 | 项数 | 例子 |
|---|---|---|---|
| 交互课播放器 | predict → explore → explain → practice → summary | 179 | industrial-revolution-timeline、pl-evaluation-strategy、pl-stack-heap |
| 旧实验室 + 七阶段课程 | stage-1 → stage-2 → stage-3 → stage-4 → stage-5 → stage-6 → stage-7 | 44 | unit-circle、math-surfaces、math-curvature |
| 实验台 | predict → apparatus → bench → instruments → notebook | 29 | acid-base-titration、digital-logic-adder、rc-circuit-basics |
| 交互课播放器 | predict → explore → practice → explain → summary | 5 | net-routing、cons-linearizability、db-isolation |
| 旧实验室 + 最早的数学引导 | stage-1 → stage-2 → stage-3 | 3 | math-functions、math-derivatives、math-integrals |
| 交互课播放器 | predict → explain → explore → practice → summary | 3 | net-dns、alg-sat-reduction、sm-microstates |

## 按科目

| 科目 | 交互课 | 实验台 | 旧实验室 | 合计 |
|---|---|---|---|---|
| 数学 | 18 |  | 11 | 29 |
| 物理 | 21 | 9 | 7 | 37 |
| 化学 | 11 | 2 |  | 13 |
| 生物 | 10 | 1 |  | 11 |
| 地球与环境 | 8 | 1 |  | 9 |
| 天文 | 6 | 1 |  | 7 |
| 计算机 | 38 | 1 | 19 | 58 |
| 电子与芯片 | 12 | 5 |  | 17 |
| 材料科学 | 8 | 1 |  | 9 |
| 化学工程 | 6 | 1 |  | 7 |
| 机械工程 | 10 | 1 |  | 11 |
| 土木工程 | 6 | 1 |  | 7 |
| 航空航天 | 6 | 1 |  | 7 |
| 机器人 | 6 | 1 |  | 7 |
| 统计与数据科学 | 8 | 1 |  | 9 |
| 运筹与工业工程 | 6 | 1 |  | 7 |
| 量子计算 | 6 | 1 |  | 7 |
| 机器学习 |  |  | 10 | 10 |
| 历史 | 1 |  |  | 1 |

## 逐项清单

| 内容 | 科目 | 组件 | 步骤数 | 题目 | 关卡 |
|---|---|---|---|---|---|
| `math-functions` | 数学 | `MathLab` | 3 |  |  |
| `math-derivatives` | 数学 | `MathLab` | 3 |  |  |
| `math-integrals` | 数学 | `MathLab` | 3 |  |  |
| `unit-circle` | 数学 | `VisualModule` | 7 |  |  |
| `math-surfaces` | 数学 | `SurfaceWorkspace` | 7 |  |  |
| `math-curvature` | 数学 | `AdvancedMathLab` | 7 |  |  |
| `math-vectors` | 数学 | `Foundations` | 7 |  |  |
| `math-eigensystem` | 数学 | `AdvancedMathLab` | 7 |  |  |
| `math-probability` | 数学 | `Foundations` | 7 |  |  |
| `math-bayes` | 数学 | `AdvancedMathLab` | 7 |  |  |
| `math-constrained-optimization` | 数学 | `AdvancedMathLab` | 7 |  |  |
| `kepler-orbital-mechanics` | 物理 | `PhysicsLab` | 7 |  |  |
| `momentum-collisions` | 物理 | `PhysicsLab` | 7 |  |  |
| `harmonic-motion` | 物理 | `VisualModule` | 7 |  |  |
| `uniform-electric-field` | 物理 | `PhysicsLab` | 7 |  |  |
| `lorentz-force-2d` | 物理 | `PhysicsLab` | 7 |  |  |
| `multi-zone-em` | 物理 | `PhysicsLab` | 7 |  |  |
| `double-slit-interference` | 物理 | `PhysicsLab` | 7 |  |  |
| `reverse-linked-list` | 计算机 | `CSWorkspace` | 7 |  |  |
| `binary-tree-traversal` | 计算机 | `CSWorkspace` | 7 |  |  |
| `min-heap` | 计算机 | `CSWorkspace` | 7 |  |  |
| `bst` | 计算机 | `ComputerTwin` | 7 |  |  |
| `hash-table` | 计算机 | `ComputerTwin` | 7 |  |  |
| `quick-sort` | 计算机 | `ComputerTwin` | 7 |  |  |
| `heap-sort` | 计算机 | `ComputerTwin` | 7 |  |  |
| `binary-search` | 计算机 | `ComputerTwin` | 7 |  |  |
| `computer-hardware` | 计算机 | `SystemsWorkspace` | 7 |  |  |
| `cpu-gpu-transfer` | 计算机 | `SystemsWorkspace` | 7 |  |  |
| `system-call` | 计算机 | `SystemsWorkspace` | 7 |  |  |
| `virtual-memory` | 计算机 | `SystemsWorkspace` | 7 |  |  |
| `process-threads` | 计算机 | `SystemsWorkspace` | 7 |  |  |
| `boot-sequence` | 计算机 | `SystemsWorkspace` | 7 |  |  |
| `cpp-call` | 计算机 | `SystemsWorkspace` | 7 |  |  |
| `cpp-allocation` | 计算机 | `SystemsWorkspace` | 7 |  |  |
| `java-method` | 计算机 | `SystemsWorkspace` | 7 |  |  |
| `java-allocation` | 计算机 | `SystemsWorkspace` | 7 |  |  |
| `garbage-collection` | 计算机 | `SystemsWorkspace` | 7 |  |  |
| `ml-gradient-descent` | 机器学习 | `MLLab` | 7 |  |  |
| `ml-neural-network` | 机器学习 | `MLLab` | 7 |  |  |
| `ml-cnn` | 机器学习 | `AdvancedLab` | 7 |  |  |
| `ml-tokenization` | 机器学习 | `AdvancedLab` | 7 |  |  |
| `ml-embeddings` | 机器学习 | `AdvancedLab` | 7 |  |  |
| `ml-attention` | 机器学习 | `AdvancedLab` | 7 |  |  |
| `ml-transformers` | 机器学习 | `AdvancedLab` | 7 |  |  |
| `ml-rag` | 机器学习 | `AdvancedLab` | 7 |  |  |
| `ml-inference` | 机器学习 | `AdvancedLab` | 7 |  |  |
| `ml-evaluation` | 机器学习 | `AdvancedLab` | 7 |  |  |
| `acid-base-titration` | 化学 | `LabBench` | 5 |  |  |
| `digital-logic-adder` | 电子与芯片 | `LabBench` | 5 |  | 5 |
| `industrial-revolution-timeline` | 历史 | `LessonPlayer` | 5 | 2 |  |
| `pl-evaluation-strategy` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `pl-stack-heap` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `pl-garbage-collection` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `pl-dynamic-dispatch` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `rc-circuit-basics` | 电子与芯片 | `LabBench` | 5 |  | 3 |
| `compilers-lexer` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `compilers-parser` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `compilers-ir` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `opt-fold-dead-code` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `opt-register-allocation` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `toc-subset-construction` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `toc-turing-machine` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `toc-halting` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `net-sliding-window` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `net-congestion` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `net-routing` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `net-dns` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `dist-two-phase-commit` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `dist-vector-clocks` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `cons-linearizability` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `cons-quorums` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `db-bplus-tree` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `db-joins` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `db-isolation` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `db-recovery` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `sec-encryption` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `sec-hash-mac` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `syssec-stack-overflow` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `syssec-access-control` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `alg-max-flow` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `alg-edit-distance` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `alg-sat-reduction` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `alg-random-min-cut` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `os-scheduling` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `os-tlb` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `par-race` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `par-amdahl` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `perf-cache` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `perf-pipeline` | 计算机 | `LessonPlayer` | 5 | 2 |  |
| `raft-fault-injection` | 计算机 | `LabBench` | 5 |  |  |
| `th-gas-molecules` | 物理 | `LessonPlayer` | 5 | 2 |  |
| `th-heat-engines` | 物理 | `LessonPlayer` | 5 | 2 |  |
| `th-entropy` | 物理 | `LessonPlayer` | 5 | 2 |  |
| `gas-law-syringe` | 物理 | `LabBench` | 5 |  |  |
| `sm-microstates` | 物理 | `LessonPlayer` | 5 | 2 |  |
| `sm-boltzmann` | 物理 | `LessonPlayer` | 5 | 2 |  |
| `sm-ising` | 物理 | `LessonPlayer` | 5 | 2 |  |
| `ising-magnet` | 物理 | `LabBench` | 5 |  |  |
| `am-least-action` | 物理 | `LessonPlayer` | 5 | 2 |  |
| `am-phase-space` | 物理 | `LessonPlayer` | 5 | 2 |  |
| `am-hoop` | 物理 | `LessonPlayer` | 5 | 2 |  |
| `double-pendulum-chaos` | 物理 | `LabBench` | 5 |  |  |
| `ed-wave-in-glass` | 物理 | `LessonPlayer` | 5 | 2 |  |
| `ed-reflection` | 物理 | `LessonPlayer` | 5 | 2 |  |
| `ed-dipole` | 物理 | `LessonPlayer` | 5 | 2 |  |
| `brewster-glass` | 物理 | `LabBench` | 5 |  |  |
| `mp-photoelectric` | 物理 | `LessonPlayer` | 5 | 2 |  |
| `mp-infinite-well` | 物理 | `LessonPlayer` | 5 | 2 |  |
| `photoelectric-effect-lab` | 物理 | `LabBench` | 5 |  |  |
| `qm-tunnelling` | 物理 | `LessonPlayer` | 5 | 2 |  |
| `qm-oscillator` | 物理 | `LessonPlayer` | 5 | 2 |  |
| `qm-superposition` | 物理 | `LessonPlayer` | 5 | 2 |  |
| `stern-gerlach-chain` | 物理 | `LabBench` | 5 |  |  |
| `cp-step-size` | 物理 | `LessonPlayer` | 5 | 2 |  |
| `cp-long-runs` | 物理 | `LessonPlayer` | 5 | 2 |  |
| `orbit-simulation-trust` | 物理 | `LabBench` | 5 |  |  |
| `ns-heat-stability` | 物理 | `LessonPlayer` | 5 | 2 |  |
| `ns-wave-grid` | 物理 | `LessonPlayer` | 5 | 2 |  |
| `heat-rod-fit` | 物理 | `LabBench` | 5 |  |  |
| `michelson-interferometer` | 物理 | `LabBench` | 5 |  |  |
| `la-order` | 数学 | `LessonPlayer` | 5 | 2 |  |
| `la-repeated` | 数学 | `LessonPlayer` | 5 | 2 |  |
| `la-svd` | 数学 | `LessonPlayer` | 5 | 2 |  |
| `st-averages` | 数学 | `LessonPlayer` | 5 | 2 |  |
| `st-p-values` | 数学 | `LessonPlayer` | 5 | 2 |  |
| `st-intervals` | 数学 | `LessonPlayer` | 5 | 2 |  |
| `de-tipping` | 数学 | `LessonPlayer` | 5 | 2 |  |
| `de-phase-plane` | 数学 | `LessonPlayer` | 5 | 2 |  |
| `de-predator-prey` | 数学 | `LessonPlayer` | 5 | 2 |  |
| `dm-counting` | 数学 | `LessonPlayer` | 5 | 2 |  |
| `dm-hats` | 数学 | `LessonPlayer` | 5 | 2 |  |
| `dm-bridges` | 数学 | `LessonPlayer` | 5 | 2 |  |
| `dm-colouring` | 数学 | `LessonPlayer` | 5 | 2 |  |
| `nm-rounding` | 数学 | `LessonPlayer` | 5 | 2 |  |
| `nm-roots` | 数学 | `LessonPlayer` | 5 | 2 |  |
| `nm-interpolation` | 数学 | `LessonPlayer` | 5 | 2 |  |
| `no-valley` | 数学 | `LessonPlayer` | 5 | 2 |  |
| `no-corners` | 数学 | `LessonPlayer` | 5 | 2 |  |
| `ss-convolution` | 电子与芯片 | `LessonPlayer` | 5 | 2 |  |
| `ss-harmonics` | 电子与芯片 | `LessonPlayer` | 5 | 2 |  |
| `ss-sampling` | 电子与芯片 | `LessonPlayer` | 5 | 2 |  |
| `ss-filters` | 电子与芯片 | `LessonPlayer` | 5 | 2 |  |
| `oscilloscope-rc-filter` | 电子与芯片 | `LabBench` | 5 |  |  |
| `ct-damping` | 电子与芯片 | `LessonPlayer` | 5 | 2 |  |
| `ct-pid` | 电子与芯片 | `LessonPlayer` | 5 | 2 |  |
| `ct-root-locus` | 电子与芯片 | `LessonPlayer` | 5 | 2 |  |
| `cart-pole-pid` | 电子与芯片 | `LabBench` | 5 |  |  |
| `sd-diode` | 电子与芯片 | `LessonPlayer` | 5 | 2 |  |
| `sd-mosfet` | 电子与芯片 | `LessonPlayer` | 5 | 2 |  |
| `sd-inverter` | 电子与芯片 | `LessonPlayer` | 5 | 2 |  |
| `dl-state-machines` | 电子与芯片 | `LessonPlayer` | 5 | 2 |  |
| `dl-datapath` | 电子与芯片 | `LessonPlayer` | 5 | 2 |  |
| `fsm-code-lock` | 电子与芯片 | `LabBench` | 5 |  |  |
| `ch-limiting` | 化学 | `LessonPlayer` | 5 | 2 |  |
| `ch-balance` | 化学 | `LessonPlayer` | 5 | 2 |  |
| `ch-half-life` | 化学 | `LessonPlayer` | 5 | 2 |  |
| `ch-arrhenius` | 化学 | `LessonPlayer` | 5 | 2 |  |
| `ch-equilibrium` | 化学 | `LessonPlayer` | 5 | 2 |  |
| `ec-cell` | 化学 | `LessonPlayer` | 5 | 2 |  |
| `ec-nernst` | 化学 | `LessonPlayer` | 5 | 2 |  |
| `vs-shapes` | 化学 | `LessonPlayer` | 5 | 2 |  |
| `vs-polar` | 化学 | `LessonPlayer` | 5 | 2 |  |
| `sp-beer` | 化学 | `LessonPlayer` | 5 | 2 |  |
| `sp-mixture` | 化学 | `LessonPlayer` | 5 | 2 |  |
| `ge-punnett` | 生物 | `LessonPlayer` | 5 | 2 |  |
| `ge-linked` | 生物 | `LessonPlayer` | 5 | 2 |  |
| `pg-hardy` | 生物 | `LessonPlayer` | 5 | 2 |  |
| `pg-drift` | 生物 | `LessonPlayer` | 5 | 2 |  |
| `pn-enrichment` | 生物 | `LessonPlayer` | 5 | 2 |  |
| `pn-competition` | 生物 | `LessonPlayer` | 5 | 2 |  |
| `en-michaelis` | 生物 | `LessonPlayer` | 5 | 2 |  |
| `en-inhibitors` | 生物 | `LessonPlayer` | 5 | 2 |  |
| `ne-spike` | 生物 | `LessonPlayer` | 5 | 2 |  |
| `ne-rhythm` | 生物 | `LessonPlayer` | 5 | 2 |  |
| `cr-packing` | 材料科学 | `LessonPlayer` | 5 | 2 |  |
| `cr-bragg` | 材料科学 | `LessonPlayer` | 5 | 2 |  |
| `ph-lever` | 材料科学 | `LessonPlayer` | 5 | 2 |  |
| `ph-eutectic` | 材料科学 | `LessonPlayer` | 5 | 2 |  |
| `df-spread` | 材料科学 | `LessonPlayer` | 5 | 2 |  |
| `df-heat` | 材料科学 | `LessonPlayer` | 5 | 2 |  |
| `me-unload` | 材料科学 | `LessonPlayer` | 5 | 2 |  |
| `me-neck` | 材料科学 | `LessonPlayer` | 5 | 2 |  |
| `mb-drying` | 化学工程 | `LessonPlayer` | 5 | 2 |  |
| `mb-recycle` | 化学工程 | `LessonPlayer` | 5 | 2 |  |
| `re-tank-tube` | 化学工程 | `LessonPlayer` | 5 | 2 |  |
| `re-autocatalysis` | 化学工程 | `LessonPlayer` | 5 | 2 |  |
| `di-stages` | 化学工程 | `LessonPlayer` | 5 | 2 |  |
| `di-reflux` | 化学工程 | `LessonPlayer` | 5 | 2 |  |
| `dye-colorimeter` | 化学 | `LabBench` | 5 |  |  |
| `enzyme-inhibitor` | 生物 | `LabBench` | 5 |  |  |
| `tensile-test` | 材料科学 | `LabBench` | 5 |  |  |
| `distillation-column` | 化学工程 | `LabBench` | 5 |  |  |
| `sc-ladder` | 机械工程 | `LessonPlayer` | 5 | 2 |  |
| `sc-tip` | 机械工程 | `LessonPlayer` | 5 | 2 |  |
| `bm-diagrams` | 机械工程 | `LessonPlayer` | 5 | 2 |  |
| `bm-section` | 机械工程 | `LessonPlayer` | 5 | 2 |  |
| `fl-bernoulli` | 机械工程 | `LessonPlayer` | 5 | 2 |  |
| `fl-pipe` | 机械工程 | `LessonPlayer` | 5 | 2 |  |
| `ht-wall` | 机械工程 | `LessonPlayer` | 5 | 2 |  |
| `ht-cover` | 机械工程 | `LessonPlayer` | 5 | 2 |  |
| `cy-turbine` | 机械工程 | `LessonPlayer` | 5 | 2 |  |
| `cy-steam` | 机械工程 | `LessonPlayer` | 5 | 2 |  |
| `tr-forces` | 土木工程 | `LessonPlayer` | 5 | 2 |  |
| `tr-spare` | 土木工程 | `LessonPlayer` | 5 | 2 |  |
| `bd-span` | 土木工程 | `LessonPlayer` | 5 | 2 |  |
| `bd-supports` | 土木工程 | `LessonPlayer` | 5 | 2 |  |
| `bk-column` | 土木工程 | `LessonPlayer` | 5 | 2 |  |
| `bk-snap` | 土木工程 | `LessonPlayer` | 5 | 2 |  |
| `ob-burn` | 航空航天 | `LessonPlayer` | 5 | 2 |  |
| `ob-catch` | 航空航天 | `LessonPlayer` | 5 | 2 |  |
| `hm-transfer` | 航空航天 | `LessonPlayer` | 5 | 2 |  |
| `hm-window` | 航空航天 | `LessonPlayer` | 5 | 2 |  |
| `wg-lift` | 航空航天 | `LessonPlayer` | 5 | 2 |  |
| `wg-drag` | 航空航天 | `LessonPlayer` | 5 | 2 |  |
| `kn-reach` | 机器人 | `LessonPlayer` | 5 | 2 |  |
| `kn-singular` | 机器人 | `LessonPlayer` | 5 | 2 |  |
| `pp-astar` | 机器人 | `LessonPlayer` | 5 | 2 |  |
| `pp-rrt` | 机器人 | `LessonPlayer` | 5 | 2 |  |
| `tk-line` | 机器人 | `LessonPlayer` | 5 | 2 |  |
| `tk-ahead` | 机器人 | `LessonPlayer` | 5 | 2 |  |
| `truss-bridge` | 土木工程 | `LabBench` | 5 |  |  |
| `pipe-flow` | 机械工程 | `LabBench` | 5 |  |  |
| `orbit-docking` | 航空航天 | `LabBench` | 5 |  |  |
| `line-robot` | 机器人 | `LabBench` | 5 |  |  |
| `eb-blanket` | 地球与环境 | `LessonPlayer` | 5 | 2 |  |
| `eb-ice` | 地球与环境 | `LessonPlayer` | 5 | 2 |  |
| `cc-pulse` | 地球与环境 | `LessonPlayer` | 5 | 2 |  |
| `cc-bathtub` | 地球与环境 | `LessonPlayer` | 5 | 2 |  |
| `pl-stripes` | 地球与环境 | `LessonPlayer` | 5 | 2 |  |
| `pl-depth` | 地球与环境 | `LessonPlayer` | 5 | 2 |  |
| `sq-locate` | 地球与环境 | `LessonPlayer` | 5 | 2 |  |
| `sq-shadow` | 地球与环境 | `LessonPlayer` | 5 | 2 |  |
| `hr-size` | 天文 | `LessonPlayer` | 5 | 2 |  |
| `hr-life` | 天文 | `LessonPlayer` | 5 | 2 |  |
| `ks-weigh` | 天文 | `LessonPlayer` | 5 | 2 |  |
| `ks-halo` | 天文 | `LessonPlayer` | 5 | 2 |  |
| `rs-lines` | 天文 | `LessonPlayer` | 5 | 2 |  |
| `rs-hubble` | 天文 | `LessonPlayer` | 5 | 2 |  |
| `rg-outlier` | 统计与数据科学 | `LessonPlayer` | 5 | 2 |  |
| `rg-degree` | 统计与数据科学 | `LessonPlayer` | 5 | 2 |  |
| `cv-folds` | 统计与数据科学 | `LessonPlayer` | 5 | 2 |  |
| `cv-leak` | 统计与数据科学 | `LessonPlayer` | 5 | 2 |  |
| `by-coin` | 统计与数据科学 | `LessonPlayer` | 5 | 2 |  |
| `by-rank` | 统计与数据科学 | `LessonPlayer` | 5 | 2 |  |
| `ab-power` | 统计与数据科学 | `LessonPlayer` | 5 | 2 |  |
| `ab-curse` | 统计与数据科学 | `LessonPlayer` | 5 | 2 |  |
| `lp-shadow` | 运筹与工业工程 | `LessonPlayer` | 5 | 2 |  |
| `lp-whole` | 运筹与工业工程 | `LessonPlayer` | 5 | 2 |  |
| `qu-busy` | 运筹与工业工程 | `LessonPlayer` | 5 | 2 |  |
| `qu-pool` | 运筹与工业工程 | `LessonPlayer` | 5 | 2 |  |
| `iv-order` | 运筹与工业工程 | `LessonPlayer` | 5 | 2 |  |
| `iv-news` | 运筹与工业工程 | `LessonPlayer` | 5 | 2 |  |
| `qb-bloch` | 量子计算 | `LessonPlayer` | 5 | 2 |  |
| `qb-watch` | 量子计算 | `LessonPlayer` | 5 | 2 |  |
| `qt-bell` | 量子计算 | `LessonPlayer` | 5 | 2 |  |
| `qt-game` | 量子计算 | `LessonPlayer` | 5 | 2 |  |
| `qa-deutsch` | 量子计算 | `LessonPlayer` | 5 | 2 |  |
| `qa-grover` | 量子计算 | `LessonPlayer` | 5 | 2 |  |
| `seismic-network` | 地球与环境 | `LabBench` | 5 |  |  |
| `cluster-age` | 天文 | `LabBench` | 5 |  |  |
| `ab-launch` | 统计与数据科学 | `LabBench` | 5 |  |  |
| `checkout-staff` | 运筹与工业工程 | `LabBench` | 5 |  |  |
| `grover-circuit` | 量子计算 | `LabBench` | 5 |  |  |
