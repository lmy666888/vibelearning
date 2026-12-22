# 2026-10-28 — M2 Python Online Judge integration

## Outcome and acceptance boundary

**Code/editor/Judge integration delivered; M2 is incomplete and live judging remains disabled.** No real isolated Python execution backend was available: Docker daemon socket could not be reached, and podman/runsc/isolate were not found. No submitted code was executed on the host or sent to a public runner. No production or privileged sandbox deployment was performed. All execution-related pass/fail tests below use a Mock adapter or Mock Judge0 HTTP, not a real Python runtime.

## Baseline and preservation

Current branch `feat/release-hardening-scientific-qa`, HEAD `f63a0e647a8d74239a5264b2e47b5f7d8cad2a78`. M1 changes were uncommitted; preserved and extended. Existing Lorentz whitespace edit, six scientific engines/contracts, original tests, M1 development log and audit report were not overwritten. No reset/stash/commit/push/merge/deploy. Baseline hashes were captured for 263 nonsecret tracked/untracked files before implementation. Actual environment/secret values were not read or printed.

## Features implemented

- Local Monaco 0.57.0 / React integration 4.7.0, Python registration, bundled worker, VibeLearning dark theme, line numbers, indentation/brackets, undo/redo, adjustable height, Ctrl/Cmd run/submit and plaintext fallback.
- Versioned bounded per-problem local drafts with in-memory fallback when storage fails, explicit starter replacement and unsaved warning.
- My Solution / Reference Visualization tabs; reference remains default for M1 compatibility. Built-in TypeScript snapshots are clearly distinguished from submitted Python.
- Public versioned metadata for reverse list, three traversal variants and semantic min heap; provided ListNode/TreeNode signatures, compact queue tree format, visible samples and custom inputs.
- FastAPI problems/capabilities/run/async submit/result/cancel API, strict models, dedicated request/session/origin/admission/lifecycle/storage bounds, same-owner results and shutdown cleanup.
- Private server fixtures, trusted remote harness, list cycle/invalid structure checks, independent traversal expected values and semantic heap comparison accepting multiple valid arrays.
- Private Judge0 adapter target 1.13.1 with patched Python 3.13/config/auth challenge gates, explicit per-execution resource requests, bounded polling, status mapping and best-effort remote deletion.
- Submit suppresses all per-case data; Run shows public/custom output and bounded safe exception class/source line. Raw hidden stderr/tracebacks/harnesses never reach public results.
- Production execution explicitly blocked until distributed admission/job ownership/access controls exist; flags default disabled. Capabilities never label configuration as verified runtime success.

## Architecture and deployment decisions

See `CS_ONLINE_JUDGE_IMPLEMENTATION_PLAN.md`, `CS_ONLINE_JUDGE_ARCHITECTURE.md` and `CS_ONLINE_JUDGE_SECURITY.md`. Existing HTTPX/Pydantic conventions are reused; code execution is not sent through AI quotas. Source/input are JSON stdin, not shell command interpolation. No host exec/eval/compile/subprocess path exists in the Judge Python modules. The remote harness text is exclusively transported to an independently isolated backend, and its same-interpreter output cannot be treated as authenticated execution provenance.

Judge0 was selected as an adapter target based on its HTTP API and isolate/resource model; this does not certify an installed sandbox. Piston was considered, not installed or security-validated. The pinned policy template is documentation, not a runnable deployment. Dedicated Linux infrastructure, exact image digest, patched runtime/kernel/isolate, no-egress/no-host-mount checks and real adversarial tests are release gates. No existing `.env` or deployment configuration was enabled.

## Tests and actual commands

Frontend commands run from `frontend/`. Backend tests run in an external nonsecret copy at `/var/folders/nc/l5rs9vlx2tb3wdlsnqkyptz80000gn/T/vibelearning-m2-1fgu4crj/verification`, using the existing project virtualenv and a sanitized child environment. The copy excludes real `.env`, credentials and caches; source/helper tests never execute submitted Python.

| Command | Actual result |
|---|---|
| `node node_modules/typescript/bin/tsc --noEmit` | Passed |
| `node node_modules/vitest/vitest.mjs run --reporter=json --outputFile=/tmp/vibelearning-m2-vitest-final.json` | **303 passed**, 0 failed/skipped, 28 files; M1 287 +16 M2 tests |
| Existing virtualenv Python: `python -B -m pytest -p no:cacheprovider -q -k 'not test_backend_env_is_ignored_and_not_tracked' --junitxml=<external>/pytest.xml` | **502 passed, 3 skipped, 1 deselected**, ~2.22s; 71 new Judge cases |
| `node node_modules/@playwright/test/cli.js test --reporter=json --output=/tmp/vibelearning-m2-full-e2e` (stdout `/tmp/vibelearning-m2-e2e.json`) | **156 passed**, 0 failed/skipped/flaky; Chromium/Firefox/WebKit each 52; ~101.62s; workers=2, retries=0 |
| Final focused after latest editor/layout/client refinements: `node node_modules/@playwright/test/cli.js test e2e/judge.spec.ts --reporter=json --output=/tmp/vibelearning-m2-final-focused` (stdout `/tmp/vibelearning-m2-focused-final.json`) | **15 passed**, all three engines; not double-counted in 156 |
| `node node_modules/vite/bin/vite.js build --outDir /tmp/vibelearning-m2-build-final` | Passed; separate lazy Monaco/worker/Python assets. Large-chunk warning remains (~2.7MB Monaco minified/~699KB gzip) |
| External copy `python -B scripts/validate_science.py --output <external>/science.json` | Passed, all six domains |
| External copy `python -B scripts/evaluate_ai.py --output <external>/ai.json` | Offline 336-case policy evaluation completed, no live generation |
| `npm audit --json` | **0 known findings** after exact overrides; not a future security guarantee |
| `git check-ignore backend/.env frontend/.env.local`; `git ls-files --error-unmatch backend/.env` | Ignored and not tracked; expected nonzero for latter; replaces isolated-copy Git-path test |
| `git diff --check`, baseline hash comparison and frontend/bundle private-fixture-reference scan | Passed; only intended changes, no private fixture imports or execution credentials in frontend assets |
| Desktop/mobile screenshots of actual local Monaco and unavailable backend | Reviewed 1440×1000 /390×850; no document horizontal overflow; Run disabled. Responsive header compression corrected |
| `docker info --format '{{.ServerVersion}}'` | Environment-blocked: daemon socket absent |

Unique regression passes: 303 frontend +502 backend +156 browser = **961**, without counting follow-up reruns twice. Three real Redis cases were skipped because no dedicated safe test database was configured; the remaining Git test was manually checked in the real checkout. Existing AI tests stay mocked. No live provider/judge calls or sandbox/production tests are counted as passes.

## Failures discovered and corrected

1. Initial backend collection failed because this FastAPI version has no app.add_event_handler. Used an async lifespan for Judge shutdown cleanup; regression passed.
2. First Monaco browser test revealed no submitted edit under experimental EditContext. Disabled that experimental path, used stable textarea input and explicit latest callbacks/keyboard handling. Test requires edited source in FastAPI request, not merely a rendered editor.
3. Monaco's own global accessibility alert nodes made broad error selectors ambiguous. Scoped Judge errors to its result/editor region without disabling accessibility.
4. Mobile header could compress the objective into a narrow column. Scoped mobile toolbar to block layout; overflow/layout follow-up passed.
5. Capacity exhaustion originally shared invalid-input handling. Dedicated service-capacity 503 now differs from explicit INVALID_SUBMISSION 422.
6. Cancellation clears stale RUNNING feedback; polling checks returned submission identity. Run evaluates all visible cases across student errors, while Submit stops at first failure; infrastructure errors stop either mode.
7. npm audit after adding Monaco showed DOMPurify critical findings and an existing jsdom/undici high finding. Exact overrides select DOMPurify 3.4.17 and undici 8.12.3; no force update, final audit clean.

No failing test was removed or marked skipped to mask a regression.

## Real execution verification — NOT EXECUTED

Valid/incorrect/syntax/runtime student solutions, an actual infinite loop, memory/process/output exhaustion, filesystem/network denial, escape regressions, cross-case isolation, real cancellation/worker cleanup and production performance have **not** been tested on a real sandbox. Mock statuses prove mapping only. Flags/policy fields do not prove enforcement; an operator attestation is not a measured certification. Frontend Mock ACCEPTED does not mean Python was executed.

## Known limitations and next milestone

Python3 only; five stable problems across three families; no user-code traces, no AI evaluation, no accounts/cloud history, single-process local job/limit storage, large lazy editor payload, no production deployment. Anonymous cookie budgets are not multi-user identity. Same-interpreter harness provenance, bounded orphan jobs after lost responses, hidden-case query oracles and worker privileges require external review.

Recommended next milestone: provision and independently validate dedicated execution infrastructure, then verify the real end-to-end judge before enabling it. Production hardening/real sandbox acceptance takes precedence over user-code tracing, more problems or AI tutoring. This task did not automatically start that milestone.
