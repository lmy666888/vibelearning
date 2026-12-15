# First learning-intelligence vertical slice — proposal only

## Candidate decision

Choose **Reverse Linked List, deterministic-only initially**. It is already one of four account anchors, with existing checkpoint and numerical scoring, a stable curated course placement and saved-successor concept. Do not claim its current endpoint-value assessment is equivalent to the academic Python programming exercise merely because both use reverse-linked-list. The frozen model label comes from a synthetic programming exercise, not this two-number question, reference trace navigation, or browser execution. Neither tree traversal nor min-heap currently has account sync/oracle coverage; switching to them would increase scope without solving label validity.

Identity: course `pro:cs:data-structures`, module `pro:cs:data-structures:core`, lesson `pro:lesson:reverse-linked-list`, activity reverse-linked-list, concept saved-successor, current release m52-2026-11-23/content1/assessment1. Local item IDs `reverse-linked-list:prediction:v1`/`:practice:v1`; account assessment IDs `reverse-linked-list:prediction_submitted`/`:practice_submitted`, assessment_version1. Checkpoint is bounded values/step. Deterministic oracle predicts last original value, practice checks first original value (or0 for empty); it does not evaluate a Python implementation or prove mastery.

No new slice functionality is implemented in M5.2-A. Proposed module paths below are not existing integrations.

## Step-by-step implementation and acceptance boundary

|Step|Existing modules to reuse|Proposed changes / dependencies|Gate and acceptance|Rollback|
|---|---|---|---|---|
|1 Authenticated interaction|account/state.ts, ScopeBoundary, AccountJourney, bff.py, oidc.py|First finish source-approved M5.2 target/IdP acceptance; no new identity store|Separate DB and real Google/invitation authorization; prove authenticated owner/CSRF/expiry with actual receipts|Disable account feature, preserve anonymous local mode and server evidence|
|2 Owner persistence|account_config.py, local_gate.py, PostgresDatabase, AccountLearningService.transaction|Use existing exact003 repository after activation, not academic55433|Owner approves exact target, source/grants/receipt; RLS and two-owner negative tests required|Stop new account writes; reviewed backup/forward recovery, no destructive downgrade|
|3 Versioned assessment evidence|account_contracts.py:checkpoint/expected_answer, account_repository.ingest, shared/learning-sync-v2.json|Retain current numerical target and namespaces; establish mapping without changing revision semantics|Existing session+event+projection commit/idempotency tests; unknown revision and forged owner reject|Retain original writer/reader; stop any newly reviewed event version|
|4 Incremental extraction|existing learning_events sequence/digest/generation|Future reviewed outbox module in backend/app/learning_sync, atomic event and deletion outbox|New schema/privacy/retention approval; committed out-of-order transactions and ACK loss not skipped|Pause exporter; preserve pending rows; no lost or fabricated events|
|5 Bronze/Silver/Gold|Academic manifest/checksum/provenance concepts only|Proposed backend/app/data_intelligence local asset store and bounded JSONL batch; new product namespace, no academic asset overwrite|Local synthetic-only harness first; source/event/outbox/asset reconciliation, checksums and publish marker|Pause batch, retain prior published release, retry idempotently|
|6 Point-in-time features|existing source event IDs, receipt timestamps and owner/generation|Proposed evidence membership/cutoff builder; raw hint semantics must be explicitly approved before collection|No missing-hint→zero; late-received history excluded, unsupported task/authority abstains|Stop builder, preserve versioned evidence; no snapshot overwrite|
|7 Shadow inference (conditional)|protected ML Lab integrity/environment design, not its public use|Deferred until label/domain review; separate model registry/internal service; no learner risk badge|Explicit serving-domain decision and real-data permission; synthetic mock interfaces first; hashes/env/domain/consent fail closed|Disable shadow, deterministic fallback; no retraining/promotion automatically|
|8 Student analytics|existing Dashboard and owner repository|Proposed owner metrics queries with denominator/window/authority/revision; completion≠mastery|Owner approval for new metrics/use; exact synthetic hand-calculated reconciliation and cross-owner tests|Return existing started/completed/attempt summary|
|9 Deterministic recommendation|frontend/src/intelligence/diagnosis.ts, reassessment.ts, reassessmentItems.ts and curated activity availability|Proposed server policy using actual saved-successor error evidence, goals/available content, bounded reason code|No unsolicited high-risk classification or autonomous control; user can dismiss; unsupported evidence uses ordinary next step|Existing curated learning navigation and rule behavior|
|10 Feedback|existing bounded events/typed UI; no raw private text|Future explicitly versioned recommendation accepted/dismissed/reassessment evidence|Event taxonomy and collection/consent approval; no click=learning-effect claim|Disable new feedback write; preserve existing learning history|
|11 Export and deletion propagation|existing owner export/erase, generation fences, fixed inventories|Add each future table/outbox/asset membership to export/deletion/restore contracts together|Owner lifecycle review; stale queue/late ACK, lake tombstone and restored-data replay tests|Pause downstream reads/writes until erasure reconciliation; never resurrect deleted generations|

## Gates and non-goals

M5.2 activation is a prerequisite to real account evidence, not to pure contract design. Future outbox/schema/content expansion needs a new approved scope; M5.2-A does not reserve a migration number. Optional raw hint events must define “revealed”, “used” and observed absence instead of treating a hint button as proof of reading. Current source has no durable raw-hint behavior contract.

No official Judge is enabled; browser practice remains untrusted practice. No academic synthetic records are imported. No model-generated grade, medical-style risk label, mastery certificate, personal AI transcript, automatic course generation or cloud dependency is required. Rollbacks must preserve privacy/generation fences; disabling a UI is not completion of downstream deletion.

## Proposed staged demonstration

A future approved synthetic harness first replays exactly one activity through mocked identity and separately approved persistence; it proves deterministic evidence/analytics/recommendations and export/erasure. Only then authorize real self-owned account acceptance. Mark step7 ABSTAINED/NOT_IMPLEMENTED until model domain and target equivalence are resolved. Do not relabel the academic frozen probabilities as live product inference.
