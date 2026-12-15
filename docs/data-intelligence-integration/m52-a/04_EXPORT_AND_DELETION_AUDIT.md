# Export and deletion compatibility

## Findings and dispositions

| Finding | Classification | Disposition |
|---|---|---|
| Account export learning_sessions omits existing content_revision and assessment_revision | Confirmed existing correctness omission; backward-compatible field addition | Fixed in AccountLearningService.export_columns only. Existing account table SELECT grants already cover them. |
| assessment_attempts.authority omitted by base002 projection | Intentional compatibility boundary, already addressed by existing account subclass | Account export already appends authority; unchanged. Assessment_version already exported; no separate assessment_revision column exists on that table. |
| lesson_progress contains both revision fields/checkpoint | Existing implemented coverage | All PROGRESS_COLUMNS retained. |
| learning_events contains version and validated_payload | Existing implemented coverage | Retained; join to exported session supplies content/assessment revisions. No new raw chat/code/PII export. |
| Shared session read response omits v2 revision fields | Backward-compatible API improvement candidate, outside export repair | Documented, no response-shape expansion in this patch. |
| Export envelope authority remains client-reported-only while account rows can be server-formative | Legacy conservative envelope/row-authority distinction | Retained for compatibility; never promote completion to mastery. Future typed envelope review needed. |
| New catalog/outbox/lake/feature/prediction/plan entities need export/erase coverage | Future schema requirement / privacy-sensitive expansion | Not implemented; require lifecycle/consent review before adding entities. |
| Deleting account learning data retains identity/tombstone/security metadata and old local-generation cache | Existing disclosed behavior; privacy-sensitive if broadened | No new deletion behavior or browser-data purge. Generation invalidation prevents replay; physical cache purge is a separate product decision. |

## Before / after wire behavior

Same version1 envelope `{version,generation,data,authority}`, same owner-bound table set, same limits and conversions. Only account `data.learning_sessions[*]` gains `content_revision` and `assessment_revision`, nullable for existing v1 sessions as defined by003. Existing JSON download consumer (`frontend/src/account/Dashboard.tsx:exportData`) serializes the response without a closed response schema. No source response validator rejects additional row properties. Base legacy002 export remains byte-for-byte in its column allowlist; selecting nonexistent003 columns on002 is avoided.

This addition exposes no new category of data: these are the current authenticated owner's existing session content version identifiers. No export version bump, new collection, new recipient, new scope or new retention is needed. External consumers not in this repository are unverified. Owner-qualified parameters, RLS and live invitation/session validation remain unchanged. The API is authenticated and no-store.

## Actual pure tests and limits

New recording-fake tests call real repository export/erase methods and verify owner query bindings, retained version envelope, both revisions, cross-owner denial before export SELECT, revoked session rejection, >2000-row failure instead of truncation, generation increment, matching deletion receipt replay, conflicting replay rejection and stale-generation session create rejection. They do not execute SQL or establish PostgreSQL RLS/atomicity/constraints.

Frontend mock tests cover stale /me after deletion/logout/owner replacement, wrong-generation ACK rejection and an actual useAccountLearning hook ignoring an in-flight event ACK after invalidation. Existing account tests cover scoped queues/cache/draft memory and durable-write failure. Tests use jsdom-only synthetic storage, not the owner's browser profile. No real deletion/export was performed.

Future downstream erasure must use tombstone/outbox/generation membership and verify restores cannot resurrect deleted records. This remains a proposal; there is no current cloud deletion pipeline to claim verified.
