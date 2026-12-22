# M2.1 — Security Verification and Acceptance Gates

> M2.2 update (2026-10-29): this is the historical M2.1 record. Current Judge0 function execution is hard-blocked as `result_unverified`, even after smoke; separate authorization tokens and configurable reviewed Python versions are supported. See [current trusted verdict design](CS_JUDGE_TRUSTED_VERDICT_DESIGN.md) and [M2.2 deployment/approval plan](CS_JUDGE_M22_DEPLOYMENT_PLAN.md).

**Partial Delivery / Secure Runtime Blocked — 2026-10-29.** The user confirmed no usable private Judge0 service, Python language ID or auth-file path exists. No example address, guessed ID or fabricated credentials were used to connect. No privileged container or host security change was authorized or performed.

## Configured / tested / not verified

| Control | Implementation | Actual evidence / remaining gate |
|---|---|---|
| Default-off and production block | Enabled; requires valid private settings and operator attestation | Unit/API/browser verified disabled path. A flag alone never enables execution. |
| Actual readiness smoke | Implemented; fixed trusted source, metadata/config checks, challenge and bounded deadline | Mock tests pass. Actual local backend returns disabled; CLI exit 2. No real smoke executed. |
| Independent verdict | Server compares outputs; adapter Accepted and incomplete sets rejected | Unit tests pass; genuine external verdict acceptance not executed. |
| Input/output/protocol bounds | Strict schemas and bounded wire JSON, no diagnostic/credential leakage | Unit/mock tests pass; actual fd output and abuse behavior pending. |
| Quotas/cancellation | Existing local admission plus probe limits and invalidation | Mocked lifecycle/concurrency tests pass; worker cancellation/cleanup pending. |
| CPU/memory/process/file limits | Adapter sends bounded values | NOT VERIFIED on a worker. A JSON limit is not enforcement evidence. |
| Network isolation | Request disable-network and preflight policy | NOT VERIFIED. Needs controlled canary plus independent worker firewall evidence. |
| Filesystem/process isolation | Must be supplied by reviewed external worker | NOT VERIFIED. No container launched, no mount/socket exposure introduced. |
| Python return provenance | Same-interpreter wrapper and strict schema | **UNRESOLVED**. Introspection/monkeypatching can compromise trust in returned values. Real hard-gate test remains unexecuted. |
| Credentials | Private token file supported, repr redacted, headers never returned | Temporary fake-token fixture only in tests; no real token read/printed. `.env` ignored and untracked verified. |

A Python sandbox is the isolation boundary. A wrapper, AST/import denylist, config flag, Docker presence or smoke pass is not a security proof. Adapter version checks also do not establish vulnerability patch coverage.

## Executed verification

- Pytest in a project-external sanitized copy, no `.env`, no bytecode or cache in the project: **526 passed, 24 skipped, 1 deselected** (2.44 s). Skips: 21 real Judge tests and 3 dedicated Redis integration tests. The Git-ignore test was deselected only because the isolated copy has no `.git`; equivalent original-tree ignore/untracked checks passed separately.
- Focused existing Judge plus new readiness suite: **95 passed** (71 existing +24 readiness cases).
- Vitest: **326 passed**, no failures.
- Playwright Chromium/Firefox/WebKit: **222 passed, 6 skipped**, no failures/flakes. Six skips are 2 real-runtime cases across 3 browsers. Mock readiness is not actual runtime proof.
- TypeScript `--noEmit`: passed. Production build to `/tmp/vibelearning-m21-build`: passed. Large main/Monaco chunks remain a performance warning.
- `npm audit --json`: 0 known vulnerabilities at execution time; this covers frontend package advisories, not worker image safety.
- Scientific regression: all six existing domains pass deterministic checks. Offline AI evaluation ran 336 candidate/preflight cases, not Gemini accuracy or live generation.
- Actual separate FastAPI + Chromium + local Monaco, no API mocks: disabled service, disabled Run, draft retained after retry, Chinese/English status and reference playback work; **0 student execution POSTs**. Screenshots: `docs/screenshots/judge-runtime/disabled-en.png`, `disabled-zh-CN.png`.
- Actual local readiness CLI: exit **2**, disabled, configured/reachable/smokePassed/isolationAttested/ready all false.
- Actual metadata HTTP latency (10 local requests): median 1.126 ms, maximum 3.349 ms. **Python execution latency NOT MEASURED.**

## Real acceptance matrix — NOT EXECUTED

`backend/tests/test_cs_judge_live.py` contains 21 opt-in actual HTTP cases: five correct official suites; three wrong-answer cases; syntax/runtime/timeout/memory/output/fd forgery classifications; printed verdict forgery; invalid input; cancel; synthetic environment/host/ephemeral filesystem canaries; fork; controlled network egress; same-interpreter harness forgery. They use no execution adapter mocks and do not run student source on the host. Opt-in without actual readiness fails before student dispatch. These are prepared tests, not passing evidence. The filesystem canary probes only synthetic nonsecret files; passing it would not alone prove all mounts inaccessible.

`frontend/e2e/judge-live.spec.ts` has real Monaco Run/Submit/wrong-answer/syntax/bilingual/draft/reference journeys for desktop/mobile. Not executed; no mock replaces its HTTP calls. Current Playwright config includes three browsers, hence six default skips. Use Chromium serially for first real acceptance, after dedicated quotas reset. Additional quota-aware orchestration/observations may be required before the complete matrix can pass.

Before exposing execution, an operator must independently review worker kernel/runtime/image digests, patched Judge0 and Python, nonprivileged or separately authorized containment, read-only/minimal mounts, absence of app/secret/Docker-socket mounts, capabilities/seccomp/namespaces, cgroups/pids, deny-egress policy, job cleanup, service authentication and rate limits. This workstation only has runc; no reviewed external service exists. Official Judge0 and Piston Compose privileged workers were not started.

## Release decision

M2.1 is a reviewable adapter/readiness/governance/UI/mock delivery, **not a fully functional secure Online Judge release**. Keep Run/Submit disabled. No public grading, sandbox certification, real verdict correctness or runtime latency claim. M3 is not started; runtime and provenance are blocking dependencies for features that trust student execution.
