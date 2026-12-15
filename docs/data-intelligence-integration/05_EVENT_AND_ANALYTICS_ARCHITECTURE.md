# Unified events and learning analytics — proposed contract

## Existing taxonomy and authority

There are distinct current contracts, not one universal event stream:

1. `shared/learning-sync-contract.json` v1: activity_opened, interaction_recorded, practice_attempted, completion_reported; empty payload; client-reported-only; five legacy scope tuples; maxBatch20.
2. `shared/learning-sync-v2.json`, account_contracts.py and AccountLearningService: lesson_started, stage_completed, prediction_submitted, practice_submitted, exploration_observed, lesson_completed, learning_session_ended; maxBatch10; four activities and content/assessment revision '1'. Checkpoints are bounded scientific/model input. Server recomputes formative answers; neither trustedExam nor masteryAuthority becomes true.
3. `frontend/src/analytics/events.ts`: 14 typed product events (landing_viewed, lab_opened, concept_opened, experiment_started, experiment_interacted, tutor_prompt_submitted, tutor_response_received, resource_recommended, resource_opened, practice_started, practice_submitted, learning_loop_completed, feedback_submitted, session_activity_summary). `analytics/index.ts` uses noop, not a server transport. A local debug ring is not retained cross-device analytics. No durable search demand event exists.
4. `activityRecords`, legacy evidence/reassessment and teaching hints are local owners with different schema/authority. HintPanel changes hint stage but does not persist a raw product hint fact. Academic hint_used cannot be backfilled from these generic click records.

Reuse v1/v2 envelopes and owner transactions; do not silently enrich older accepted rows. Add v3 as a discriminated contract only after review, source adapters, Pydantic/TS/schema tests and migration/export compatibility. Transport API naming may remain /api/v1/learning/events with explicit body version; do not conflate URL prefix with fact schema version.

## Proposed minimum envelope

Server derives tenant_id, user_id, admitted generation, authorization, received_at and server sequence. Client may never select another tenant, assert trusted authority or supply an arbitrary URL/source path. Required client fields: random event_id and idempotency_key, envelope/event/schema versions, activity/lesson/content/assessment identifiers, session_id, client-session sequence, occurred_at UTC epoch milliseconds, event_type and a small strictly validated variant payload. Server stores original event time plus received/validated times, content digest, producer kind, authority/review state, consent purpose/version and traceable model/engine revision. No raw question/code/free-text by default. Code artifacts, if ever approved, use a separate encrypted payload store and retention, never generic event JSON.

Use versioned artifact references and bounded numeric/categorical values. Server resolves course/module/concept/assessment association from immutable catalog revisions; it does not trust submitted concept labels to join a user's assessment to another course. Snapshot hashes are provenance references, not proof that the client ran a valid scientific experiment.

## Event families and semantics

| Family / proposed type | Minimum fact and identifiers | Authority / exclusion | Metric use |
|---|---|---|---|
| catalog_discovered / lesson_accessed | Catalog release, course/lesson/activity ID, source enum; no URL query | Navigation evidence only, opt-in analytics | Demand denominator, never progress or active time |
| stage_completed | Lesson/session revision, stage0–6, prerequisites and causal prior event refs | Existing server ordering and scientific checks preserved | Reached-stage funnel; not mastery |
| experiment_interaction_committed | Parameter category/engine revision, before/after digest, bounded checkpoint or step | Model change, not every pointermove/frame; event is client-observed unless independently replayed | Meaningful interaction count; eligible active interval |
| assessment_attempted / assessment_evaluated | Attempt/item/engine/revision, bounded answer or response code, later evaluated outcome/ref | Separate intent/outcome; server recomputes where supported; rubric advisory | First-attempt correctness and retry rate with authority strata |
| hint_revealed | Hint ID/content revision, level, linked assessment/session and prior hint ref | Revealed ≠ read/understood; not academic hint_used equivalence | Hint exposure, not inferred mastery |
| code_practice_completed | Problem/revision, execution mode, status, duration bucket/output-size bucket | browser-practice/untrusted; no source/stdout/stderr payload, no official ACCEPTED | Practice reliability only |
| code_judge_evaluated | Submission/suite/runtime/review IDs and trusted result ref | Emit only from separately approved executor service; current official Judge remains blocked | Official evaluation metrics only after trust acceptance |
| search_demand_reported | Finite selected concept IDs, resource type, language, result_count bucket and unmet category | No raw query by default; explicit separate optional free-text review if later needed | Unmet content demand; not scraping or live search activation |
| session_started / active_interval / ended | Valid session, interval start/end/duration, visibility/interaction criterion | Active is capped estimated foreground effort, not verified attention | Estimated active time; page open duration separate |
| recommendation_presented / accepted / dismissed | Decision/policy/content version, reason code, optional prediction ID | One exposure per decision; explicit user control, no auto-state changes | Acceptance/exposure, never causal effectiveness |
| plan_item_started / completed / overridden | Owner plan/version/item and source-evidence reference | Completion of item ≠ mastery; explain manual override | Plan adherence descriptively, not ability |
| consent_changed / deletion_requested | Server policy/generation/request reference; no raw identity in export | Operational audit; not optional marketing stream | Eligibility and erasure propagation |

## Idempotency, ordering and offline recovery

Preserve existing per-owner user-row transaction lock, generation fence, event/idempotency uniqueness, content digest and session revision. Repeated identical request returns the original receipt without recounting; same ID/key with different payload fails409. A mixed-conflict batch is atomic. accepted sequence is authoritative ingestion order; occurred_at is an observation time and may be out of order. Never replace sequence by timestamp sorting in the operational log. A later Silver view may derive event-time ordering with the original ACK order still retained.

Preserve bounded queues: owner/generation/activity namespace, current finite batch/queue limits, full event validation before enqueue, ACK then remove exact sent IDs, exponential bounded jitter/backoff, network reconnect, and 401/403/410/422 terminal pause. 409 requires reload/rebase/review, not silently overwriting another device's progress. Server commit + lost ACK is handled by replaying IDs; a retry does not duplicate outbox events. Offline session creation requires an established authorized base and supported revision. Clock window currently ±5min future /30days old; future interval semantics must not bypass that bound. Invalid/backdated/future/unavailable records produce explicit rejected/dead-letter diagnostics, not guessed timestamps.

Separate `captured_at`, `occurred_at`, `received_at` and `validated_at`. Attach data_quality flags for stale clock, incomplete session and unsupported revision; quarantine by metadata only where policy permits. A process failure must not make an ACK appear before database commit. The proposed event fact and its outbox row commit in one transaction; downstream retry is independent of frontend ACK.

## Consent, minimization, retention and deletion

Anonymous data remain local. Login is not permission to import them. Do not turn noop analytics into a collector implicitly. Account-required progress retention, optional product analytics and optional research/model development are separate purposes. Record policy version and withdrawal time; do not assume analytics consent grants model training rights. Proposed defaults for review: raw optional interaction intervals30days, owner-visible assessment/event evidence90days, minimum justified projections until account deletion, derived analytical batches90days; immutable curriculum/public documents follow license/version policy. These are **proposals**, not current enforced retention settings. Academic experiment retention cannot be inherited automatically.

Generation invalidation blocks stale queues after erase; remove or rederive owner data from events, lesson/concept projections, outbox payloads, lake partitions, membership indexes, features, predictions, labels, recommendations and admin caches. Retain only a reviewed minimal deletion tombstone/operational accounting record. A deletion receipt is not proof that every downstream copy disappeared: expose separate pending/completed/error propagation status and deadline. Backup restoration must replay erasure tombstones before user reads/export. Define backup-expiry residual access window explicitly; do not promise instantaneous erasure of immutable backups.

## Student dashboard metric dictionary

| Metric | Precise definition / denominator / time | Current reliability |
|---|---|---|
| Learning history | Current-generation accepted events owned by user, ordered by received_at plus deterministic event ID | Four-activity server-history source exists behind M5.2; not active verified |
| Course progress | Distinct lesson/assessment revisions completed / eligible lesson revisions in the selected pinned release | Existing lesson_progress is a stage/projection; 21 catalog groups are not automatically enrollments |
| Study time | Union of non-overlapping bounded active intervals in foreground with meaningful interaction in the preceding30s; cap session4h; sum in requested UTC window | Current per-document clock is local/noop and not durably measurable; cannot reconstruct from page views |
| Assessment performance | Correct server-validated first attempts / scored first attempts for same item/engine revision; show total/retry strata and unknown when0 | Existing counters include attempts/ever-correct; first-attempt event query is needed; never mix browser/mock/official authorities |
| Weak concept | At least3 comparable server-validated attempts in last30days and >=2 incorrect; show sample size and possible need for practice | Proposed heuristic requiring owner pedagogy review; sparse/missing data → insufficient evidence |
| Mastery indicator | No current validated latent-mastery metric. Display formative evidence coverage / uncertainty, never certified mastery | Unavailable; completed course / 'Mastery' mode is not mastery |
| Goals/plans | Explicit active goals and user-accepted plan items; completed items / active version items | No current persistent goal/plan store; proposed M6.2 |
| Next step | Finite reviewed catalog candidate with prerequisite evidence, policy version and reason | Existing curated links/resource ranker reusable; research cyclic next activity not authoritative |

## Owner/admin metric dictionary

All below require separate admin authorization and a distinct purpose-limited aggregate endpoint, not bypass-RLS browser SQL. Proposed suppression threshold k=10 eligible distinct users per cell, with complementary suppression, coarse time bins and bounded allowed dimensions to avoid differencing attacks; threshold and roles need owner/privacy approval. No individually identifiable histories by default.

| Metric | Definition | Missing instrumentation / limitations |
|---|---|---|
| Course demand | Distinct consented principals (or separately labelled ephemeral sessions) with discovery/access event per course/release over7/30days | No current collection; do not add anonymous and account units |
| Search/unmet demand | Count deduplicated finite-concept demand facts with zero reviewed results / all eligible demand facts; resource/language buckets | New purpose-gated event needed; do not store raw search text |
| Missing content | Eligible demanded concept/language pairs with no available reviewed activity/resource; include catalog coverage | Planned catalog+event join; clicks are not proof of instructional need |
| Learning funnel | Sequential per-session reached objectives→prediction→exploration→practice→completion; denominator entered eligible session with same revision | Existing offline measurement helper has a different marketing funnel; do not relabel without definition |
| Engagement | Meaningful-interaction sessions / started sessions; and median estimated-active seconds | Not page views; current clock is neither durable nor validated attention |
| D1/D7/D30 retention | Eligible first-learning UTC-day cohort returning with meaningful accepted interaction on day+1/+7/+30 / cohort users observable through that day | Requires stable consented identity and censoring/withdrawal rule; unavailable now |
| Data quality | Rejected/quarantined/duplicate/late/unknown-revision counts divided by eligible received intents or batches; denominators separate | Preserve no raw payload logging; dedup is successful processing not a learning event |
| ETL health | Last committed source watermark age, pending outbox age/count, retries, reconciliation delta and erasure lag | No product ETL yet |
| Model performance | Labelled approved shadow cohort metrics and interval estimates relative to baseline; label coverage = matured labelled / eligible matured predictions | Academic metrics cannot fill this panel; real learner estimates unavailable |
| Prediction coverage | Supported valid feature snapshots with completed shadow inference / eligible target assessments, with abstention reasons | Distinguish no consent, cold-start, OOD and failure; not a global count of students |
| Recommendation feedback | Accepted/dismissed decision count / distinct presented decision IDs for same policy/window | Descriptive preference; effects require a separately reviewed intervention study |

For all rates show N, timezone/window, release/version, authority and last successful materialization. Zero denominator → null/not enough evidence, never0% success. Empty dashboard states must not contain fabricated demo users or academic scores. Metric SQL/tests must reconcile against independent fixture calculations before any admin transport is activated.
