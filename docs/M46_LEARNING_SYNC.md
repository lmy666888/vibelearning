# M4.6 Learning Sync

Implemented: strict v1 report contracts, bounded FastAPI routes, transactional report service and durable opt-in account queue. Locally tested: synthetic dependency-overridden API + SQLite SQL substitute; production authentication/PostgreSQL repository are **blocked**. Anonymous Labs do not construct the queue or upload prior progress. No real cross-device account synchronization or native iOS validation occurred.

## Protocol

`POST /api/v1/learning/sessions`: caller supplies UUIDv4 session ID, current account generation and exact existing topic/concept/activity scope. No user_id accepted. Repeated identical create returns the same owned session, conflicting scope409. Per-owner session cap100.

`POST /api/v1/learning/events`: version1, sessionId, generation, expectedRevision, 1–20 events. Each event has UUIDv4 ID/idempotencyKey, version1, type, bounded occurredAt and exactly empty payload. Types activity_opened / interaction_recorded / practice_attempted / completion_reported are learning-report protocol types, **not** a second product-analytics taxonomy. No correctness, assessment provenance or mastery claims accepted.

Whole batch atomic; a rejected later transition rolls back earlier inserts. Fresh reports require expectedRevision=current revision. Session sequence/server receive time order events; device clocks never order progress. Same owner/key with identical canonical content returns existing receipt even after a lost acknowledgement; altered content or reused eventID conflicts409. Unique DB keys are final protection. Maximum500 events per session. Transitions cannot skip opening or practice; completion becomes only user-reported-completion. Across sessions the derived report-state rank never regresses. This fold is not the original grading engine and does not promote client reports into trusted assessment_attempts.

`GET sessions/{id}`, `GET export`, `POST delete`, `POST preferences`, `POST feedback` all require principal ownership. Export limits2000 rows/table and refuses oversized exports instead of silently truncating; cursor exports beyond this limit are future work. Feedback fixed choices only, no anonymous server endpoint. All data writes carry generation (deletion uses expectedGeneration).

## Queue and recovery

`frontend/src/sync/queue.ts` requires explicit account owner and consent. It only accepts newly proposed empty report payloads, never reads old anonymous learning history or code. Durable per-account/per-session envelope version1,100 reports/64KiB cap,20 per request. Unknown owner/version/generation is preserved read-only. Network/overload failures retain records; retry reuses exact IDs/keys. Revision409 requires reconciliation, never blind overwrite. Acknowledgement removes only the sent IDs; new reports appended during flight survive. No automatic HTTP transport or account login is wired into anonymous runtime.

410 generation-invalidated quarantines the old queue. Delete atomically increments the account tombstone and deletes user-owned sessions/events/progress/feedback/preferences; receipts make repeated deletion safe. Old records cannot be silently re-imported. Original local anonymous data is not deleted or claimed migrated by a cloud operation. Physical identity deletion, backup deletion-journal replay and provider erasure need future reviewed integration.

## Reference-store limits

The service uses a bound SQL repository port. Test-only SQLite uses revision/unix-time bindings and a transactional local rate-counter table; PostgreSQL schema uses state_version/timestamptz and no configured driver. **It is not a drop-in production PG repository.** Driver-specific mapping, row locks/isolation, SET LOCAL ownership, statement timeouts, pool limits and shared admission must be implemented and tested after dependency approval. Readiness remainsfalse until then. The reference store is file-backed and durable across connections; it is not an in-process dict presented as a production database.

Fresh-device queues may explicitly adopt a validated owned server session revision only while empty; pending reports require an explicit reconciliation decision and are never silently dropped. One flush per queue is allowed at a time. Reports appended during flight are not removed by the older acknowledgement. These are synthetic protocol tests, not actual IdP-backed cross-device operation.
