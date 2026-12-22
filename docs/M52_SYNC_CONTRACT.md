# M5.2 Learning synchronization contract

## Supported curriculum

`shared/learning-sync-v2.json` is the server/frontend identity allowlist. Revision1 of content and assessment, release `m52-2026-11-23`:

| Activity | Reason / checkpoint |
|---|---|
| `ml-attention` | Deterministic 2×2 Q/K/V, row and causal mask; no rendering/camera state |
| `math-derivatives` | Existing mathematics model and anonymous legacy journey retained; bounded function model, a/h/probe |
| `uniform-electric-field` | Existing registered SI analytical model; validated charge/mass/field/initial vectors |
| `reverse-linked-list` | Registered immutable reference trace;0–12 bounded integers and valid reference step; no learner source code |

The other43 activities retain local-only behavior. Existing anonymous keys are never read into the account queue. Import is deferred. Account cache and queue namespace (including generation) derives only from `/api/auth/me`, never a LocalStorage-selected identity. Navigation remounts model state on owner changes. Anonymous keys remain intact. Local model saves capture their namespace at creation, including delayed cleanup saves. Supplemental evidence and Python draft memory/disk caches are scoped the same way and are never imported into the account event log. Account-scoped browser Python practice does not advance legacy anonymous journey/evidence stores.

## API

Same-origin BFF proxy `/api` is required. Cookies authenticate; `Origin` plus `X-CSRF-Token` protect all unsafe account operations. `/api/auth/me` returns the in-memory CSRF proof, generation, account scope and expiry. There are no browser bearer/Google tokens.

Existing `/api/v1/learning/sessions` and `/events` accept original v1 or bounded v2 bodies. v2 sessions contain `version, sessionId, generation, activityId, contentRevision, assessmentRevision`; owners are always server-derived. Unknown activity/revision is rejected. v2 events contain UUID event/idempotency identifiers, untrusted occurredAt, typed payload and eventVersion2. Server receipt time is authoritative.

- `lesson_started`: bounded checkpoint.
- `stage_completed`: target stage0–6; no skipped forward stage or bypass of prediction/exploration/practice prerequisites.
- `prediction_submitted`, `practice_submitted`: bounded numeric answer + checkpoint. Backend independently evaluates safe deterministic formulas. Incorrect attempts are retained. No official grade/mastery.
- `exploration_observed`: checkpoint must differ from the prior captured checkpoint and be at exploration stage or later.
- `lesson_completed`: all gates and stage6; event and projection completion in one transaction.
- `learning_session_ended`: explicit terminal session fact (API supported; UI unmount does not assume a successful network write).

Maximum10 events/API batch, frontend sends2; JSON body16KiB; checkpoint4KiB; queues100 events/64KiB. No arbitrary text, model frames, editor drafts, AI conversations or hidden Judge cases. The UI records chosen educational milestones, not every input change.

GET `/progress`, `/progress/{activity_id}`, `/history`, `/dashboard` reuse owner-scoped projection/history queries; all four supported progress rows remain visible while history paginates20 rows/page with bounded offset0–2000. GET `/export` uses explicit columns. DELETE `/account-data` accepts existing version1 deletion DTO; compatibility routes remain. Full endpoint list is in implementation report.

## Delivery/conflicts

Persist before optimistic display. Pending state is explicitly provisional. Server acknowledgment is required for `server-acknowledged`; LocalStorage exceptions yield storage-error and no claim of durable offline storage. Corrupt queues remain unchanged/read-only. No asynchronous model-frame calls.

Ingestion serializes the user row, checks session+invitation and generation, content scope, event digest, session revision and cross-device projection revision, then commits evidence and projection atomically. Digest excludes expected revisions, allowing a lost post-commit acknowledgment to replay safely. Duplicate keys with differing bodies produce409. Sequence/projection conflicts fetch authoritative metadata and pause for explicit retry; all semantics are revalidated. No unconditional last-write-wins of progress. Invalid semantic facts pause the queue; they are preserved for review rather than silently discarded.

Temporary failures use exponential backoff with jitter, capped30s. Online transitions retry. Content/generation/authorization/ordering failures stop automatic replay. Owner switch/logout aborts requests and cancels timers; late responses are ignored by epoch/owner checks. Queues are isolated per verified account, activity and generation. An old generation cannot resurrect deleted data. Offline reopen requires the server to re-establish identity before activating account namespaces; no identity is trusted from browser cache.

## Educational consistency

Both account completion and event history derive from one committed fact. Anonymous UnifiedJourney now records completion evidence before setting completed. Legacy Journey writes a completion record before setting its completion projection; browser storage failure is surfaced rather than reported as safely saved. The old two LocalStorage envelopes are not a cross-key transaction and are not advertised as PostgreSQL durability.

`ml-inference` / `ml-rag` exploration signatures ignore the unused `selected` inspection value. Changing a selection with no model effect cannot satisfy changed-model exploration. This does not reclassify an interaction as proof of learning.
