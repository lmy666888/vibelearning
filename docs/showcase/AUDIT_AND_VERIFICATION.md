# Technical showcase — repository audit and verification

Reviewed December 3, 2026. This report describes the actual working tree, including existing uncommitted M5.2 and developer ML Lab work. It does not infer product completion from milestone titles. Prior source changes were preserved. No dependencies were added, backend runtime activated, migrations applied, models trained, cloud services queried or Git operations performed.

## Product inventory

| Finding | Status and evidence |
|---|---|
| 47 learning activities / 47 lessons | Implemented declarations and workspace adapters: frontend/src/learning/courses/catalog.ts; frontend/src/curriculum/catalog.ts. Math 11, Physics 7, CS 19, ML 10. These are not 47 full university syllabi. |
| 50 declared academic courses; 21 populated, 29 planned | shared/pro-curriculum.json; modules and academicActivities in frontend/src/curriculum/catalog.ts. Count computed by importing the real catalogs through Vite SSR, not counting README claims. Foundations is reserved. |
| Four learning labs | frontend/src/platform/labMetadata.ts and webWorkspaces.ts map Math, Physics, CS and ML to allowlisted lazy workspace modules. |
| Guided learning | frontend/src/learning/courses/UnifiedJourney.tsx and progress.ts combine authored explanations, prediction, exploration, practice and local formative evidence. Completion is not mastery certification. |
| Physics / math / ML interaction | frontend/src/experiments/components/PhysicsLab.tsx, math/components/MathLab.tsx and machineLearning/MLLab.tsx. Parameter changes, deterministic models and visualization drive context; the computer twin also uses Three.js. Numerical teaching models are not the academic Joblib research models. |
| CS trace visualization | Three core engines: cs/algorithms/list.ts, tree.ts and heap.ts. Validated input → immutable trace → Zustand cursor/clock → renderers/Visualization.tsx and inspectors. Tree supports three traversal orders. Expanded CS course count includes other systems/twin activities, not 19 separate list/tree/heap engines. |
| Browser Python practice | Implemented: cs/practice/runner.ts, public/practice-runtime/frame.mjs and worker.mjs. Explicit source/stdin → fresh opaque iframe → MessageChannel → Worker/Pyodide → untrusted stdout/stderr; 3-second execution deadline and bounded output. Local-only practice has neither a production sandbox claim nor a hard RAM limit. |
| Official Code Judge | API, five public problem variants, comparator, resource governance and private Judge0 adapter exist. backend/app/cs/{api,judge,comparator,io_contract,readiness}.py. Execution remains Blocked: execution/judge0.py retains result_extraction_verified=False; no gate was changed. Do not conflate mock verdict tests or browser practice with trusted judging. |
| Context-aware AI | FastAPI routes, Pydantic contracts, HTTPX provider adapter, governance and frontend context/action coordination exist: backend/app/services/ai/provider.py, app/api/routes/assistant.py, frontend/src/services/actions.ts and learningLoop/coordinator.ts. External provider availability was not tested; no paid API call made. |
| Account / PostgreSQL runtime | In Progress, activation unverified. main.py calls configured_runtime; learning_sync/account_config.py returns None unless M52_ENABLED=true and validates the dedicated identity/DB gates. Actual PostgreSQL repositories and migrations 001–003 exist, including FORCE RLS and tenant/user keys. This task does not connect or activate them. |
| Protected developer ML Lab | Implemented separately: scripts/ml_lab/serve.py, backend/app/ml_lab/api.py and worker.py, frontend/src/developer/MLLab.tsx. Opt-in loopback capability and original research environment are required. Its existence does not make product progress feed research inference. Not started for this showcase. |

## Frontend/backend and storage boundaries

React 19.3 / TypeScript 7 / Vite 8 / Zustand 5 / Tailwind 4 are declared in frontend/package.json; existing Monaco, Pyodide, Three.js and i18next dependencies were reused. Python 3.13 / FastAPI / Pydantic / HTTPX / psycopg / Alembic are declared in backend/pyproject.toml and its lockfile. Shared JSON contains versioned curriculum, scientific and I/O contracts. The showcase makes no new backend endpoint or provider call.

Transient UI state uses React and Zustand. frontend/src/cs/persistence.ts saves only validated setup/cursor/speed and restores paused; trace frames are regenerated, not a durable execution history. workspace/persistence.ts, learning/courses/progress.ts and practice/judge drafts use bounded browser storage. sync/scope.ts namespaces authenticated caches only after verified identity. sync/queue.ts implements bounded, persisted account/session-scoped queues; it does not itself establish server delivery. No IndexedDB or sessionStorage implementation was found in the inspected source. analytics/session.ts is an in-memory per-document ledger.

JudgeService.records is an in-memory dictionary with pruning; server restart loses those jobs. PostgreSQL persistence is gated, not transparently substituted with SQLite. learning_sync/service.py is a test/reference port; governance/gemini_dev.py uses SQLite for a guarded developer budget ledger, not a general course/user database. No private environment values were read or reported.

## Academic evidence, kept separate

Part II's actual sql/01_schema.sql defines 20 tables, two views and 13 explicit additional indexes. The isolated academic model preserves the 18 domain entities and adds DATASET_CATALOG / DATA_ASSET. Composite submission/result references prevent cross-problem results. Its existing postgres_verification.json records 64 historical successful checks. These were not rerun against PostgreSQL for this page.

Part III's accepted physical catalog contains 33 tables (20 baseline + 13 research), 44 FKs, 70 indexes, two ordinary views and two materialized views. Synthetic S1 is a subset of S2. Ten model artifacts are five configurations × two evaluation designs, not ten algorithm families. Their actual registry SHA-256 values were checked again: 10/10 matched, with no deserialization or training.

The displayed grouped hybrid LR metrics are read from the actual ml_evaluation.json: ROC-AUC 0.6794780419861199; average precision 0.7447410985627178 over 6,750 held-out synthetic attempts. The saved field pr_auc means average precision. No universal baseline superiority or real-student learning improvement is claimed.

Accepted V2 evidence records 150 forecasts reconstructed from raw PostgreSQL attempts/hints with zero maximum probability error and 3,300 recommendation field comparisons. External verified text and models remain necessary. This is historical accepted execution, not a new DB query in this task. Accepted Synapse receipts record five actual SELECTs and 95 MB processing; the existing cloud release is 44 objects / 82,362,183 bytes. No cloud connection was made here. The source manifest hashes and precise relative artifact locations are in VERIFICATION.json. Only aggregates/provenance are embedded; no synthetic student rows, Joblib files, hidden tests or credentials were imported into the product.

## Verification actually executed

| Check | Result | Scope |
|---|---|---|
| Full Vitest | 1,303 passed, 0 failed | Includes four new architecture contract tests; 1,299 pre-change tests also passed. |
| Focused Pytest | 254 passed, 4 skipped, 0 failed | I/O, Judge, practice, readiness, health and ML Lab contracts. Four actual-model integrations require opt-in and were not run. |
| TypeScript | PASS | Existing tsc --noEmit. |
| Production build | PASS | Existing build; internal showcase markers absent from output JS. Existing Monaco/Three.js chunk warnings retained. |
| Showcase Chromium | 4 passed | Desktop node/view interactions, presentation fit at 1920×1080, mobile/keyboard, no API calls, seeded learning progress preserved, normal entry. |
| Existing product Chromium | 20 passed | public-demo.spec.ts + platform.spec.ts; local/mocked regression, not live backend verification. |
| Academic hashes | 10/10 models matched | No model loading; five original source artifacts separately hash-addressed. |

The full backend suite was not rerun. docs/ML_LAB_TEST_RESULTS.md records historical M5.2 fixture/gate mismatches (two failures in its scoped run) and skipped checks. These are disclosed and not repaired or represented as green. Existing Starlette deprecation, Node color warnings and absent optional-backend proxy warnings appeared; assertions passed. An initial showcase test used a case-sensitive text match for Synthetic and failed; correcting the assertion to case-insensitive produced the final four passing tests. No product security gate was weakened.

## Implementation and isolation

Only the developer route wrapper was added to the preexisting frontend/src/app/App.tsx: a DEV-only lazy component and exact /lab/architecture branch. Existing product and protected ML Lab paths are retained. New implementation is under frontend/src/developer/architecture/; new browser acceptance/config and docs are separate. CSS is scoped to .architecture-showcase. Page controls use component state only; its diagram contracts, evidence and presentation are English. Production source tree-shaking was checked after build. No navigation item was added to the product experience.

## Future bridge, not implemented

Preserve canonical product identities and content revisions; complete M5.2 acceptance separately. Then add consented evidence ingestion, transactional outbox delivery, provider-neutral assets, retention/deletion propagation and independently validated models. Review recommendations with users/educators before any adaptive intervention claim. The official Judge requires independent sandbox and trusted-verdict acceptance. No future data-platform component was built for this demonstration.
