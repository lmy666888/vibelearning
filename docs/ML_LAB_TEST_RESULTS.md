# ML Lab local verification — November 30 2026

## Current results

| Check | Actual outcome |
|---|---|
| ML Lab backend tests with original academic interpreter | **34 passed**; includes genuine ten-model inventory, HTTP inference, deterministic repeats, changed inputs, saved-metric equality, integrity/version failures, hostile access, resource boundary and policy threshold tests |
| React/Vitest regression | **1,299 passed / 90 files** |
| ML Lab Chromium real-backend acceptance | **4 passed**: capability denial, all ten models and actual inference comparison, pipeline/forest/calibration inspection, mobile layout and refresh clearing |
| Existing public-demo and platform Chromium regression | **20 passed** |
| TypeScript and production build | **PASS**; developer ML UI text/import absent from built JS |
| Frozen academic release | **44 source files retain their approved SHA-256 and byte sizes**; all ten model and pinned source hashes also verified |
| Existing backend suite, excluding standalone Gate DB hook file | **1,142 passed, 27 skipped, 2 failed**; this run included the first 31 ML Lab checks; the final 34-case focused run above includes three subsequent guard checks |
| Standalone Gate DB unittest run | **42 passed** |
| Whitespace and ignored backend environment | `git diff --check` passes; `backend/.env` remains ignored |

The results overlap; do not add them into a single unique-test count. The model runtime is the existing Python 3.13.15 environment with Joblib 1.5.2, NumPy 2.3.4, SciPy 1.16.3, scikit-learn 1.7.2 and threadpoolctl 3.6.0. No dependencies were installed or changed.

`ML_LAB_INFERENCE_EVIDENCE.json` records an actual inference snapshot and per-model SHA-256, release version and policy output. Three real feature scenarios collectively exercised Foundation, Visualization and Mastery; the additional scenario outputs are included in that receipt. Inputs are synthetic developer examples, not student records. Model parameters, predictions and saved evaluation metrics are never substituted with UI fixtures.

## Existing backend failures retained

1. `backend/tests/test_m52_account.py::test_actual_main_composition_uses_dedicated_postgres`: the fixture supplies a disposable M5.2 DSN; the existing local activation boundary rejects the target and the product lifespan leaves `learning_runtime=None`. The assertion then raises AttributeError. The ML launcher neither imports this lifespan nor configures this repository.
2. `backend/tests/test_m52_activation_grants.py::test_migration_owner_runtime_and_inviter_least_privileges`: the existing hardened grants script rejects the disposable test cluster with `exact_private_cluster_required`. No grants or M5.2 gates were changed to force a pass.

These paths were already present in the dirty worktree at the start. They do not import the ML API; this feature does not modify their code, migrations, runtime configuration or credentials. The overall backend regression is therefore **not fully green**. Resolve the fixture/security-contract mismatch separately without weakening the production guard.

## Failed attempts and corrections

- The initial combined pytest invocation collected `test_m52_gate_v2_unit.py`, whose module explicitly requires a standalone unittest process and installs an irreversible audit hook. The combined run had 1,125 passed, 27 skipped, 6 failed and 55 errors because the hook denied subprocess/network execution. Rerunning according to its isolation contract produced the separated results above; the hook was preserved.
- Initial ML browser testing exposed a narrow-screen inherited product header flex layout. A scoped developer header reset fixed it; the final mobile test passes.
- Initial concurrent product and ML Playwright runs shared the default results directory and produced two trace-file ENOENT failures. The ML suite now uses `/tmp/vibelearning-ml-lab-browser-results`; a sequential product rerun passed all 20 cases.
- Adding the Node-only test helper initially exposed missing Node type declarations in the application's TS configuration. The helper now uses a runtime Node import with an explicit test-only shape, requiring no additional dependencies. Final typecheck/build pass.

Build warnings remain for existing large Monaco/3D chunks. Backend tests emit an existing Starlette TestClient deprecation warning. These were not suppressed by changing dependencies.

## Commands

From the repository root:

```sh
VL_TEST_ACADEMIC_ROOT=/Users/mingyi/Documents/Codex/academic-deliverables/2026-11-30-vibelearning-part3 \
  backend/.venv/bin/python -m pytest backend/tests/test_ml_lab.py -q
VL_TEST_ACADEMIC_ROOT=/Users/mingyi/Documents/Codex/academic-deliverables/2026-11-30-vibelearning-part3 \
  backend/.venv/bin/python -m pytest backend/tests -q --ignore=backend/tests/test_m52_gate_v2_unit.py
backend/.venv/bin/python -m unittest discover -s backend/tests -p test_m52_gate_v2_unit.py
npm --prefix frontend test
npm --prefix frontend run build
backend/.venv/bin/python scripts/ml_lab/check_browser.py \
  --academic-root /Users/mingyi/Documents/Codex/academic-deliverables/2026-11-30-vibelearning-part3
(cd frontend && npx playwright test public-demo.spec.ts platform.spec.ts --project chromium)
```

Real-inference tests require explicit `VL_TEST_ACADEMIC_ROOT`; without it, those four focused integration tests report SKIPPED rather than supplying fake results. Other tests use disposable fixtures or process mocks only for negative/security checks. No cloud, paid inference or persistent application database is needed by the ML Lab acceptance tool.

## File inventory

- Backend: `backend/app/ml_lab/{api.py,worker.py,contract.json}`.
- Local launcher and browser runner: `scripts/ml_lab/{serve.py,check_browser.py}`.
- React workspace: `frontend/src/developer/{MLLab.tsx,mlLab.css}`.
- Existing integration points: additive developer wrapper in `frontend/src/app/App.tsx`, specific local proxy in `frontend/vite.config.ts`.
- Tests: `backend/tests/test_ml_lab.py`, `frontend/e2e/ml-lab.spec.ts`, `frontend/playwright.ml-lab.config.ts`.
- Documentation: this file, `DEVELOPER_ML_LAB.md`, `ML_LAB_INFERENCE_EVIDENCE.json`, and the dated development log.

Existing unrelated uncommitted changes were retained. No academic files, database schemas, migrations, production AI settings, cloud resources or dependency lockfiles were modified. No commit, push or deployment was performed.
