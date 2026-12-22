# M5.2-A implementation summary

Date:2026-12-07. **PASS — source/pure-contract milestone only.** Database activation, actual Google login, SQL privileges/RLS, real-user persistence and ML validity are not established.

Branch/HEAD remain feat/release-hardening-scientific-qa / 2f21b19f5ea413a7e781939c8911c711f9b5da0f. Existing tracked/untracked owner changes were captured before edits and preserved; no Git mutation, dependency installation or service activation occurred.

## Confirmed findings and implemented changes

1. Account export omitted existing learning_sessions.content_revision and assessment_revision. Added only these fields in the003 account subclass; legacy002 columns/envelope/owner filtering/limits remain unchanged. Existing per-attempt authority and per-lesson revisions were already present.
2. Readiness compared dict.values(), coupling registry equality to mapping insertion order. It now compares explicit registry column names. Actual DB content admission remains exactly the same four revision1 rows.
3. Existing Python schema admission policy was embedded in readiness. New inert schema_contract.py centralizes existing002/003 legacy and exact003 account policy;004/unknown still reject. SQL/grant/receipt controls remain independently pinned and unchanged.
4. Historical main/CLI and activation-grant fixtures use temporary default-port/m48-role assumptions rejected by v2. They are classified as stale integration expectations, not rewritten to bypass production guards. New independently scoped in-memory tests cover real source branches instead. Disposable integration adaptation remains separately gated.

## Files changed by this task

Modified existing owner files (exact inverse patch recovers baseline hashes):
- backend/app/learning_sync/runtime.py
- backend/app/learning_sync/account_repository.py

New source/test files:
- backend/app/learning_sync/schema_contract.py
- backend/tests/m52_foundation_unit.py
- frontend/src/curriculum/identityInventory.test.ts
- frontend/src/account/foundation.test.ts

All remaining additions are under docs/data-intelligence-integration/m52-a/. No original Phase0 file was rewritten. TASK_PATCH.diff is task-only; a Git HEAD diff also contains preexisting owner work and is not this task's change list.

## Actual tests

33 new backend pure/mock tests +42 existing isolated Gate DB tests +22 selected frontend tests = **97 unique PASS,0 FAIL,0 SKIPPED,0 DESELECTED** in their final selected scopes. Other suites were not collected. TypeScript noEmit, AST4 files and git diff --check pass. Initial new-test Node typing errors were corrected without adding dependencies/changing tsconfig; development checkpoints are not summed. A seven-test inventory repeat produces byte-identical JSON and is not added to97.

Preservation:1114 original nonsecret files compared;1112 unchanged, exactly two authorized existing files modified.38 indexed academic evidence files and all16 ML source/artifact pins match (10models). No artifact deserialization or scientific package import. Hash evidence is not inference/evaluation evidence. No DB/network/cloud/credentials/real user/browser profile was accessed. Tests use recording SQL fakes and jsdom synthetic storage; no real deletion or database constraints were tested.

## Content and scope

50 declared courses,21 populated,29 planned;47 distinct activity placements/lessons,21 modules,55 distinct lesson concepts;5 legacy sync scopes;4 account anchors with existing scoring. Local definition versions, published account revisions, local assessment item IDs and server assessment IDs are distinct. No identifier/route/revision or sync expansion.

ML max14 vs research scenario15 is a serving-support/research-scenario mismatch. Existing range is preserved. Missing raw hints are not observed zero. Proposed abstention/PIT fixtures are design artifacts, not a running feature service.

Recommend Reverse Linked List as a deterministic-only first vertical slice after separate account/persistence authorization. Existing endpoint-value questions do not share the frozen model's programming-failure label. Shadow inference stays deferred pending target/domain/privacy review, despite matching activity/concept names.

## Remaining approvals and limits

Persistent Gate DB v2 remains unapproved/unexecuted. Review current source closure (including the new schema-contract dependency) before any activation; historical v2 hash tables are not silently renewed approval. Actual PostgreSQL/SCRAM/grants/RLS/locking and adapted disposable integration tests require their own exact environment approval. Real Google credentials, invitations, real sessions/deletion, analytics/hint collection, model domain change/promotion, official Judge/providers/cloud and deployment remain separate. No new SQL migration is authored/reserved; M5.3 has not begun.

Read REVIEW_PACKET.md for the self-contained implementation/evidence/gates package, ACCEPTANCE.json for the verdict, and09_NEXT_MILESTONE_CODEX_PROMPT.md only as a proposed next task. Stop after M5.2-A.
