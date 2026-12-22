# CS Lab architecture

Date: 2026-10-28. This document describes the implemented vertical slice, not a plan for arbitrary code execution.

## Integration boundary

The existing React/Vite application now presents one subject navigation. `/` remains Physics Lab, `/?context=v1` remains the classic electric-field view, and `/?lab=cs` opens Computer Science Lab. `App` uses native History API navigation with real anchor URLs and a `popstate` subscription; no routing dependency was added. Only the active workspace is mounted. Leaving Physics unmounts/cancels its Canvas and AI panel; its pending setup save is flushed. Returning restores its validated setup paused, according to the existing recovery contract. Legacy UI and all six scientific engines remain present.

CS reuses `workspace/workspace.css` surfaces, colors, text, borders, controls and panel geometry. Subject navigation is shared. Domain-specific SVG and layout rules live under `.cs-shell`; three algorithm activities do not copy the Physics scientific runtime or become separate applications. Mobile uses activity/execution/inspector tabs, with scroll containers for code and larger diagrams, not document-level overflow.

## Module structure

- `app/SubjectNavigation.tsx`, `app/App.tsx`: URL/history and subject lifecycle.
- `cs/core/contracts.ts`: precise input, event, object, frame, step and trace unions.
- `cs/core/trace.ts`: bounded immutable snapshot builder, input validation, deterministic identity.
- `cs/algorithms/{list,tree,heap}.ts`: pure validated algorithms and educational metadata.
- `cs/algorithms/registry.ts`: explicit three-item catalog. User input never controls imports.
- `cs/playback/store.ts`: renderer-independent Zustand controller and one cleanup-capable clock.
- `cs/renderers/Visualization.tsx`: SVG bindings for linked references, one shared tree traversal diagram, and heap array/tree representation.
- `cs/components/Inspectors.tsx`: read-only source, variables, function frames, objects/references and current output.
- `cs/components/CSWorkspace.tsx`: catalog, input drafts, playback UI, lifecycle and storage wiring.
- `cs/components/DeterministicTutor.tsx`, `cs/learning/checkpoints.ts`: deterministic explanations and prediction assessment, no model calls.
- `cs/ai/context.ts`: bounded local execution context and local replay validation; **not a server API**.
- `cs/persistence.ts`: independent versioned setup recovery.

## Contracts and limits

`AlgorithmDefinition` declares stable algorithm ID, version 1, difficulty, renderer, objective, concepts, constraints, invariants, code/pseudocode lines, default input, validator and trace generator. Inputs discriminate `list`, `tree` and `heap`; tree also carries an explicit preorder/inorder/postorder choice. Data values must be finite integers in −999…999. Lists accept at most 12 entries; tree level-order input and heaps accept at most 15 entries. Empty inputs are valid.

Tree input uses compact breadth-first slots: only real queued parents consume two child slots. For example `[1,null,2,null,3]` is a right-skewed chain. A null root may not have non-null descendants; unreachable non-null entries reject. Real tree depth is at most 8; the terminating null base-case call may add one stack frame. There is no graph/cycle input language.

Trace schema version 1 has algorithm identity/version, validated input, deterministic trace ID, ordered immutable steps and final result. Each step has a zero-based index, one-based source line, a discriminated semantic event, precisely typed visualization state, scalar local variables, frames, explanation and current output. Events cover initialization, comparisons, assignments, pointer updates, call/stack changes, visits, heapify/swaps, return and completion. Irrelevant events are not forced onto every algorithm.

Snapshots are cloned on emit and deeply frozen, including nested arrays and references. Traces are bounded to 800 steps and 1,000,000 serialized UTF-8 bytes. Input text/setup is bounded to 4,000 characters; individual local tutor context is bounded to 16 KiB. The identity hashes canonical built-in ID/version/validated input using FNV-1a; it is reproducibility metadata, not a cryptographic signature, authorization or backend attestation. UI never accepts an externally supplied complete trace.

## Algorithms and teaching semantics

### Reverse Linked List

Stable `n0…` objects retain values and identity. The generator records condition evaluation, successor save, one reference reversal, prev advance, curr advance, loop exit and return. Each pointer-update event carries old and new references, so its preceding snapshot is a genuine before state. Objects may form multiple temporary chains during reversal; the UI does not falsely keep original next edges for visual convenience. Null references are explicit. The memory view is an object/reference abstraction, not machine memory addresses. Result follows the returned head and checks cycles/node preservation.

### Binary Tree Traversal

One tree model and renderer serve all three orders. Recursive entry pushes a uniquely identified call frame, including calls with a null argument. The null comparison and return are explicit. Visit events append values at the correct source lines for each order. Return snapshots precede pop snapshots; pop returns the active context to the suspended caller. Tree references remain unchanged throughout replay.

### Min Heap / Heapify

Bottom-up construction starts from the last internal parent. Comparisons explicitly record bounds checks, candidate comparisons, selected minimum and swaps. Heap elements have stable `h0…` identities independent of values, so duplicate values remain distinct. Array index i and tree position i always show the same element. Child indices are 2i+1 / 2i+2. Swapped object IDs move to new SVG positions using CSS transforms; arbitrary seeks replace the selected snapshot rather than undoing an animation. Completion validates parent≤child, preserving every input element. Heap order is explicitly distinguished from globally sorted order. Insertion is not implemented.

## Playback and data flow

```mermaid
flowchart LR
  Input[Validated input + built-in algorithm] --> Generator[Pure deterministic generator]
  Generator --> Trace[Bounded frozen trace]
  Trace --> Store[Zustand playback store]
  Clock[One lifecycle clock] --> Store
  Controls[Play / pause / previous / next / seek / speed / reset] --> Store
  Store --> Selected[One selected step]
  Selected --> SVG[SVG renderer]
  Selected --> Code[Read-only source + active line]
  Selected --> Memory[Variables / frames / objects]
  Selected --> Tutor[Deterministic explanation / prediction]
  Store --> Setup[Bounded setup localStorage]
  Setup --> Generator
```

The renderer never runs an algorithm. `createPlayback` owns trace, step, status and speed. `seek` validates bounds and pauses; stepping backward selects an earlier snapshot. Tick advances only while playing. Completion stops the clock; play from completion restarts at step zero. Reset keeps the current validated input. Loading a valid algorithm/input replaces the trace atomically and pauses; invalid generation never partially overwrites the trace. Input form errors pause current playback while retaining the last valid configuration. Speeds are exactly 0.5/1/1.5/2×, with a nominal 700ms semantic-step interval at 1×.

`connectPlaybackClock` subscribes only to changes that affect clock configuration. It clears its timer on pause/completion, algorithm replacement and cleanup. React owns the connection lifecycle and disconnects on subject switch/unmount. No DOM animation state is used as execution truth. Reduced-motion disables SVG movement transitions. Active source lines scroll within the read-only code container; semantic explanations are announced through a live region.

## Persistence and subject isolation

CS uses only `vibelearning.cs.workspace.v1`, distinct from Physics `vibelearning.workspace`. Saved fields are schema/algorithm version, selected algorithm, validated input, speed and current step index. No trace, in-flight request, clock status, credentials, generated prose or prediction grading is persisted. Restore revalidates metadata/input and regenerates the entire deterministic trace, checks the selected step, and never resumes playback. Corrupt/oversized/incompatible storage falls back to paused defaults with a visible notice. Browser storage failure leaves algorithms usable but shows a save warning. UI tab choice and uncommitted input drafts are not persisted. Only the currently selected CS algorithm setup is saved.

Physics proposals/lessons are not passed to CS, and CS has no mutation path into Physics runtime. Returning to Physics remounts its existing validated recovery transaction; it does not resume physical time or old AI proposal authority. Language and old Physics contracts are unchanged.

## AI and verification boundaries

**Live CS AI is explicitly disabled in this slice.** The right-hand Trace Tutor has functional local step, variable/reference, invariant, hint and prediction explanations. Prediction answers are calculated from trace events, with correct/retry feedback; they do not depend on an LLM. An unavailable live-AI control and explanatory text make the distinction visible. No fixture response is represented as Gemini, no credentials are read, and no direct/ungoverned network path was added.

The existing physics endpoint requires physics context and manifest verification. It must not accept an arbitrary CS-shaped snapshot. The local `CSExecutionContext` contains typed input, selected source/event/variables/object/reference/frame facts and one bounded learning question, not an unlimited trace. `validateExecutionContext` regenerates the local trace and rejects mismatches; it is not server-side verification and cannot authorize a future remote request.

Enabling live CS AI requires a dedicated strict server context contract, independent server replay/fixtures, task/scope schema in the existing gateway, existing shared identity/size/quota/budget/cancellation behavior, and typed factual claims checked against replay. Arbitrary prose is not automatically verified; it must be visibly advisory and contradictions must reject or fall back. Until server verification and failure/timeout/cancellation/contradiction tests exist, leaving the live control disabled is intentional. Existing physics model integration and governance are untouched.

## Extension guide

1. Add a bounded precise input and visualization-state variant only when needed.
2. Implement a pure validator/generator, meaningful invariants, pseudocode lines and educational metadata; register explicitly.
3. Reuse an existing renderer or provide an SVG binding that only consumes selected state.
4. Add input-specific deterministic checkpoints and object/variable inspectors.
5. Verify empty/edge/max inputs, independent results, every transition, immutability, random seek, limits and identity.
6. Add component/E2E flows, cleanup and persistence/version checks; run all Physics regressions.
7. Define migration/version policy rather than silently restoring incompatible traces.

User-code execution, new algorithms, cloud accounts and general AI orchestration remain separate future work, not hidden extension hooks that evaluate untrusted text.
