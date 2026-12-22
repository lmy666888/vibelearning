# UI localization and workspace audit

Audit date: 2026-10-28. Baseline branch `feat/release-hardening-scientific-qa`, HEAD `f63a0e647a8d74239a5264b2e47b5f7d8cad2a78`. Existing uncommitted M1/M2 work is retained.

## Confirmed code findings

| Surface | Evidence | Finding / planned correction |
|---|---|---|
| Shared navigation | `frontend/src/app/SubjectNavigation.tsx` | English-only subject names; no global selector. Add accessible persistent selector. |
| Language state | `frontend/src/stores/languageStore.ts` | Memory-only English default; Physics restore overwrites locale. One saved preference → browser → English policy. |
| Modern Physics | `experiments/components/Platform.tsx`, `Controls.tsx`, `Observables.tsx` | Mixed localized education/parameter names with English toolbar, presets, observables. Translate presentation without touching science contracts. |
| Physics AI | `PlatformAI.tsx`, classic `components/ai/` | Locale already supplied to requests, UI mixed; no explicit generated-language warning. Preserve verification and confirmation; identify mismatch. |
| Scientific views | `workspace/*Canvas.tsx`, `RegionEditor.tsx` | English legends, Canvas captions, inspectors and errors. Translate presentation at draw time without resetting animation. |
| CS metadata / tutor | `cs/algorithms/`, `learning/checkpoints.ts`, `DeterministicTutor.tsx` | English descriptions, deterministic explanations, prediction feedback. Localize presentation; preserve immutable traces and identifiers. |
| CS reference layout | `CSWorkspace.tsx`, `cs.css` | Diagram → playback → source vertically; three columns leave little center width. Pair diagram and source in a viewport-bounded learning stage; place one shared playback bar immediately below. |
| SVG | `Visualization.tsx`, `cs.css` | Forced 640px minimum width; mobile horizontal diagram scroll. Fit SVG viewBox, retain supported input bounds; localized accessible descriptions. |
| Judge | `cs/judge/` | Existing Monaco, drafts, run/submit/cancel and results must remain. Actual isolated executor unavailable; do not claim execution success. Translate labels and public problem metadata, keep verdict IDs/source unchanged. |
| Classic Physics | `LegacyApp.tsx`, `components/` | Chinese and English mixed by design history. Cover legacy presentation using same dictionaries. |

## Runtime audit and acceptance evidence

Baseline Chromium screenshots reproduced the vertical separation and document auto-scroll caused by the active source line. Post-implementation rendered checks cover all six Physics experiments, all three algorithms, solution/reference views, classic Physics, error/loading states and both locales. Geometry and screenshots are recorded in the development log. Code inspection alone is not proof of visual correctness. Regressions use mocks; no credentials or external AI/runner calls are required. Existing judge execution is disabled pending sandbox verification.

## Terminology

| English | 简体中文 |
|---|---|
| Physics Lab | 物理实验室 |
| Computer Science Lab | 计算机科学实验室 |
| AI Tutor | AI 学习助手 |
| Parameters | 参数 |
| Source Code | 源代码 |
| Pseudocode | 伪代码 |
| Call Stack | 调用栈 |
| Heap Memory | 堆内存 |
| Linked List | 链表 |
| Binary Tree | 二叉树 |
| Binary Heap | 二叉堆 |
| Traversal | 遍历 |
| Playback | 播放 |
| Step Forward | 下一步 |
| Step Backward | 上一步 |
| Reference Visualization | 参考算法可视化 |

Executable code, stable API/algorithm/verdict identifiers, mathematical notation and units are retained. Student-entered text and generated prose are not silently translated.
