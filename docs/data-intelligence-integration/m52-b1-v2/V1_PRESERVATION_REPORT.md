# V1 and academic preservation — actual offline checks

Date:2026-12-08. **PASS within captured filesystem/source scope.**

- 1202 existing nonsecret source/reference/artifact files unchanged, including the original approved B.1 inputs, V1 execution/JUnit/shutdown receipts and all captured R1 candidates/reports.
- 1401 V1 root/data/socket/private entries match inode/device/owner/mode/size/mtime metadata. Credential file values and database row contents were not read; no V1 lifecycle/connection/SQL or control-binary probe was run. Original failed/stopped state and known system identity remain original immutable evidence.
- 38 indexed external academic files match SHA-256. Hashing frozen artifact bytes is preservation only; no model deserialization/import/training/inference. This is not an unrestricted filesystem or live database audit.
- Branch `feat/release-hardening-scientific-qa` / HEAD `2f21b19f5ea413a7e781939c8911c711f9b5da0f` unchanged. Production application source unchanged. No commit/push/deploy.
- New V2 root/socket do not exist, no credentials generated, no database created/started/connected or SQL executed. All writes are this separate preparation directory and temporary synthetic unit artifacts.

V1 remains PARTIAL permanently for this milestone; R1 original29/29 offline evidence remains unchanged. The new V2 runner can only target its own new namespace, rejects V1 system identity and uses V1 metadata only for read-only preservation checks. There is no retained-V1 continuation operator/adapter or edited state receipt. Final metadata equality records observed preservation, not protection against malicious same-UID manipulation or unrelated concurrent actors.
