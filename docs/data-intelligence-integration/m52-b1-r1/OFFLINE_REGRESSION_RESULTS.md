# Actual offline regression evidence

Command, from /Users/mingyi/Projects/vibelearning-ai:

```sh
PYTHONDONTWRITEBYTECODE=1 PYTHON_DOTENV_DISABLED=1 backend/.venv/bin/python -B docs/data-intelligence-integration/m52-b1-r1/candidate/offline_unit.py -v
```

Final actual result: **29 PASS,0FAIL,0ERROR,0SKIPPED,0DESELECTED; exit0**. Unittest standalone execution installs an audit hook rejecting socket/DNS/process execution before imports. It does not load Pytest conftest or collect integration fixtures. psycopg exception objects are constructed locally; connect is mocked when the single AST-extracted candidate test is exercised. Other tests run pure functions or use automatically cleaned temporary synthetic evidence files, never a database directory.

Coverage:28P01/observed None rejection; mandatory target attestation/type; absent/wrong socket/role; unreachable/timeout; unexpected SQLSTATE; unrelated exception; message spoof/size bound; successful wrong-password connection rejected; actual candidate function accepts the observed failure with mocked connector. Additional protocol tests reject absent approval/fixture blockers/out-of-order/failed-attempt resumption/identity mismatch; require exact27/zero errors/skips/deselections; preserve nonzero/signal numeric return code before raising; bound/redact output; preserve actual local fake JUnit bytes and hash while excluding raw failure payloads; missing JUnit cannot lose the child code.

These29 are **offline unit tests**, not another run of the27 real PostgreSQL cases. Initial27-unit development checkpoint was superseded by29; do not sum reruns. The original real-database result is still26/27. No database, network, model, cloud, provider, migration or service execution occurred in R1 preparation.

Offline metadata revalidation: original plan/manifest hashes and159 source/6 binary pins match; original failed/stopped receipt, expected system ID7716719885741437435, data/root inode/device/UID/config hashes,0700 target dirs/0600 synthetic credential-file metadata all match. Credential contents were not read. pg_controldata is an offline control-file read, not a start/connect/SQL operation; state remains shut down. No production/academic database target was inspected or contacted.
