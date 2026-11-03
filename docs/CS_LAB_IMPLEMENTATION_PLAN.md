# CS Lab implementation plan

Date: 2026-10-28. Baseline: f63a0e647a8d74239a5264b2e47b5f7d8cad2a78, current feature checkout. No commits, pushes or merges authorized. Preserve the pre-existing Lorentz whitespace edit and audit report.

## Reuse and protected assets

Reuse React, strict TypeScript, Zustand vanilla stores, existing lab-shell CSS tokens/panels/buttons, responsive workspace patterns, Vitest/Testing Library and three-engine Playwright. Add a shared subject header without replacing Physics Lab components. Preserve default `/`, `?context=v1`, scientific engines, manifests, Physics storage, AI services/governance and all existing tests.

## Modules and contracts

```
frontend/src/app/SubjectNavigation.tsx   History API subject navigation
frontend/src/cs/core/                   Versioned discriminated snapshots/events + bounds
frontend/src/cs/algorithms/             Pure list/tree/heap trace generators and registry
frontend/src/cs/playback/               Shared Zustand controller and lifecycle clock
frontend/src/cs/renderers/              SVG list/tree/heap bindings (no computation)
frontend/src/cs/components/             Catalog, code, inspectors, learning workspace
frontend/src/cs/learning/               Deterministic prediction assessment/explanations
frontend/src/cs/ai/                     Bounded execution context; explicit disabled live AI
frontend/src/cs/persistence.ts          Separate versioned setup, regenerate on restore
```

Trace schema v1 identifies algorithm/version/input and ordered immutable snapshots. Events are a discriminated union; model snapshots discriminate linked-list, binary-tree and binary-heap. Each step includes source line, variables, objects, frames and explanation. Stable IDs identify objects even when values repeat. Input limits, step/depth/object/serialized-size limits are checked before exposing a trace. Playback selects a snapshot; previous/seek never reverse DOM mutations.

## Milestones

1. Inspect and record baseline; write this plan.
2. Implement typed trace primitives, generators, shared playback and safe persistence; verify algorithm invariants and replay.
3. Add lightweight `?lab=cs` routing with popstate, shared subject header, styled SVG renderers, synchronized read-only source and inspectors, deterministic checkpoints.
4. Validate accessible responsive workflow, lifecycle cleanup and Physics compatibility in component and E2E tests.
5. Run full frontend/backend/science/build/browser regression; document actual results, architecture and continuation roadmap.

## AI boundary

Do not stretch `/api/v2/ai/{operation}` into accepting CS data. Audit demonstrated schema-valid prose may contradict computed facts. This slice exposes typed, bounded local execution context and a usable deterministic tutor (step, reference, invariant, hint and prediction), with live AI explicitly disabled and no provider requests. Enabling it requires server-side deterministic replay, a precise CS request contract, task/scope integration with the existing gateway, grounded structured claims and rejection/cancellation/timeout tests. No credentials are read, no parallel provider system is created, and physics governance is unchanged. This is the explicit safe-fallback option in the implementation brief, not a live AI claim.

## Verification and risks

Test empty/single/duplicate/negative/bounded inputs, every list rewrite, tree null entry/return stack, heap comparisons/swaps and independent output oracles. Test immutable/deterministic trace IDs, complete forward/reverse/random access, speed, cleanup, corrupted recovery, code/variables/edges and all renderers. Browser tests cover subject navigation/history, all algorithms, refresh, mobile and return to all six physics domains. Existing backend tests run without loading real `.env` using an external nonsecret copy. No dependency additions. Keep generated outputs external where practical. Risks: v1/v2 physics lifecycle, subject remount recovery, compact tree null semantics, trace memory, SVG crowding, accessible code scrolling and prior mocked AI results being mistaken for live functionality.
