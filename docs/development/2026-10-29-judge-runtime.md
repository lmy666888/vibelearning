# 2026-10-29 — M2.1 Secure Online Judge Runtime Integration

## Objective and delivery decision

Connect the existing CS Judge architecture to an independently isolated Python 3.13 execution service without changing Physics, reference traces, contracts or localization. Initial inspection began 2026-10-28; final verification/delivery is 2026-10-29 (America/New_York).

The user confirmed no actual private Judge0 endpoint, language ID or auth-file path exists and authorized **Partial Delivery / Secure Runtime Blocked**, then stopping. No guessed service, credentials, privileged container, host safety change, deployment or Git commit/push/merge.

## Implemented

- Expiring bounded single-flight actual-smoke readiness and health/retry API. Flags alone cannot enable execution; startup/admission gates and configuration/failure invalidation.
- Private Judge0 adapter remains configurable; optional private token file, strict bounded protocol, safe metadata validation and cancellation/cleanup tasks. No host student execution.
- Server-only correctness authority: adapter Accepted is rejected, incomplete cases cannot pass.
- Semantic Chinese/English readiness/error states, bounded API reader, retry, expiry disabling; drafts/reference state preserved.
- Separate readiness mocks, opt-in actual HTTP security/verdict tests and real Monaco journeys. Default skips are explicit, not a fake backend.
- Nonsecret readiness CLI, default-off config template, architecture/audit/security/setup documentation and actual disabled-path screenshots.

## Architecture decisions and known limits

Keep existing `/api/v2/cs` problem/submission API and single-process local governance. Judge0 1.13.1/Python3.13 is a compatibility target, not security certification. Official Judge0/Piston privileged workers were rejected for unauthorized local setup; ordinary Docker Desktop start succeeded, runc only, no images pulled or containers started. No real execution service exists.

Requests carry resource limits, but worker enforcement is unverified. Same-interpreter Python harness cannot independently authenticate returned data against introspection/monkeypatching; hard real forgery gate remains unresolved. One token is currently used for both Judge0 auth headers. Probe budgets are cooldown/single-flight, separate from local student daily quotas. State/quotas remain memory-only/local-only; production execution is blocked.

## Actual verification

| Check | Actual result |
|---|---|
| Backend isolated copy, `python -B -m pytest -p no:cacheprovider -q -k 'not test_backend_env_is_ignored_and_not_tracked'` | 526 passed,24 skipped,1 deselected;2.44s |
| Focused Judge/readiness | 95 passed |
| Vitest | 326 passed,0 failed |
| Playwright all 3 browsers | 222 passed,6 skipped,0 failed/flake;141.86s |
| TypeScript noEmit | Passed |
| Production build to external `/tmp` directory | Passed; main702.45kB and lazy Monaco2718.58kB minified chunk warnings |
| npm audit | 0 known frontend dependency vulnerabilities |
| Science validation | All 6 existing domains passed |
| Offline AI evaluation | 336 deterministic preflight cases; not live Gemini or semantic accuracy |
| Actual FastAPI/Chromium/Monaco disabled path | Passed; no API mocks; no student execution POST; bilingual status/draft/reference preserved |
| Actual readiness CLI | Exit2, disabled, all operational flags false |
| Actual Python verdict/security/latency | NOT EXECUTED: no reviewed real service |

Backend skips:21 opt-in real Judge cases plus3 dedicated Redis cases. Browser skips:2 real-runtime cases ×3 browsers. Git-ignore test excluded only in external no-Git copy; original `.env` ignored/untracked checked separately. Test/import environments exclude `.env` and do not expose keys. No new dependency installed. No live Gemini request was necessary or executed in M2.1.

Measured local GET capabilities latency:10 requests, median1.126ms,max3.349ms; **not Python execution latency**. Security evidence separates configured controls from mocked checks and unverified runtime enforcement.

## Bugs found and fixed in partial delivery

- Configuration flags were previously treated as capability; actual readiness is now required.
- Retry initialization infinity arithmetic and close/probe task races corrected.
- Stale cached ready/in-flight results after configuration or infrastructure failure are revoked.
- Unbounded/malformed/duplicate JSON and adapter-conferred Accepted are rejected.
- Retry/expiry/provider errors retain editor draft and reference state, with semantic translations.

## Files / evidence

See `CS_JUDGE_RUNTIME_AUDIT.md`, `CS_JUDGE_RUNTIME_ARCHITECTURE.md`, `CS_JUDGE_RUNTIME_SECURITY_VERIFICATION.md`, `CS_JUDGE_LOCAL_SETUP.md`, plus the exact M2.1 change inventory below. Existing M1/M2/localization changes were already uncommitted and are not attributed wholesale to this milestone. Original Lorentz edit retained unchanged.

## Next priorities — not executed

Obtain independently reviewed private service and real runtime ID/auth-file path; verify patch/isolation/control evidence; then run bounded actual smoke, quota-aware real verdict/error/cancellation/security matrix, resolve output provenance, and run real desktop/mobile Monaco acceptance. Only after these pass can actual runtime readiness/M3 dependencies be reconsidered. No M3 implementation started.

## Git status

Branch `feat/release-hardening-scientific-qa`, unchanged HEAD `f63a0e647a8d74239a5264b2e47b5f7d8cad2a78`. No new commit hash, push, merge, PR or deployment. Changes remain local and reviewable.

## M2.1 change inventory (compared with pre-task file hashes)

Modified existing local files:

- `backend/app/cs/api.py`
- `backend/app/cs/execution/judge0.py`
- `backend/app/cs/judge.py`
- `frontend/e2e/judge.spec.ts`
- `frontend/src/cs/judge/CodingPanel.tsx`
- `frontend/src/cs/judge/client.ts`
- `frontend/src/cs/judge/contracts.ts`
- `frontend/src/i18n/locales/en/judge.json`
- `frontend/src/i18n/locales/zh-CN/judge.json`
- `README.md`
- `backend/app/main.py`

Added files:

- `backend/app/cs/readiness.py`
- `backend/tests/test_cs_readiness.py`
- `backend/tests/test_cs_judge_live.py`
- `frontend/src/cs/judge/readiness.test.tsx`
- `frontend/e2e/judge-readiness.spec.ts`
- `frontend/e2e/judge-live.spec.ts`
- `scripts/check_judge_runtime.py`
- `deploy/judge-runtime.env.example`
- `docs/CS_JUDGE_RUNTIME_AUDIT.md`
- `docs/CS_JUDGE_RUNTIME_ARCHITECTURE.md`
- `docs/CS_JUDGE_RUNTIME_SECURITY_VERIFICATION.md`
- `docs/CS_JUDGE_LOCAL_SETUP.md`
- `docs/development/2026-10-29-judge-runtime.md`
- `docs/screenshots/judge-runtime/disabled-en.png`
- `docs/screenshots/judge-runtime/disabled-zh-CN.png`

No pre-task baseline file was deleted. Existing unrelated edits were preserved; the baseline comparison distinguishes this delivery from the earlier uncommitted milestones.

## Final review and cleanup

Compared 322 pre-task safe file hashes: no deleted baseline file; original Lorentz user edit preserved exactly. M2.1 modifies 11 pre-existing local files and adds 15 files (including two screenshots); inventory above. Recognized private-key/GitHub/Google/OpenAI token patterns:0 matches across24 changed/new text files; this is a bounded pattern check, not proof against every possible secret format. `.env` remained ignored and untracked. `git diff --check` passed. Temporary verification services on ports8017/5176 stopped; existing user services untouched. Ordinary Docker Desktop startup was used for inspection only; no worker/image/container was deployed. HEAD/branch unchanged, no Git commit/push/merge.
