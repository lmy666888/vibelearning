# M5.2 actual verification results

Verification date:2026-11-23. Baseline HEAD `2f21b19f5ea413a7e781939c8911c711f9b5da0f`. These are newly executed checks, not historical receipts. No existing database, academic Azure object, real user account, paid AI service or official Judge worker was used.

## Executed checks

| Check | Actual outcome | Scope / command |
|---|---|---|
| Backend full suite excluding isolated environment-file tests and browser wrapper | **1104 PASS,27 SKIPPED,0 FAIL** | `PYTHON_DOTENV_DISABLED=1 PYTHONDONTWRITEBYTECODE=1 backend/.venv/bin/pytest -q -rs -p no:cacheprovider backend/tests --ignore=backend/tests/test_environment.py --ignore=backend/tests/test_m52_browser.py` |
| Environment loading tests, separately isolated | **6 PASS** | Import `app.main` with dotenv disabled; remove disable flag in that test process only; invoke pytest for `backend/tests/test_environment.py`. Tests read only their temporary synthetic `.env` paths; real backend `.env` is never read |
| M52 backend focused suite (included in full count) | **29 PASS** | `backend/tests/test_m52_account.py`; includes actual main application composition, real nonprivileged PostgreSQL, mock Google RSA/JWKS, CLI invite/active-session revocation |
| Vitest | **1299 PASS,90 files,0 FAIL** | `./node_modules/.bin/vitest run` in frontend |
| TypeScript | **PASS** | `./node_modules/.bin/tsc --noEmit` |
| Full Chromium regression | **254 PASS,21 SKIPPED,0 FAIL;275 collected** | `LOCAL_MVP_BACKEND_URL=http://127.0.0.1:1 ./node_modules/.bin/playwright test --project=chromium --output=/tmp/vibelearning-m52-release-final` |
| Affected layout/local-loop recheck | **26 PASS** | `localization.spec.ts` and `learning-loop.spec.ts` |
| Production build | **PASS;510ms observed** | direct Vite build into `/tmp/vibelearning-m52-verified-build`; no repository dist output |
| Diff whitespace / historical migrations / locks | **PASS** | `git diff --check`;001/002 and frontend package manifest/lock compared byte-for-byte to HEAD;14 existing untracked screenshots retained |

The27 backend skips are24 real Judge isolation/operations cases (no approved real runtime) and3 dedicated Redis tests (service not running). The21 final default-browser skips include infrastructure-gated mock/online cases and eight M52 cases collected without their required disposable backend. M52 fixture-dependent browser cases are executed separately below. An earlier273-test collection receipt remains historical; the final full collection is275 tests.

The build still warns about existing large Three/Monaco chunks. Measured lazy Dashboard chunk:4.92KiB minified /2.46KiB gzip; main entry324.94KiB /99.95KiB gzip for that build. These are measurements of this build, not baseline improvement claims. Existing12-zone animation probe recorded120 frames, mean16.589ms,p9516.7ms,max16.8ms on headless Chromium; this is not a production capacity/load benchmark.

## Real PostgreSQL + browser acceptance

Runner: `PYTHON_DOTENV_DISABLED=1 PYTHONDONTWRITEBYTECODE=1 backend/.venv/bin/pytest -q -s -p no:cacheprovider backend/tests/test_m52_browser.py`.

The wrapper starts a new disposable PostgreSQL Unix-socket cluster, upgrades it, uses a **NOSUPERUSER/NOBYPASSRLS** application role, serves a loopback FastAPI application with the real BFF/repository, starts Vite, and runs Chromium. Google metadata, code exchange and signed identity responses are synthetic. No test endpoint is registered by production code.

Browser scenarios verify:

1. Attention prediction/exploration/practice/completion; actual PostgreSQL projection and export; two independent storage/cookie contexts; offline reconnect; different-user isolation; deletion.
2. Derivatives numeric answers and second-browser restoration of actual model parameter `a`.
3. Registered uniform electric field numeric answers and second-browser restoration of SI field parameters.
4. Linked-list reference numerical answers and second-browser restoration of a safe trace step.
5. User A pending queue retained across logout/login as B; no A facts sent/displayed as B.
6. Actual loopback Uvicorn server shutdown/restart with a **new PostgreSQL pool**, retaining session/history/stage. PostgreSQL contents remain in the same disposable cluster.
7.390px mobile account popover reachability and no horizontal overflow.
8. Logout during a deliberately held synchronization request: cancellation, no false acknowledgment and retained original-owner pending queue.

**Final dedicated receipt:8 Chromium PASS,0 FAIL; the Python wrapper:1 PASS.** the pytest wrapper counts as one test, not an additional independent set of eight database tests. Never add nested and wrapper counts together as if they were independent evidence.

## Required35 security scenarios

| # | Scenario | Evidence |
|---|---|---|
|1–3| state/nonce/PKCE | `test_state_pkce_signature_redirect_and_invitation`, `test_bad_claims`, `test_browser_binding_and_single_use_callback` |
|4–7| signature/issuer/audience/expiration | `test_bad_claims`, `test_state_pkce_signature_redirect_and_invitation` |
|8–10| verified email/invite/revocation | same tests, `test_revocation_expiry_and_subject_not_email_identity`, actual CLI in `test_actual_main_composition_uses_dedicated_postgres` |
|11–12| expired session/fixation | `test_expired_application_session_and_login_transaction`, `test_admission_session_rotation_csrf_and_logout` (old rotated cookie rejected) |
|13–15| CSRF/Origin/open redirect | `test_admission_session_rotation_csrf_and_logout`, `test_state_pkce_signature_redirect_and_invitation` |
|16–18| other-user read/write/forged owner | `test_two_users_and_forged_owner` |
|19–22| duplicate/digest conflict/order/revision | `test_real_events_retry_conflict_delete_restart_and_rls`, `test_missing_configuration_and_invalid_shapes`, `test_incorrect_attempt_is_not_completion_or_mastery` |
|23–24| oversized/malformed numerical inputs | `test_missing_configuration_and_invalid_shapes`, `test_invalid_scientific_checkpoints` |
|25–26| unavailable DB/browser storage | `test_database_failure_and_missing_migration_fail_closed`; `frontend/src/sync/account.test.ts` |
|27| post-commit lost acknowledgment | actual committed PostgreSQL batch replay/digest equality in `test_real_events_retry_conflict_delete_restart_and_rls`; browser offline replay separately |
|28–29| switch/logout during sync | dedicated Chromium account-switch/held-response cases; epoch/abort isolation |
|30–31| deleted generation/two devices | actual delete/re-login/old-batch rejection; `test_concurrent_devices_require_explicit_rebase` |
|32–33| unauthorized export/deletion | `test_admission_session_rotation_csrf_and_logout` |
|34| incorrect RLS owner | real role/context probe in `test_real_events_retry_conflict_delete_restart_and_rls`; existing M48 isolation suite |
|35| missing migrations | `test_database_failure_and_missing_migration_fail_closed`; no fallback/migration on requests |

Additional checks cover JWKS rotation/untrusted discovery, HTTPS cookie attributes, owner-qualified invitation FK, invalid scientific checkpoints and false completion prevention. These are mock-identity/disposable-database results, not certification of a live provider or deployed database.

## Failures discovered and corrected

- Initial focused run:40 pass/3 fail. One test cookie had an incorrect host scope; two historical tests assumed migration head002/destructive downgrade. Corrected tests now preserve historical rollback coverage in a separate database and assert003 destructive downgrade is blocked.
- Initial full backend command disabled dotenv globally, causing two **synthetic environment-file tests** to fail despite1094 passing/27 skips. Re-ran the environment tests safely in isolation (6 pass); full main suite excludes that module rather than reading a real environment file.
- Initial browser redirect interception did not cover the complete navigation chain: Google returned400 for synthetic parameters. No real credential/account was supplied. Fixed by intercepting login initiation, blocking all external HTTPS and redirecting locally; successful browser runs use no real Google login requests.
- Four-activity browser test initially hit the preserved60/min owner rate limit when sharing one synthetic user across rapid independent cases. Each activity now has its own synthetic invited identity; rate control was not weakened.
- First full Chromium run:243 pass/17 skip/11 fail. The full-width account bar broke10 CS geometry cases, and one old zero-question-transmission allowlist did not include the new GET `/auth/me`. Moved account UX into a header popover and added only that read-only route to the test allowlist. Recheck26 pass; subsequent full suite254 pass/19 skip; final collection after all eight dedicated cases were added:254 pass/21 skip.
- Review found delayed model-save cleanup could cross an account namespace. Model storage facades now bind owner+generation at creation; a regression test verifies delayed writes stay in the original scope. Old generations cannot reopen deleted caches. Supplemental local evidence and both Python draft disk/memory caches are isolated as well; legacy anonymous review is not merged into account history.

## Not executed / limits

- **BLOCKED:** real Google Console enrollment, real invited Google account, public HTTPS cookie/proxy verification.
- **NOT EXECUTED:** migration/grants on persistent application databases; public deployment; load/soak tests; external penetration review; real Judge or paid AI calls.
- No dependency was added. Existing Starlette/httpx deprecation warning and pytest import-rewrite warning are reported; no dependency upgrade was attempted.
- First-stage event/history tests are formative and do not prove mastery, grades or regulated privacy compliance.

## Local verification artifacts

Human-readable logs: `/tmp/vibelearning-m52-backend-final.log`, `/tmp/vibelearning-m52-regression-final.log`, `/tmp/vibelearning-m52-release-final.log`, `/tmp/vibelearning-m52-browser-final.log`, `/tmp/vibelearning-m52-build-verified.log`. Temporary logs/builds are local review artifacts, not committed credentials or deployment receipts. Their lifetime is not guaranteed.

Visual QA: `/tmp/vibelearning-m52-account-mobile.png`, `/tmp/vibelearning-m52-dashboard-desktop.png`. These show synthetic tests only. Screenshots are not evidence of a database write; SQL-backed API assertions provide that evidence.

## Reproduce isolated environment-file checks

```sh
cd /Users/mingyi/Projects/vibelearning-ai
PYTHON_DOTENV_DISABLED=1 PYTHONDONTWRITEBYTECODE=1 backend/.venv/bin/python - <<'PYTEST'
import os, sys
sys.path.insert(0, 'backend')
import app.main  # dotenv disabled at import
os.environ.pop('PYTHON_DOTENV_DISABLED', None)
import pytest
raise SystemExit(pytest.main(['-q','-p','no:cacheprovider','backend/tests/test_environment.py']))
PYTEST
```

No default environment file is read by this command; the six tests provide temporary fixture paths explicitly.
