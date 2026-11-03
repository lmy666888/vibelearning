# M2.2 review-only deployment assets

Nothing in this directory creates a VM or starts a container. `deployment-plan.json` is a non-executable review record; `null` means unknown, not a default. The immutable Judge0 image identity was obtained from the public registry manifest without pulling the image; it is an unapproved compatibility reference, not a patched/security-approved production image.

`guest-preflight.py` is a bounded, read-only inventory tool intended for manual execution inside a separately approved dedicated guest. It always exits 2 and never certifies a sandbox. It reads no env files, Docker inspect environments, credentials or student source. Do not treat inventory output as authorization. No startup/teardown script is provided: there is no approved guest, host manager, image, network or privilege plan to operate safely yet.

Approval/design gates, guest setup, lifecycle and rollback: [deployment plan](../../docs/CS_JUDGE_M22_DEPLOYMENT_PLAN.md). Trusted result blocker: [design](../../docs/CS_JUDGE_TRUSTED_VERDICT_DESIGN.md). No file here changes existing Physics deployment Compose.
