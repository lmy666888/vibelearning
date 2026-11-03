# CS workspace UX architecture

Date: 2026-10-28. Existing M1 trace contracts and M2 execution boundaries are preserved.

## Desktop composition

`CSWorkspace.tsx` keeps the algorithm/input catalog at left and a scrollable variables, call-stack, objects/output and deterministic tutor column at right. The central Reference Visualization contains a CSS Grid learning stage: SVG diagram on the left, read-only reference source on the right. One playback bar follows immediately below. It owns play, pause, previous, next, reset, seek and speed controls, selected-step progress and explanation.

The default stage height uses viewport-relative sizing with a minimum supported height, not diagram cropping. Both columns use `minmax(0,1fr)` and `min-height:0`. Code scrolls inside its list; source highlighting scrolls only that list, never the document (the former scrollIntoView could unexpectedly scroll the whole page). Side inspectors have bounded desktop scrolling. At 1366×768, 1440×900 and 1920×1080, rendered geometry tests check that diagram, source and playback are within the viewport. Notice messages are also included in exercised flows.

## Responsive behavior

At ≤1100px, activity/execution/inspector tabs retain mounted components and selected trace state. Execution is the initial compact view. At widths >650px diagram and source remain paired, including the specified tablet sizes. At ≤650px, quick visualization/source tabs switch CSS visibility without remounting source, trace, clock or playback state. Playback stays immediately below the 280px learning stage in normal flow so it cannot obscure diagram or code. Short phones require vertical page scrolling to reach all controls and inspectors; there is no horizontal page overflow. We deliberately do not claim all mobile panels fit on one screen.

The shared language selector wraps into compact navigation and remains keyboard accessible. Existing My Solution continues to use Monaco (or its existing plain editor fallback), independent problem drafts, visible/custom tests, Run/Submit/cancel and actual API result state. Language changes do not remount the coding panel, erase drafts or replace results. Reference traces are explicitly labeled as built-in reference execution, never student Python traces.

## One execution authority

```mermaid
flowchart LR
  Input[Validated input + built-in algorithm] --> Trace[Immutable deterministic trace]
  Trace --> Store[Existing Zustand playback store]
  Clock[One playback clock] --> Store
  Playback[One play / seek / speed bar] --> Store
  Store --> Step[One selected snapshot]
  Step --> Diagram[SVG nodes / pointers / array]
  Step --> Code[Active source line]
  Step --> Inspector[Variables / frames / objects / output]
  Step --> Tutor[Deterministic explanations / predictions]
  Locale[Global presentation locale] --> Labels[Translated UI projection]
  Labels --> Diagram
  Labels --> Code
  Labels --> Inspector
  Labels --> Tutor
```

There is no separate code timer or inspector execution index. Seeking selects an existing exact frozen snapshot. Locale changes only presentation. Trace generation and shared schema versions are unchanged.

## Diagrams and algorithms

SVGs have viewBox bounds, padding and responsive dimensions; the old forced 640px minimum is removed. Supported list layouts wrap at four nodes per row. Tree placement uses inorder rank and true depth, so the entire tree remains represented even for skewed input. Heap tree and array use the same stable IDs and selected candidate indices. Linked-list pointer rewiring is explicitly colored; tree visited nodes and current recursion are distinguished; call-stack ordering is bottom-to-top with the active frame highlighted.

Only sequential playback applies brief position transitions. Pauses and seeks display the exact target position immediately. Animations never generate execution data. Reduced-motion disables SVG and stack transitions. Dense maximum inputs can render small labels in fit mode; exact IDs/values/edges remain available in the memory inspector. A freeform diagram pan/zoom tool is not implemented.

## Verification and boundaries

Playwright tests check actual rectangles, not only DOM presence, in both locales across seven requested viewport sizes and all three algorithms. They check default-node containment, code-line/variable/frame synchronization, backward restoration, array/tree IDs, mobile tabs, locale persistence and reduced motion. Screenshots under `docs/screenshots/localization/` show actual browser output, including original source code and intentionally disabled CS live AI.

The real Python judge remains disabled until an isolated private execution backend is validated. This UX work does not validate a sandbox, execute Python or make real Gemini calls. Physics numerical engines, scientific manifests, original traces and backend enforcement remain unchanged.
