# M2 Online Judge implementation plan

Date: 2026-10-28. Baseline HEAD f63a0e647a8d74239a5264b2e47b5f7d8cad2a78; existing M1 changes, audit and Lorentz edit preserved. No commit/push/merge/deploy.

## Inspection and reuse

Reuse the CS catalog, pure reference traces, playback/store, SVG diagrams, lab surfaces and subject navigation. Keep Python judging separate from reference visualization. Extend FastAPI with a dedicated `app/cs/` module and separate judge resource admission. Preserve AI quotas and physics contracts. Reuse HTTPX and strict Pydantic conventions. Add only Monaco React integration and Monaco, configured as local assets/workers rather than a CDN.

## Execution choice and present blocker

Judge0 CE v1.13.1 (upstream commit prefix ffd7a48) is the preferred adapter target: Python support, isolate/cgroup limits and HTTP API. Its documented fixes make older <=1.13.0 unsuitable. Piston is an alternative but does not remove dedicated-host/runtime maintenance; a homemade subprocess/Docker-only executor is rejected. Version pinning is not a sandbox audit. Require a dedicated Linux worker host/VM, patched kernel/runtime, private authenticated endpoint and tested no-egress/no-host-mount policies. Language must identify patched Python 3.13; do not assume a bundled old runtime ID is safe.

Docker daemon is unavailable; no podman/runsc/isolate found. No secure execution target can be validated here. Implement API/editor/comparison/adapter and Mock tests, fail closed by default, expose disabled capability. Do not execute submissions on the host or a public service. M2 is incomplete until real isolated execution/resource/egress controls are verified.

## Contracts and flow

Public catalog: `shared/cs/problems.json`; private test repository: `backend/app/cs/problems/`. Five problem IDs cover reverse list, three traversal variants and semantic min-heap. Strict Python3/version/source/custom-case models; source <=20KB UTF-8, request <=64KiB, <=3 custom cases, <=64 input entries, tree depth<=16, <=64 output integers, output<=4KiB. GET problems/capabilities; POST run; POST submit returns async job; GET result; POST cancel. Distinct signed anonymous ownership cookie, ten-minute/128-entry bounded memory results. Production execution remains disabled without distributed admission/lifecycle.

Each case gets a fresh submission. Harness is constant server text; source/input travel as JSON stdin, never shell interpolation. Output is bounded untrusted JSON data; the server computes verdicts, never accepts an upstream ACCEPTED field. Hidden diagnostics are suppressed. Private-service adapter validates version/config/runtime and limits, polls with deadlines, attempts deletion on timeout/cancel; remote wall limits remain necessary. Two active jobs, per-session/network/global rate budgets, no unbounded queue. Run is bounded/cancellable synchronous; submit has background lifecycle. AI quota is not execution governance.

## Frontend

Add My Solution / Reference Visualization tabs preserving the reference default and tests. Monaco Python editor: local worker, theme, height, shortcuts, fallback textarea; bounded versioned per-problem drafts and explicit starter reset. Switching must preserve drafts; cancellation/late-response tokens prevent cross-problem feedback. Samples/custom tests/results are public only. Label reference traces as distinct from user execution.

## Verification and deployment gates

Test registry/version/input/compact trees, list cycle/invalid structure helpers, semantic heap comparator and verdicts. Mock private Judge0 transport for statuses/limits/polling/cancel/output; Mock adapter for API lifecycle/ownership/rates/redaction. No submitted-code host eval/exec/subprocess. Exercise Monaco/fallback/drafts/disabled state/run/submit/cancel/reference in frontend tests; run all existing regression commands in a nonsecret backend copy. Real isolated execution is explicitly environment-blocked, not passed. Do not deploy privileged workers in this project or expose their API. Protocol provenance, query leakage, multi-instance state and runtime/host maintenance require separate review.

References: https://github.com/judge0/judge0/releases/tag/v1.13.1 ; https://github.com/judge0/judge0/security/advisories ; https://ce.judge0.com/ ; https://github.com/judge0/judge0/blob/v1.13.1/judge0.conf ; https://github.com/suren-atoyan/monaco-react .
