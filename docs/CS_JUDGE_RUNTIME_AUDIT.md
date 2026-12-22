# CS Judge runtime audit — M2.1

Audit performed: 2026-10-28 (America/New_York). The requested `2026-10-29-judge-runtime.md` filename is retained for the milestone log, whose body records the actual date.

Baseline: `feat/release-hardening-scientific-qa`, HEAD `f63a0e647a8d74239a5264b2e47b5f7d8cad2a78`; 322 nonsecret tracked/untracked file hashes stored outside the project. Existing M1/M2/localization work and the user's Lorentz whitespace edit are retained.

## Actual state and gaps

| Module | Actual status | Gap / minimal change |
|---|---|---|
| Pydantic source/input/version models, registry, semantic heap comparator | Implemented, mocked/unit tested | Retain contract; independent server comparison must remain the only correctness authority. |
| Judge service, signed owner cookie, separate admission, bounded records/polling/cancel | Implemented, mocked/unit tested | Test cancelled jobs, incomplete execution and adapter attempts to confer Accepted. |
| Judge0 adapter | Implemented, HTTP Mock tested | Add real smoke probe, bounded response validation and cleanup-task guarantees. |
| Capability endpoint | Configuration-only, unsafe as readiness evidence | Separate configured/reachable/smoke-passed/current-ready states, finite cache lifetime, single-flight checks and bounded retry. Gate Run/Submit on current readiness. |
| Monaco and Run/Submit | Implemented and mocked | Preserve drafts/results/trace; localized readiness state/retry; actual browser acceptance requires a real approved backend. |
| Harness | Server-controlled transport, hostile Python interpreter | A wrapper is not a security boundary. Bounded protocol rejects verdict fields, but same-interpreter introspection/monkeypatching cannot attest the origin of a returned value. Explicit residual risk; no security certification. |
| Real execution infrastructure | Not configured | Docker Desktop initially stopped; ordinary start succeeded. Docker 29.7.2, Darwin arm64 host, runc only. No gVisor/runtime service or reviewed Python image exists. No privileged workers started. |
| Real isolation/verdict/latency/browser acceptance | Not executed | Require dedicated reviewed Linux execution infrastructure; do not substitute a host subprocess, plain runc runner or public Judge0 endpoint. |

## Backend choice and verified upstream evidence

Preferred compatibility target remains private Judge0 CE 1.13.1, with a separately maintained patched Python 3.13 runtime. The upstream release page currently lists 1.13.1; that is a compatibility baseline, not proof of ongoing patch coverage. Its published critical advisories describe sandbox escape/SSRF problems in older configurations. The official Compose configuration grants **privileged** to server and workers and publishes the API on all interfaces. It is not suitable for silently starting on this workstation. Current image tags must not be used as immutable production pins. Judge0 is GPLv3; distribution/modification obligations require review before shipping an execution-service derivative.

Piston's official Compose also uses privileged mode, so it does not remove the local safety blocker. gVisor requires a reviewed Linux runtime installation not present in Docker Desktop here. Wasmtime is a maintained capability-oriented alternative, but no reviewed CPython WASI artifact or provider-compatible service exists in this project; building a new execution platform is not treated as an automatic safe fallback. No alternative was installed or asserted secure.

Sources checked:
- https://github.com/judge0/judge0/releases
- https://github.com/judge0/judge0/security/advisories
- https://raw.githubusercontent.com/judge0/judge0/v1.13.1/docker-compose.yml
- https://raw.githubusercontent.com/judge0/judge0/v1.13.1/judge0.conf
- https://raw.githubusercontent.com/judge0/judge0/v1.13.1/LICENSE
- https://raw.githubusercontent.com/engineer-man/piston/master/docker-compose.yaml
- https://docs.wasmtime.dev/cli-options.html

## Implementation sequence

1. Preserve all application features, API identities and default-off execution.
2. Implement cached, expiring, single-flight readiness with an actual fixed Python smoke request through the existing adapter. Configuration flags alone never enable Run/Submit.
3. Require readiness at actual admission, invalidate it after infrastructure failure, bound probes/retries and prevent cancellation/stale configuration from enabling execution.
4. Harden independent verdict aggregation and adapter response/cleanup behavior; retain hidden-test disclosure rules.
5. Add semantic translated readiness labels/retry and strict optional capability metadata, without extending raw-string compatibility for new features.
6. Provide opt-in real integration/browser/security verification entry points and a reproducible private-service runbook. Unavailable real tests must skip explicitly or fail their opt-in prerequisite, never pass through mocks.
7. Run full mock regressions and science/AI checks. Report M2.1 as **partial** until the actual isolation/runtime acceptance matrix passes.

No Docker socket is mounted into the application. No application/source/credential mounts are created. No student code is run on this host. No privileged operation, Git commit/push/merge or public deployment is performed.

## Final delivery decision (2026-10-29)

The user confirmed no private runtime exists and requested partial delivery, then stopping. Adapter/readiness/governance/UI/mock work is complete for review; actual runtime/verdict/security acceptance is blocked. See the development log for exact per-milestone file inventory and the security verification document for actual pass/skip counts. No unknown endpoint, guessed language ID or fictitious credential path is configured.
