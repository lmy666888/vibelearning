# CS Lab development roadmap

Date: 2026-10-28.

## Implemented vertical slice

- One product navigation: default Physics Lab, classic Physics URL retained, CS URL refresh/history support.
- Three real built-ins: iterative linked-list reversal, preorder/inorder/postorder tree traversal, bottom-up min heap/heapify.
- Typed bounded deterministic immutable snapshots with stable object identities.
- Shared play/pause/next/previous/reset/seek/speed/completion controller with cleanup.
- SVG list/tree/heap diagrams, synchronized heap array, active code line, variables, frames, reference table and output.
- Per-input prediction checkpoints with deterministic assessment, local explanations/invariant/hint guide.
- Separate versioned bounded CS persistence; regenerated trace and stopped playback on recovery.
- Desktop lab surfaces reused from Physics; mobile workspace tabs, reduced motion and text inspectors.
- Regression coverage and architecture documentation. Actual test results are recorded in the daily development entry; historical audit reports remain unchanged.

## Deliberately deferred

- Live CS Gemini/provider generation: visible disabled control, functional deterministic fallback. No CS backend endpoint was introduced without replay verification and governance tests.
- M2 now provides Monaco Python editing, drafts and Judge API/adapter integration. Real Run/Submit execution is disabled pending secure sandbox validation. Reference source remains read-only; no host execution or fake runner.
- Heap insertion, custom cyclic graphs, large/unbounded inputs, visual tree drag editing and other algorithms.
- Full CS localization: current interface/code/teaching strings are English. Physics language behavior is preserved.
- Per-algorithm multi-workspace history, cloud progress, accounts, adaptive learner model, authoritative mastery assessment.
- Real-device/screen-reader certification, production deployment and live-model quality verification.

## Recommended next milestone: verified governed CS tutoring

Start from observed execution facts rather than enabling general chat. Implement a strict CS request contract and server replay for all three built-ins, shared cross-runtime fixtures, bounded per-step contexts and independently validated structured factual claims. Reuse the existing provider/gateway, identity and Redis budgets. Add invalid/tampered context, overflow, cross-subject, authentication/limits, provider failure, timeout, cancellation and contradiction tests before enabling the UI. Plan a separately authorized small real-model/bilingual teaching evaluation; do not equate mocked schema tests with model quality.

## Future algorithm support

Candidate list only (no unfinished catalog entries): Binary Search, linked-list merge/cycle detection, BFS/DFS, sorting, shortest paths, dynamic programming and Union-Find. Extend via the existing definition, pure generator, state/renderer and independent result oracle. Different problem shapes must not be forced into pointer or tree models. Trace budgets and educational checkpoints must be justified for each.

## Future user-code execution strategy — plan only

A later authorized milestone may add one language: editor → submission API → isolated instrumented execution service → bounded trace → existing renderer/tutor. Do not execute inside FastAPI or unrestricted browser JS. Require process isolation, no default outbound network, restricted filesystem, CPU/memory/time/output limits, resource cleanup and abuse protection. Instrumentation must preserve source/trace semantics, with a sandbox threat model and adversarial tests. A deterministic built-in trace is not proof a user program executed.

## Multi-language strategy — plan only

Separate UI/teaching localization from code-language execution. First extract catalog/control/explanation strings without changing trace event identity or object references. Future pseudocode/language views must map to explicit source-version/line tables; do not relabel JavaScript-like traces as actual Python/C++ runtime behavior. Add bilingual prediction and accessibility tests before claiming localized learning coverage.

## Broader platform integration — plan only

Learning Activity/Session/Assessment can eventually carry a subject discriminator and domain-specific validated context. Preserve separate scientific and algorithm authorities while sharing navigation, identity, resource governance and learning UX. Persisted learning history needs ownership/permissions and clear distinction between deterministic facts, local prediction answers, AI feedback and evidence of mastery. Choose the target learners and course outcomes before implementing a broad SaaS data model.

## Known limitations

Object diagrams represent pedagogical identities, not physical addresses or full JS heaps. Animation interpolates presentation only; selected snapshots are execution truth. Internal diagram/code scrolling is used for larger inputs on narrow screens. The tree parser uses compact queue-based level order, not array-index addressing. Only one CS setup is retained, and prediction feedback is transient. Browser private/storage restrictions can prevent saving while leaving local interaction functional. No external model calls or production rollout occurred in this milestone.

## M2 update — 2026-10-28

The local editor/Judge integration is implemented; see CS_ONLINE_JUDGE_ARCHITECTURE.md and CS_ONLINE_JUDGE_SECURITY.md. Prioritize dedicated execution-host isolation, patched runtime, real resource/egress/protocol verification and cancellation before enabling live judging. M2 is not operationally complete. User-code traces and live AI remain deferred; do not start them before validating this boundary.
