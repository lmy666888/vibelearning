# M2.1 — Execution Runtime Architecture

> M2.2 update (2026-10-29): this is the historical M2.1 record. Current Judge0 function execution is hard-blocked as `result_unverified`, even after smoke; separate authorization tokens and configurable reviewed Python versions are supported. See [current trusted verdict design](CS_JUDGE_TRUSTED_VERDICT_DESIGN.md) and [M2.2 deployment/approval plan](CS_JUDGE_M22_DEPLOYMENT_PLAN.md).

Status: **Partial Delivery / Secure Runtime Blocked**. Verification completed 2026-10-29 (America/New_York). No real isolated execution service is available; no Python execution success or sandbox certification is claimed.

## Actual data flow

```mermaid
flowchart LR
  M[Local Monaco / Python draft] --> C[Typed bounded HTTP client]
  C --> B[FastAPI CS boundary: origin, local peer, body, owner]
  B --> R[Expiring readiness and admission]
  R --> J[JudgeService: quota, jobs, cancellation]
  J --> A[Private Judge0 adapter]
  A -. not configured .-> S[Independent reviewed execution service]
  S -. bounded wire result .-> V[Server comparison and aggregation]
  V --> C
  T[Deterministic reference trace] --> U[Reference visualization]
```

Reference trace is not a student execution trace. Student code is sent only to a separately configured private execution service, never to FastAPI exec/eval/subprocess. The trusted Python harness is transported as source; student source/input is JSON stdin inside that external interpreter. No runtime is deployed by this change.

## API contract

Existing prefix `/api/v2/cs`, problem IDs/version `1`, `python3`, request/response and verdict identities remain unchanged.

| Endpoint | Meaning |
|---|---|
| GET `/problems` | Public problem metadata; hidden cases remain server-only. |
| GET `/capabilities` | Cached metadata only; never launches a probe or student code. |
| POST `/readiness` | Explicit bounded trusted smoke retry; returns capabilities, not a submission. |
| GET `/health` | Cached readiness; HTTP 503 when not ready. |
| POST `/run` | Existing synchronous visible/custom cases. Unready returns 503. |
| POST `/submit` | Existing 202 queued private job; unready returns 503. |
| GET `/submissions/{id}` | Owner-scoped job result, no source or hidden case disclosure. |
| POST `/submissions/{id}/cancel` | Owner-scoped best-effort cancellation/cleanup. |

Capability schemaVersion remains 1; optional additive `readiness` has `status`, `configured`, `reachable`, `smokePassed`, `isolationAttested`, `ready`, `checkedAt`, `expiresInSeconds`, `retryAfterSeconds`. Old clients retain `executionEnabled`; current UI validates the new fields and fails closed on inconsistent ready flags. Job states stay QUEUED/RUNNING/COMPLETED/CANCELLED. Infrastructure failure uses INTERNAL_ERROR, not a new FAILED state.

## Readiness versus security

Stages: disabled, invalid_configuration, configured, verification_required, checking, unreachable, incompatible, smoke_failed, ready, stale. Configuration alone cannot produce ready. An operator attestation plus enforced service authentication, Judge0 1.13.1 metadata/config compatibility, Python 3.13.x identity and a real fixed bounded Python smoke result are required. Attestation is not independent isolation evidence; a successful smoke does not certify security.

Cache TTL 15 seconds, probe cooldown 10 seconds, probe deadline 12 seconds, one shared probe task. Metadata cannot trigger execution. Startup may run one trusted probe when configured/attested. Disconnect does not cancel a shared probe; shutdown/configuration rotation invalidate it. Active student leases suppress new probes. Probes are separate from student daily budgets, single-flight and cooldown-bounded; this is not a distributed/global probe budget. Admission can refresh stale readiness. Already admitted bounded jobs survive TTL expiry, but configuration changes/infrastructure failure revoke their authorization, including in-flight returned results.

The UI expires readiness, disables new Run/Submit, translates error codes, preserves drafts/custom inputs/results and reference playback, and provides explicit retry. Errors never expose private endpoint details or credentials. No availability fallback fabricates a Python verdict.

## Execution and resource boundaries

Current local student limits: 2 concurrent jobs; per session 5/minute and 20/day; per network 10/minute; global 100/day. In-memory results capped at 128 records/10-minute TTL. Single-process/local-only implementation: no production or multiworker guarantee.

Adapter requests 1 CPU second, 3 wall seconds, 64 MiB memory, 8 MiB stack, 1 process/thread, 8 KiB file limit, networking disabled. HTTP timeout 2 seconds, case deadline 8 seconds, job deadline 45 seconds, cleanup at most 2.5 seconds. These are requested limits; enforcement is **unverified** without a real sandbox. Cancellation and DELETE are best-effort; external wall limits and host cleanup are mandatory.

Source <=20 KiB UTF-8, HTTP request <=64 KiB, <=3 custom cases, structures <=64 elements and bounded values/depth. Student diagnostic output <=4 KiB, execution wire <=8 KiB, provider JSON <=32 KiB; frontend response stream <=64 KiB. Protocol rejects duplicate keys, malformed envelopes, nonfinite metadata and verdict injection. Independent server comparison is the only correctness authority; adapters cannot confer Accepted, and incomplete case sets cannot be Accepted.

**Residual blocking risk:** trusted harness and hostile code share one Python interpreter. Protocol validation and server comparison do not prove returned data came from the requested function rather than introspection/monkeypatching. The real harness-forgery test is a hard acceptance gate, not xfail. Public/graded assessment is unsupported until provenance and isolation gates are resolved.

## Main files

- `backend/app/cs/readiness.py`: bounded operational state and pinned adapter leases.
- `backend/app/cs/execution/judge0.py`: private service authentication/preflight, protocol and resource requests.
- `backend/app/cs/{api,judge,governance,models}.py`: contract, independent verdicts, local admission.
- `frontend/src/cs/judge/{contracts,client,CodingPanel}.tsx` (contracts/client use `.ts`): localized fail-closed interaction.
- `backend/tests/test_cs_{readiness,judge_live}.py`, `frontend/e2e/judge-{readiness,live}.spec.ts`: mocks and opt-in actual acceptance are separate.

See [security evidence](CS_JUDGE_RUNTIME_SECURITY_VERIFICATION.md) and [operator steps](CS_JUDGE_LOCAL_SETUP.md). No new dependencies, public deployment or Git operation was performed.
