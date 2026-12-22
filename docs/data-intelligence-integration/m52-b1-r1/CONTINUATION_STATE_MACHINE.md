# R1 continuation state machine — proposed, no lifecycle execution

Original execution remains failed/stopped. Original root/state.json and all B.1 receipts are immutable inputs. Never rewrite stage=tests or clear failed_execution to make the old attempt look successful. No --force/skip-failed/unrestricted environment switch is proposed.

## Separate identity and attempt records

An authorized future operator must verify original approved plan/source hashes, original failure/shutdown receipt SHA, original state SHA, expected system ID7716719885741437435, exact paths/55434/no TCP, UID/root+data inode/device, config/binary pins, stopped control state and absent PID/socket. The new approved continuation manifest must cover the entire new source closure and any separately reviewed fixture changes.

After that future approval only, create an exclusive new attempt journal under a new private root/evidence/r1-<attempt-id> namespace. It references original plan/failure/state hashes and new plan/hash, expected immutable cluster identity, new attempt ID, stage outcomes and current process attestation. It does not replace or mutate old state. No new cluster/database/role/password/config/grant is created.

## State transitions

PENDING_REVIEW → INPUTS_VERIFIED → STOPPED_ATTESTED → EXISTING_STARTED → LIVE_IDENTITY_HEAD_VERIFIED → SECURITY_VERIFIED → TEST_CHILD_RECORDED → ALL27_VERIFIED → BEFORE_SNAPSHOT_RECORDED → RESTARTED → AFTER_MATCHED → CATALOG_RECORDED → STOPPED_VERIFIED → PRESERVATION_VERIFIED → ACCEPTANCE.

Any mandatory failure transitions only the **new attempt** to FAILED and records stage/numeric code/safe evidence before exit. FAILED cannot transition back to PASS by editing a receipt. A separately identified new attempt is needed after renewed review. No continuation is allowed while blocking fixture decisions remain.

Failure-stop is a side branch from a running failed attempt only: exact system/root/data/config/PID/UID/socket and new attempt process must be independently attested. It may fast-stop only that known existing cluster. Missing or mismatched identity means no kill/stop; retain evidence and request specific recovery review. No recursive delete, wildcard PID action or shutdown of another port. Interrupted start before PID attestation requires diagnosis, not inferred ownership.

## New versus original guard

Original target.connection_guard reads original state['pid'], now None. That must remain unchanged. A continuation-only guard adapter must instead bind the new journal PID/start time to the original immutable cluster identity, corroborate live server system ID/data_directory through the approved bootstrap, and validate each runtime/migrator/inviter connection's role/db/port/no TCP/flags. It must reject other paths, IDs, roles, unknown journals, changed hashes and failed state without a reviewed new attempt.

candidate/continuation_protocol.py provides only pure state/identity predicates and safe evidence persistence. Offline tests prove ordering/failure/approval/identity-data rejection; they do not prove OS/server identity. The actual lifecycle/journal/live guard adapter is **not implemented or activated**, pending the additional fixture design decisions. candidate/target.py remains byte-identical to the original; it cannot serve as a ready resumed live guard.

## Preservation before testing

Future approved execution must snapshot preexisting row memberships and row digests in private evidence before any tests, then require all old keys/values to remain identical afterward. New run-owned records may be added, exercised and deleted only within that new namespace. Whole-table after-test counts alone cannot prove old-row preservation when new rows are added. No raw records, credential hashes or membership lists should be published; expose aggregate comparisons/checksums only.
