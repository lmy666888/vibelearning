# M2 security model and verification boundary

Date: 2026-10-28. **Live execution is disabled; sandbox safety and operational readiness are unverified.** This document describes actual code safeguards, required external controls and residual risks separately.

## Threat model and trust boundaries

Attackers control Python source, custom input, HTTP bodies/headers/cookies, repeated submissions and output inside the sandbox. They may attempt infinite loops, fork/memory/output bombs, network/file exfiltration, runtime escape, protocol forgery, hidden-case extraction, credential access, cross-session result access and stale UI feedback. Source must never execute inside FastAPI, on the host shell or inside the frontend. A Docker container alone is not a sufficient hostile-code boundary.

Trusted application: immutable registry/test versions, independent expected-result/comparator logic, request/admission/ownership code and response disclosure. Untrusted execution: all user code and data/stdout returned by its Python process. The independently isolated worker is a separate security boundary. No submitted text is interpolated into a shell. A fixed harness and helper source are sent to Judge0; code/input are stdin JSON. Each case is a new execution to avoid cross-test Python state. The application never accepts a client-selected runtime ID, resource limits, URL, harness, callback or compiler flags.

## What was actually verified locally

- Strict body/source/input/version/language/output contracts, preparse body cap, origin and local peer restriction.
- Separate signed ownership cookie (HttpOnly, SameSite=Strict, Secure over HTTPS), rejected forged/foreign result access and 404 disclosure boundary.
- Two-job admission and request windows, no unbounded queue, cleanup on cancellation, bounded result storage.
- Public/private catalog separation, semantic heap comparison, list cycles/invalid shapes, compact tree parser, safe verdict aggregation.
- Mock HTTP adapter checks version/runtime/auth/config gates, exact limit fields, polling, outage and timeout distinction, and delete attempts after cancellation/deadline.
- Strict output JSON rejects fake verdict fields/multiple documents/oversized data; server verdict is independently computed.
- Hidden submit responses do not return cases, debug text, raw exceptions or per-test artifacts. Public diagnostics include only bounded exception class and source line, not arbitrary messages/tracebacks.
- Source/draft/editor behavior and late-response/cancel paths tested without real hostile code.
- Static test confirms no host exec/eval/compile/subprocess call in executable `app/cs/*.py`. The remote harness text is never imported/executed by the app.

These are application/Mock tests. They do not prove Python actually ran, a loop was killed, memory was constrained or a worker cannot escape.

## Required real sandbox matrix — NOT EXECUTED

1. Verify exact Judge0 release 1.13.1 binary/image digest plus patched Python 3.13, kernel/isolate/cgroups and permissions; recheck current advisories. Upstream <=1.13.0 has known critical escape/SSRF issues; selecting 1.13.1 is a historical fix baseline, not a blanket security claim.
2. Run valid/incorrect/syntax/runtime solutions through real isolated execution; check list cycles, tree shapes and multiple valid heaps.
3. Infinite CPU loop, memory allocation, recursion, stdout/file exhaustion, fork/thread attempts: verify termination/limits, correct verdicts and no surviving tasks/files.
4. Deny network DNS/HTTP/metadata/service/Redis/database access at worker and host layers; test egress cannot be enabled by code.
5. Deny host filesystem, project checkout, application environment, secret mounts and Docker socket. Inspect `/proc`/environment boundaries and cross-case file/process isolation.
6. Test symlink/escape regressions, callback/additional-file/compiler-argument surfaces, unavailable backend, response/queue overload and authentication failures.
7. Test cancelling queued/running jobs, app disconnect/crash/restart, deletion failures, worker watchdogs and artifact cleanup. Job deletion may not kill an already-running process; wall/process/cgroup limits are the ultimate bound.
8. Adversarially verify the Python harness/protocol: monkeypatching/introspection, os-level writes, early exit, fabricated well-formed output. The application rejects verdict fields but cannot authenticate the provenance of data from the same hostile interpreter. Do not claim these tests passed.
9. Review ownership/session expiry, multiple workers, reverse-proxy identity, hidden-case oracle leakage and production access control.

No real sandbox is configured in this environment: Docker daemon socket is absent; podman/runsc/isolate were not found. No alternate unrestricted subprocess was created. All live execution acceptance items remain environment-blocked.

## Deployment policy and privileges

Preferred adapter target: private self-hosted Judge0 CE v1.13.1, with a reviewed custom Python 3.13 runtime, on a dedicated worker VM/host. Piston was considered as another execution-service option; it does not remove the need to validate its isolation/runtime and operate separate infrastructure, and was not installed or independently security-reviewed here. No claim is made that either is safe merely by default configuration.

Do not publicly expose Judge0 API/DB/Redis. Ingress must allow only FastAPI through private authenticated transport. Network policy denies worker outbound access, including app/API keys/DB/metadata. Use unique auth/authorization/store secrets with private secret management and redacted service logs; never frontend config. Runtime images need immutable digest pins and update/rollback ownership; current adapter version pin does not pin an actual deployed image. If upstream requires privileged containers, isolate them on dedicated disposable infrastructure and obtain a separate security/deployment review; do not grant app containers host privileges.

Application remains local-only/single-process for execution. Production is rejected before admission even if flags are set. This deliberately avoids pretending in-memory quotas and job results are distributed. Existing AI quotas do not authorize or meter code execution.

## Residual risks and limitations

- Remote harness executes alongside hostile Python. It is a correctness wrapper, not an isolation boundary or authenticity signature. A contestant can control observable output; tests/comparison establish bounded result behavior, not proof they followed a particular algorithm/function implementation.
- Raw sandbox stdout is untrusted; strict single-document shape protects application verdict parsing, but does not make returned prose/data intrinsically trustworthy.
- Aggregate pass counts/verdicts/job timing are a potential hidden-case oracle. Small private case sets and repeated-query limits are not a secure exam system or protection against hardcoded solutions. Raw hidden errors/artifacts are withheld, not magically secret from the program receiving its input.
- Cookie ownership is anonymous, not an account. Clearing cookies can obtain a new session; network/global budgets backstop local use. Proxy peers can group students; public rollout needs a separate trusted identity design.
- Best-effort delete is not guaranteed worker kill. Lost POST responses can leave bounded orphan jobs until hard deadline; crash recovery needs durable job IDs/watchdogs.
- Memory/TLE mappings and runtime language compatibility are only Mock-verified. Unexpected service statuses fail INTERNAL_ERROR.
- Local drafts contain user source; they are bounded, not encrypted. UI warns against credentials; there is no cloud account storage or automatic secret detector.
- Monaco is locally bundled and lazy loaded; explicit plaintext fallback covers initialization failure. Its large chunk and browser/accessibility behavior still need real-device review.

Dependency review during implementation: new Monaco pulled a DOMPurify version with audit findings; the existing jsdom path also had vulnerable undici. Exact compatible overrides select DOMPurify 3.4.17 and undici 8.12.3; npm audit then reported zero known findings. This is a point-in-time audit, not proof of future vulnerability absence. No automatic force upgrades were used.
