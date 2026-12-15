# Current product architecture — source reconciliation

Review date: December 7, 2026. Branch `feat/release-hardening-scientific-qa`; HEAD `2f21b19f5ea413a7e781939c8911c711f9b5da0f`. Existing dirty work includes M5.2, the developer ML Lab and technical showcase; source was inspected as present, not assumed committed. SOURCE_PRESERVATION_BASELINE.json records the exact initial working tree and non-secret file hashes. No service, database, credential file or network provider was accessed in Phase 0.

## Actual structure and composition

```text
frontend/src/
  app/                 App/ProductApp and subject navigation
  curriculum/          academic course/module/lesson projections
  learning/courses/    47 local activity courses and seven-stage workflow
  account/ + sync/     gated BFF account UX, scoped storage, persisted ACK queues
  platform/domain/     language-neutral shared learning contracts
  experiments/ math/ cs/ machineLearning/ computerTwin/
                       model owners, simulations, trace visualizers and teaching UI
  assistant/ learningContext/ learningLoop/ intelligence/ teaching/
                       contextual local assistance, diagnosis, curated resources
  analytics/           bounded taxonomy, noop transport, local time/funnel functions
  developer/           DEV-only ML inspection and architecture showcase
backend/
  app/main.py          FastAPI route/middleware/lifespan composition
  app/learning_sync/   identity, BFF, PostgreSQL repositories, local Gate DB v2
  migrations/          001 learning; 002 identity/operations; 003 account learning
  alembic/             injected-connection migration graph
  app/cs/              API, limits, I/O, comparisons, blocked Judge0 adapter
  app/governance/      AI context/privacy/admission/provider boundaries
  app/ml_lab/          separate opt-in local trusted-model worker
  tests/               42 test_*.py files found statically
shared/                curriculum/context/science/Judge/versioned sync JSON
scripts/ml_lab/        separate loopback launcher (not main app lifespan)
deploy/                Docker/Nginx/Redis and gated infrastructure templates
```

React 19.3, TypeScript 7, Vite 8, Zustand 5, Tailwind 4, i18next, Monaco, Pyodide and Three.js are existing frontend dependencies. Backend targets Python 3.13 and uses FastAPI/Pydantic/HTTPX, psycopg and Alembic; Redis supports governed admission when configured. No Parquet engine (pyarrow/polars/duckdb/fastparquet) was found in the inspected product dependency declarations/lock. No new package is proposed as already installed.

```mermaid
flowchart LR
  JSON[Authored JSON and TS catalogs] --> APP[React lazy lab workspaces]
  APP --> ENG[Deterministic simulation or reference trace]
  APP --> LOCAL[Validated localStorage / scoped cache]
  APP --> CTX[LearningContext / snapshot contracts]
  CTX --> AI[FastAPI governed assistance routes]
  APP --> BFF[Account BFF routes registered]
  BFF -. explicit M52 gate .-> RT[LearningRuntime]
  RT --> REPO[Existing PostgreSQL repositories / FORCE RLS]
  REPO -. configured and owner-approved only .-> DB[(Dedicated operational PostgreSQL)]
  APP --> PRACTICE[Opaque iframe / Worker / Pyodide]
  APP --> JUDGE[Judge capability and API]
  JUDGE -. blocked .-> SANDBOX[Unverified external Judge0 runtime]
  DEV[Separate protected developer ML launcher] --> MODELS[Frozen academic models]
  MODELS -. no learner ingestion path .-> FUTURE[Proposed product shadow inference]
```

Dashed paths are gates or missing integration, not a claim of active services. Default backend startup calls configured_runtime; absent M52_ENABLED returns None. A failure is caught and leaves account runtime unavailable. No implicit migration or SQLite fallback occurs. Default analytics uses noop and cannot supply server-side product intelligence.

## Current curriculum / identifier reconciliation

Static re-read of the actual course assembler, `shared/pro-curriculum.json` activityPlacement and shared context policy confirms 47 placed activities (Math11/Physics7/CS19/ML10), 50 declared academic course objects and 21 course IDs with placements. The computed catalog maps each activity to `pro:lesson:<activity-id>` and `<course-id>:core`; its exported validation requires one compatible lesson per activity. This is a static registry check, not a new rendered-course acceptance run. Twenty-nine declared courses have no placed activity. Foundations remains reserved. The 47 activity cards are not 47 complete accredited university courses.

M5.2's immutable release `m52-2026-11-23` currently allows only ml-attention, math-derivatives, uniform-electric-field and reverse-linked-list, with contentRevision/assessmentRevision both string '1'. v1 sync instead uses five legacy scopes, including mathDerivatives, physics and cs activity aliases. Preserve a versioned alias bridge rather than changing past rows in place. Multiple current concept/pedagogical edge owners must be reconciled without treating related-to as a prerequisite.

Stages are exactly Objectives, Concepts, Prediction, Exploration, Practice, Summary, Completion (0–6). Local UnifiedJourney records snapshot-based numerical checks and a changed-model observation. AccountJourney submits checkpoints and attempts; the server validates the four scientific/reference oracles. Local correct ≠ server ACK; completion ≠ verified mastery. The current account progress model uses ever-correct flags; that is not an exam score or latent ability estimate.

## Component integration status

| Component | Source / default wiring | Flag or boundary | Verification evidence; deployment |
|---|---|---|---|
| Lab workspace and engines | App → LabWorkspace → allowlisted lazy subject owner | Most activity interactions local; context=v1 preserves legacy path | Colocated unit/E2E files exist; no new runtime execution; production deployment unverified |
| Course completion | UnifiedJourney and local courseProgress, ActivityRecords | Bounded validated storage; malformed data preserved | Historical frontend checks, not real-user effect |
| CS trace / twin | List/tree/heap plus expanded algorithm/system teaching modules | Reference source, not student solution execution | Core trace engines independent from Monaco/Pyodide |
| Python browser practice | PracticePanel → opaque iframe → fresh Worker / local Pyodide | Local HTTP, reviewed CSP, source/stdin/output bounds and deadline | Local practice only; no hard RAM or production sandbox guarantee |
| Official Judge | Judge API, governance, comparison, job map registered | JUDGE_ENABLED / sandbox attestation plus result verification; adapter result_extraction_verified=False | Mock contracts exist; real runtime still Blocked; no enabling action |
| AI Tutor and actions | Local contextual tutor plus governed backend routes | Public gateway Gemini descriptor disabled; separate dev live launcher and legacy provider settings | Historical local live receipts are not current provider readiness; no new generation |
| Resource discovery | CuratedResourceProvider and deterministic exercise variants | External search provider IDs are types only, no authorized runtime registration | Metadata verification, playback observation and instructional human review remain distinct |
| Anonymous persistence | React/Zustand + validated localStorage | Local only; no import upon account login | Not server-authoritative or cross-device |
| Account persistence | AccountPanel → /auth/me; AccountJourney only four activities | M52_ENABLED, exact 55432 profile, private receipt/passfile and approved Google setup | Source/default branch exists; activation and real credentials deliberately unprobed |
| Identity | BFF + GoogleOIDC; existing identity_bindings and generation | state/nonce/PKCE/signature/issuer/audience, invitation, HttpOnly cookie, CSRF/Origin | Historical synthetic IdP + disposable PG browser verification; no live Google verification |
| PostgreSQL | PostgresDatabase transactions + AccountLearningService | Non-superuser/NOBYPASSRLS, owner context, timeout, user-row lock | Actual source, migrations and guards exist; no persistent instance queried |
| Offline queues | createAccountQueue, useAccountLearning | Owner/generation/activity keys, ACK only, bounded retries and explicit conflict review | Not a generic event lake or cross-device merge engine |
| My Learning dashboard | DEV-independent lazy account dashboard and existing API | Requires authenticated account; recent20 rows/history pagination | Started/completed/attempt counts and resume/export/delete; no admin metrics or model monitoring |
| Product analytics | track taxonomy, local session ledger and measurement helpers | ANALYTICS_MODE=disabled; PostHog preparation has no SDK/transport | No collected retention/search demand or remote owner dashboard |
| Research ML Lab | Separate serve.py + API/worker; DEV frontend query route | Loopback process-local capability, hash/dependency checks before Joblib | Historical real model tests exist; no product learner feature pipeline |
| Deployment | deploy/compose.yaml, Dockerfiles, Nginx, Redis templates | Secrets injection, read-only backend, local host publishing; no implicit account DB service | Templates are not evidence of successful public or managed-PG deployment |

## Persistence and authority

`learning.users` and bindings are the future activated operational identity authority, not p0_academic.user or research.student. `learning.learning_events` is the operational append-only fact owner; concept and lesson progress are distinct derived projections. Anonymous browser data remain on device; authenticated cache prefixes include owner/generation; signout cancels requests and epoch guards reject stale responses. Unknown data are preserved instead of automatically rewritten. The protocol needs an initial server state before authenticated offline writes; it is not unlimited fully offline enrollment.

JudgeService.records is an in-memory dict pruned after 600 seconds for inactive entries, with capacity128; restart is not durable submission history. SQLite appears in the test/reference repository and guarded developer AI budget ledger; the configured account composition never substitutes it for PostgreSQL. No IndexedDB/sessionStorage implementation was found by static search in frontend/src; analytics/session is per-document memory. Only a future explicitly approved runtime probe can establish active persistence.

## Current quality evidence, not current test execution

Static file inventory found 91 frontend *.test.ts/tsx files, 42 backend test_*.py files and 52 E2E *.spec.ts files; these are files, not passed test counts. The December3 showcase receipt records 1,303 frontend passes, 254 focused backend passes/4 skips, four showcase and20 existing Chromium passes. The November30 ML report preserves two M5.2 fixture/security-gate failures and explains standalone audit-hook isolation. The November23 M5.2 mock-identity/disposable-PG receipt predates v2's exact-target hardening; it cannot certify v2 activation. No suites, builds, browser tests, real-model checks, DB commands or live-provider tests were rerun during Phase0. Historical counts overlap and must not be summed into a single unique coverage number.

## Concrete compatibility risks

1. LearningRuntime.readiness permits only head002/003; BFF requires exactly003 and exact equality with four content revision rows. A new004 or extra release row will fail closed until a reviewed compatibility contract and updated owner-approved grants are installed. Do not replace checks with 'any head'.
2. Legacy IdentityService.signout uses positional INSERT INTO revoked_tokens VALUES; the fixed control seed also uses positional VALUES. New columns can break those writers. All future INSERT/COPY/SELECT-star dependencies require inventory and explicit-column migration tests.
3. PostgresLearningService.session and EXPORT_COLUMNS omit v2 session content_revision/assessment_revision; AccountLearningService adds lesson_progress and authority but not those session fields. A future export/replay format must include immutable revision anchors without silently changing version1 exports.
4. Migration003 has no automatic destructive downgrade; existing RESTRICT/invitation/session links and generation-based erasure cannot be replaced by a naive global CASCADE. New outbox/lake/ML stores must join the erasure contract.
5. App route/feature code is present in a dirty working tree; deploy templates do not establish a reviewed deployable release. Current scope is architecture review only.
