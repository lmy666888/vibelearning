# CS Online Judge architecture — M2

Date: 2026-10-28. **Integration implemented; live execution disabled/unverified. M2 is not operationally complete.** Docker daemon is unavailable and no real isolated Python execution was performed. Mock tests do not certify the sandbox.

## Architecture and execution authorities

```mermaid
flowchart TD
  UI[Shared CS workspace] --> Editor[My Solution: local Monaco / fallback]
  UI --> Reference[Existing built-in TypeScript traces]
  Reference --> SVG[Reference SVG / variables / timeline]
  Editor --> API[FastAPI CS Judge API]
  API --> Boundary[64KiB body / local origin and peer / signed owner cookie]
  Boundary --> Admission[Separate Judge rate and concurrency admission]
  Admission --> Service[Bounded submission lifecycle]
  Public[Public metadata and sample cases] --> Service
  Private[Server-only hidden test repository] --> Service
  Service --> Adapter[ExecutionAdapter protocol]
  Adapter --> Judge0[Private authenticated Judge0 CE v1.13.1]
  Judge0 --> Worker[Dedicated isolated Linux worker / patched Python 3.13]
  Worker --> Data[Bounded untrusted output data]
  Data --> Compare[Server comparison and verdict aggregation]
  Compare --> Filter[Public run detail / hidden submit aggregates]
  Filter --> UI
```

Reference traces never represent submitted Python execution. Monaco edits text and does not execute Python. FastAPI never evaluates submitted code, starts a compiler/subprocess or contacts a public runner. Source/input travel only as JSON stdin to a private adapter; the trusted remote harness is constant source text plus trusted serialization helpers.

## Modules and contracts

`backend/app/cs/models.py` defines strict versioned CodingProblem, CodeSubmission, RunRequest, TestCaseResult, SubmissionResult and JudgeVerdict contracts. `ProblemVersion` is the exact literal `1`; unsupported fields/languages/versions reject. Internal frozen TestCase and ExecutionRequest/ExecutionResult separate public disclosure from sandbox details. `registry.py`, `serialization.py`, `comparator.py`, `judge.py`, `governance.py` and `execution/{base,judge0}.py` isolate responsibilities. The harness is text, not an imported application module.

Public metadata lives in `shared/cs/problems.json` and is shared with frontend. Hidden inputs are exclusively in `backend/app/cs/problems/hidden.json`; no route, frontend import or response exposes them. Registry definitions are versioned/frozen at model boundaries, internal cases use immutable tuples and public metadata requests return detached model copies.

Three problem families use five stable IDs:

- `reverse-linked-list`: `Solution.reverseList(head)`, provided ListNode, serialize returned valid finite list with cycle/node-count/type/value checks.
- `tree-preorder`, `tree-inorder`, `tree-postorder`: `Solution.preorderTraversal(root)` etc.; return a Python list of node values. TreeNode is provided. Compact queue-based level-order serialization consumes child slots only for actual parents; null children do not consume their own descendant slots. Null roots/orphan descendants reject. This is not array-index heap representation.
- `min-heap`: `Solution.buildMinHeap(values)` returns a Python list. Comparison checks exact multiset/length plus parent≤child; it accepts multiple valid layouts, including sorted arrays. It does not require the reference visualizer's exact swaps.

The harness version is 1. Its program output is never a server verdict. Strict JSON allows only protocol/output/stdout/error; fake verdict fields, multiple JSON documents, malformed/nonfinite/oversized results reject. The server compares returned bounded integers against its own authorized cases. This is data/protocol validation, not cryptographic proof the Python method produced a value; hostile Python can tamper with its own interpreter. See security residual risks.

## API and lifecycle

| Endpoint | Behavior |
|---|---|
| GET `/api/v2/cs/problems` | Public metadata/examples; never hidden cases |
| GET `/api/v2/cs/capabilities` | Disabled by default; configuration availability is distinct from per-execution preflight and real security validation |
| POST `/api/v2/cs/run` | Samples plus ≤3 custom inputs; bounded synchronous async I/O, per-visible-case outputs and safe diagnostics |
| POST `/api/v2/cs/submit` | Server cases; 202 with submission ID/state; background bounded task |
| GET `/api/v2/cs/submissions/{id}` | Same signed anonymous owner only; otherwise identical 404 |
| POST `/api/v2/cs/submissions/{id}/cancel` | Same owner; cancel task and attempt remote cleanup |

Lifecycle: QUEUED → RUNNING → COMPLETED, or CANCELLED. No unbounded local queue. Priming ensures a background task has armed its cleanup before start returns; even cancellation before first execution releases admission. Maximum 128 in-memory records with ten-minute expiry, source is not persisted in result records (active task memory temporarily holds it until execution completes). Restart loses history and signed-session continuity. Only a single-process local development configuration is supported; production admission is deliberately closed.

Run disconnect cancels its request task and remote adapter. Submit survives its HTTP response and requires explicit cancel; frontend cancels when switching problem/view/subject or cancelling. A response lost before the browser receives its ID cannot guarantee immediate remote cancellation; hard deadlines remain necessary. Client uses abortable polling and drops stale/problem-mismatched results. Backend shutdown cancels active jobs.

## Resource bounds and verdicts

| Resource | Implemented/configured bound |
|---|---|
| Source | 1–20000 UTF-8 bytes, no NUL |
| API body | 65536 bytes before parse, including chunked body |
| Custom inputs | ≤3 arrays, each ≤64 entries; integer −999…999; null only in valid trees |
| Tree | Real node depth≤16; structurally valid compact encoding |
| Returned values | ≤64 bounded integers |
| Output | stdout capture≤4096 characters; protocol≤8192 bytes; service response≤32768 bytes |
| Sandbox request | CPU 1s, wall 3s, memory 65536KB, stack 8192KB, process/thread count 1, file size 8KB, network disabled, one run |
| Adapter deadline | 8s per case including preflight/queue/poll; 2s HTTP I/O timeout |
| Submission | 45s total; per-case fresh sandbox; Submit stops on first failure, Run continues student failures (stops on infrastructure error) |
| Admission | 2 active jobs; 5 requests/session/minute, 20/session/UTC day, 10/network/minute, 100 global/UTC day |
| Browser | 55s request deadline, bounded polling, explicit cancel and dropped late responses |

Admission/cookies/body limits/comparison/response filtering are exercised locally with Mock upstream. Sandbox CPU/memory/filesystem/network/process constraints are **configured in the adapter, not verified on a real worker**.

Verdicts: ACCEPTED, WRONG_ANSWER, TIME_LIMIT_EXCEEDED, MEMORY_LIMIT_EXCEEDED, RUNTIME_ERROR, COMPILATION_ERROR, INVALID_SUBMISSION, INTERNAL_ERROR. Invalid requests return 422 `invalid_submission`/safe validation errors rather than inventing an execution result. Judge0 timeout status maps to TLE; compile/syntax to compilation error; runtime statuses to runtime error; explicit memory metadata/harness MemoryError to MLE. Queue/network/adapter deadline/unknown service statuses map to INTERNAL_ERROR, never Wrong Answer. Python memory classification on real Judge0 still requires validation; no generic signal is assumed to prove MLE.

## Disclosure policy

Run: visible/custom input, expected (or one valid heap), actual output, bounded debug stdout, safe exception class and solution line, duration/memory when supplied. No raw traceback, harness source, provider/service tokens, arbitrary exception message or service response is exposed.

Submit: aggregate verdict, passed/total, job wall duration and fixed diagnostic only. `cases=[]` even for visible failures. Hidden stdout, actual/expected input/output, exception detail, per-test timings and worker artifacts remain private. Aggregate success/count/timing can still reveal information over repeated queries; limits mitigate but do not eliminate an oracle. Source/hidden results are not logged.

## Editor, drafts and UI

`frontend/src/cs/judge/` contains typed client/catalog, CSCodeEditor, lazy MonacoPython, CodingPanel and per-problem draft persistence. Monaco 0.57.0 with @monaco-editor/react 4.7.0 is installed locally; Python registration and bundled editor worker do not use CDN scripts. Theme shares VibeLearning surfaces. Height 240–800px, Python highlighting, line numbers, indentation, brackets, undo/redo, keyboard run/submit and accessible fallback are provided. Monaco is a separate lazy chunk; the build warns about its size (~2.7MB minified, ~699KB gzip), a performance limitation rather than a disabled feature.

Drafts use a distinct versioned key, at most five 20KB sources. Each change saves its problem-specific draft; in-memory fallback preserves edits across view/problem switches if browser storage fails. Starter replacement requires an explicit local UI action. Unsaved storage failures warn before browser exit. Do not enter credentials into source; no application secrets are populated. Reference playback remains the initial/default view for compatibility; choose My Solution to edit.

## Deployment and activation gates

No sandbox was deployed. The adapter pins service version 1.13.1 and checks patched Python 3.13 identity, authentication challenge, network/callback/argument/compiler/additional-file restrictions and deletion support. `deploy/judge0-policy.conf.example` is a policy checklist, **not a runnable deployment**. Do not copy upstream privileged Compose into the app host or mount the Docker socket/project/secrets.

Before activation, provision a dedicated private Linux execution host/VM and privately built/pinned runtime image; review its exact digest and patched kernel/isolate/cgroups/seccomp/LSM configuration. Restrict ingress to FastAPI and deny egress at host/network layers independently of submission flags. Configure auth/authorization secrets out of Git, cleanup/artifact retention, worker limits and watchdogs. The standard Judge0 bundled Python must not be assumed current. Upstream may require privileges/cgroup settings; no privileged worker is authorized in this development task.

Application configuration names: `JUDGE_ENABLED`, `JUDGE_SANDBOX_VERIFIED`, `JUDGE0_URL`, `JUDGE0_AUTH_TOKEN`, `JUDGE0_PYTHON_LANGUAGE_ID`. Defaults are disabled. An attestation flag records an operator assertion, not an automated security certification. Config must name an explicitly private endpoint, no embedded credentials/queries/fragments. In production the API fails closed regardless of these flags until shared admission/job ownership/cancellation and access controls are implemented. Do not enable merely by changing flags without running the documented real security verification matrix.

Primary references: [Judge0 v1.13.1 release](https://github.com/judge0/judge0/releases/tag/v1.13.1), [security advisories](https://github.com/judge0/judge0/security/advisories), [API](https://ce.judge0.com/), [pinned config](https://github.com/judge0/judge0/blob/v1.13.1/judge0.conf), [Monaco React](https://github.com/suren-atoyan/monaco-react).
