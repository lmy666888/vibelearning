# Actual test evidence — M5.2-A

Date:2026-12-07. **97 unique scoped tests PASS**, 0 failed/0 skipped/0 deselected in the final selected runs. No integration or real-provider pass is claimed. Other suites were not collected, not silently skipped. Logs contain synthetic fixtures only.

All commands run from `/Users/mingyi/Projects/vibelearning-ai`. `unittest` was chosen for backend tests because importing Pytest conftest/DB fixtures or combining process-wide audit hooks would conflate safety boundaries. No app.main/dotenv load is used. The existing Pytest autouse governance fixture and DB test imports were inspected; they are not executed by these commands.

## foundation

```sh
PYTHON_DOTENV_DISABLED=1 PYTHONDONTWRITEBYTECODE=1 backend/.venv/bin/python -B -m unittest discover -s backend/tests -p m52_foundation_unit.py -v
```

Exit **0**, pure/mocked repository, readiness, configuration and ML input contracts. Passed33, failed0, skipped0, deselected0.
Log: `TEST_FOUNDATION.log`.

## gate

```sh
PYTHON_DOTENV_DISABLED=1 PYTHONDONTWRITEBYTECODE=1 backend/.venv/bin/python -B -m unittest discover -s backend/tests -p test_m52_gate_v2_unit.py -v
```

Exit **0**, stdlib/synthetic filesystem/fake SQL; independent process audit hook. Passed42, failed0, skipped0, deselected0.
Log: `TEST_GATE_V2.log`.

## frontend

```sh
M52_A_CONTENT_INVENTORY=/Users/mingyi/Projects/vibelearning-ai/docs/data-intelligence-integration/m52-a/CONTENT_IDENTITY_INVENTORY.json frontend/node_modules/.bin/vitest run --root frontend src/curriculum/identityInventory.test.ts src/account/foundation.test.ts src/sync/account.test.ts
```

Exit **0**, pure TS catalogs and jsdom mocked HTTP/storage/hooks. Passed22, failed0, skipped0, deselected0.
Log: `TEST_FRONTEND.log`.

## TypeScript

```sh
frontend/node_modules/.bin/tsc --project frontend/tsconfig.json --noEmit
```

Exit **0**, Static only; no emitted build or server. No test-case count for a compiler check.
Log: `TEST_TYPESCRIPT.log`.

## Additional static verification

- Python AST: four new/affected files parsed successfully; no imports/bytecode generation.
- `git diff --check`: exit0; new files additionally checked for whitespace in final acceptance.
- Ten model and six source/text/lock SHA pins:16/16 match; scientific packages were not imported and no model deserialization occurred.
- Preservation:1114 baseline files checked,1112 unchanged and only two expected existing-source edits; exact inverse patch recovers owner baseline hashes.38 indexed academic evidence files unchanged. See PRESERVATION_ACCEPTANCE.json.

## Development failure retained transparently

The first typecheck failed because new test-only Node imports lacked ambient Node typings. Replaced them with the project’s existing typed Vitest importActual pattern; no dependency installation, compiler relaxation or tsconfig edit. Final typecheck and all affected tests pass. Earlier passing checkpoints/reruns are not added to97.

## Not executed / acceptance limits

No PostgreSQL, disposable cluster, grant/RLS/locking/SCRAM test; no real IdP or invitation; no model inference; no actual export/deletion; no provider/cloud/network; no E2E/full regression/build or load test. The proposed feature abstention fixtures are not a working point-in-time feature engine. Generic fake SQL tests inspect bindings and code branches; they cannot establish relational constraints, transaction isolation or actual server security.

## Reproducibility

Run each backend suite in its own process as shown. Do not blindly collect test_m52_account or activation_grants: their historical fixtures start temporary databases and their old main/CLI expectations conflict with exact v2 targets. Browser tests use isolated jsdom storage and mocked fetch, not a user browser. Existing Vitest config has no global setup or server plugin; the direct command avoids npm predev/prebuild hooks. TypeScript uses noEmit and no incremental output.

Inventory regeneration additionally reran the seven existing identity tests: exit0/7 PASS, byte-identical SHA-256 c78ad12b1d1193ee2987de0d395f3bbbd8ee598556486e9eef60e05f19794b4c. This repeat is not added to97. See CONTENT_REPRODUCIBILITY.json.

The new standalone backend module is named m52_foundation_unit.py (without test_ prefix) so ordinary Pytest discovery does not install its process-wide audit hook. Run only with the explicit unittest pattern shown. The existing owner Gate DB standalone module remains unchanged.
