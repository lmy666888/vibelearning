# R1 root cause and authorized source-only correction

Date:2026-12-07. Original B.1 verdict remains **PARTIAL**: actual27 collected/26PASS/1FAIL/0errors/0skipped/0deselected. Stages1–9 passed; stage10 failed;11–14 did not execute. Authorized failure-stop succeeded. No original result, manifest, receipt or JUnit is rewritten here.

The actual failure was prepared/integration_tests.py:test_wrong_password_rejected line98. The server rejected the deliberately incorrect password on the exact55434 Unix socket/runtime role. The actual psycopg.OperationalError carried sqlstate=None; the fixture unconditionally required28P01. This was a diagnostic assertion mismatch in this observed connection-establishment path, not successful unauthorized authentication. Original server-rejection and JUnit evidence are in execution-20261207-v1; no missing historical stdout is reconstructed.

## Applied only in a separately versioned candidate

candidate/integration_tests.py is a copy of the original with only this test changed: add a correct-credential open_db('runtime') check (existing independent connection guard), retain pytest.raises(psycopg.OperationalError), and delegate diagnostic classification to candidate/auth_diagnostics.py. Original prepared/integration_tests.py is unchanged. candidate/target.py is a byte-identical reference copy, **not** an activated continuation guard.

The pure classifier requires an actual OperationalError and target_attested is True. It admits authoritative28P01 only in that independently attested context, rejecting any explicit contradictory socket/role. When SQLSTATE is None it requires a full anchored match of the observed password-rejection message for exactly the expected socket/role; missing socket, unrelated message, timeout/unreachable/wrong role/path/multiple lines/unexpected SQLSTATE rejects. No input clamping, exception suppression, HBA/auth/role/RLS or production guard change.

Successful connection with the deliberately wrong password still fails pytest.raises. An offline test executes that actual candidate function through its AST with fake connection functions to verify it fails; no integration fixture or real connection is imported/executed for that check. This is stronger than treating any OperationalError as an expected password failure.

## Scope distinctions

- Applied candidate: diagnostic helper, one test correction and its positive-control check; standalone offline tests.
- Applied offline protocol candidate: pure state-transition/identity-data predicates and bounded safe child-result persistence, with no process/database/lifecycle APIs. This is not an executable continuation operator.
- Unapplied proposals requiring separate approval: data-preserving isolation of BFF cleanup, bounded catalog mutation probes, new attempt journal/live guard adapter and actual start/restart/stop integration.
- Database/roles/credentials/data: no writes or lifecycle; existing stopped cluster only revalidated by metadata and offline pg_controldata.
