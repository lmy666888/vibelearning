# Actual V2 preparation checks — not integration results

Date:2026-12-08. Final unique offline unit results: **R1 original29/29 PASS + V2 new27/27 PASS =56**; zero final failures/errors/skips/deselections. Repeated development runs are not added. Existing V1 actual26/27 and R1 source-only status remain historical, not V2 acceptance.

Commands from /Users/mingyi/Projects/vibelearning-ai:

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-r1/candidate/offline_unit.py -v
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-v2/candidate/offline_v2_unit.py -v
```

The unchanged R1 script tests its original candidate without starting/connecting to V1; all29 are retained, not renamed/replaced. V2 helper is byte-identical to R1 auth_diagnostics. New tests additionally exercise the actual V2 negative-test AST with mocked connects, so V2-specific role/socket and successful-wrong-password rejection are checked.

V2 coverage includes bounded expected-row head mutation/restoration/rowcount failure; run-specific sentinel/exact5-column deletion; original27 preservation; no BFF proxy; new expired/live housekeeping assertions; independent target/credential policy; syntax/import-only checks; fake-child two-pipe bounded drain and exact-child timeout; numeric/signal/nonzero receipts before raise; secret/numeric-row suppression; exclusive evidence files; exact28/zero-error-skip-deselection gate; real XML failure/missing rejection; plugin teardown-error precedence; all22-table restart scope/quiescence; no operator database/role/directory deletion or V1 continuation imports.

Both standalone unit processes install network/process audit hooks before imports. Fake subprocess tests use local pipes/threads, no child process; temporary synthetic evidence files are outside any database tree. psycopg exception objects/imports do not connect. No pytest DB fixtures, real OAuth, model packages or app.main startup are executed.

## Actual offline collection

V2_COLLECTION.log records **28 collected,0 executed**, exit0 under a socket/DNS/process-blocking audit hook. Pytest was invoked with --collect-only, explicit V2 file, -c /dev/null, --confcutdir V2 candidate, no cache and plugin autoload disabled. The future target-writing inventory plugin was not used for this offline check. Names match the pinned original27 plus exactly one additional test. This is collection evidence, not28 PASS.

Python AST/import consistency, exact grant derivation and source diffs were checked. Production TypeScript/build/E2E and any SQL parser/runtime integration are NOT EXECUTED. Source import smoke check mocks psycopg.connect as forbidden.

## Development correction disclosed

The first V2 offline run had22PASS/1FAIL because a naive text assertion rejected the word “continuation” inside a generic failed-state error code. Replaced that check with AST detection of actual continuation imports; no V1 continuation mechanism exists or was added. Final27 all pass. Earlier25-test/interim runs are superseded, not summed. No production/source security guard was relaxed.

## Limits

No V2 initialization, credential generation, server start, SQL, migration/grant execution, actual SCRAM/RLS/role/housekeeping/restart test occurred. Diagnostic missing-SQLSTATE fallback intentionally accepts only the observed exact English single-target shape; different libpq formatting/localization may fail conservatively and require renewed review, never broad OperationalError acceptance. Installed dependency metadata10 packages and6 binary pins were inspected offline; this is not proof of every OS/shared-library compatibility property.
