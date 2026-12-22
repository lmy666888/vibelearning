-- m52-local-activation-v2. Sole authoritative grant plan. NOT APPLIED.
-- Requires prior bootstrap cluster-identity/empty-catalog attestation; never run
-- directly on a guessed target. Clean-role baseline only, NOT a repair script.
BEGIN;
DO $guard$
BEGIN
 IF current_database()<>'vl_m52_b1_v2' OR current_user<>'vl_m52b1v2_migrator' THEN
  RAISE EXCEPTION 'dedicated_migration_target_required';
 END IF;
 -- Filesystem/socket/system-identifier attestation is additionally mandatory.
 IF inet_server_addr() IS NOT NULL OR current_setting('port')<>'55435'
    OR current_setting('listen_addresses')<>''
    OR current_setting('server_version_num')::integer/10000<>17 THEN
  RAISE EXCEPTION 'exact_private_cluster_required';
 END IF;
 IF (SELECT version_num FROM public.alembic_version) IS DISTINCT FROM '003' THEN
  RAISE EXCEPTION 'migration_003_required';
 END IF;
 IF (SELECT count(*) FROM pg_roles WHERE rolname IN ('vl_m52b1v2_migrator','vl_m52b1v2_app','vl_m52b1v2_inviter'))<>3 THEN
  RAISE EXCEPTION 'all_three_roles_required';
 END IF;
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname IN ('vl_m52b1v2_migrator','vl_m52b1v2_app','vl_m52b1v2_inviter') AND (rolsuper OR rolbypassrls OR rolcreatedb OR rolcreaterole OR rolreplication)) THEN
  RAISE EXCEPTION 'unprivileged_roles_required';
 END IF;
 IF EXISTS(SELECT FROM pg_roles WHERE rolname IN ('vl_m52b1v2_migrator','vl_m52b1v2_app','vl_m52b1v2_inviter') AND NOT rolcanlogin) THEN
  RAISE EXCEPTION 'login_roles_required';
 END IF;
 IF EXISTS(SELECT FROM pg_auth_members m JOIN pg_roles r ON r.oid=m.member
    WHERE r.rolname IN ('vl_m52b1v2_migrator','vl_m52b1v2_app','vl_m52b1v2_inviter')) THEN
  RAISE EXCEPTION 'role_memberships_forbidden';
 END IF;
 IF EXISTS(SELECT FROM pg_shdepend d JOIN pg_roles r ON r.oid=d.refobjid
    WHERE d.refclassid='pg_authid'::regclass AND d.deptype='o'
    AND r.rolname IN ('vl_m52b1v2_app','vl_m52b1v2_inviter')) THEN
  RAISE EXCEPTION 'runtime_object_ownership_forbidden';
 END IF;
 -- Only objects owned by the migrator may be touched. A DBA-created object
 -- with the same name is not adopted by this script.
 IF EXISTS(SELECT FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname IN ('learning','ai_operations','public')
    AND c.relowner<>(SELECT oid FROM pg_roles WHERE rolname=current_user)) THEN
  RAISE EXCEPTION 'unexpected_object_owner';
 END IF;
 -- Stop on existing direct ACLs / PUBLIC table or column grants. Do not hide
 -- partial activation by REVOKE/repair. Schema public's default USAGE and the
 -- database's default CONNECT/TEMP are explicitly removed below.
 IF EXISTS(SELECT FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace,
    LATERAL aclexplode(c.relacl) a
    WHERE n.nspname IN ('learning','ai_operations','public')
    AND (a.grantee=0 OR a.grantee IN
       (SELECT oid FROM pg_roles WHERE rolname IN ('vl_m52b1v2_app','vl_m52b1v2_inviter'))))
 OR EXISTS(SELECT FROM pg_attribute att JOIN pg_class c ON c.oid=att.attrelid
    JOIN pg_namespace n ON n.oid=c.relnamespace, LATERAL aclexplode(att.attacl) a
    WHERE n.nspname IN ('learning','ai_operations','public') AND (a.grantee=0 OR a.grantee IN
       (SELECT oid FROM pg_roles WHERE rolname IN ('vl_m52b1v2_app','vl_m52b1v2_inviter'))))
 OR EXISTS(SELECT FROM pg_namespace n,LATERAL aclexplode(n.nspacl) a
    WHERE n.nspname IN ('learning','ai_operations','public') AND a.grantee IN
       (SELECT oid FROM pg_roles WHERE rolname IN ('vl_m52b1v2_app','vl_m52b1v2_inviter')))
 OR EXISTS(SELECT FROM pg_database d,LATERAL aclexplode(d.datacl) a
    WHERE d.datname=current_database() AND a.grantee IN
       (SELECT oid FROM pg_roles WHERE rolname IN ('vl_m52b1v2_app','vl_m52b1v2_inviter')))
 OR EXISTS(SELECT FROM pg_default_acl) THEN
  RAISE EXCEPTION 'clean_acl_baseline_required';
 END IF;
END $guard$;
REVOKE ALL ON DATABASE vl_m52_b1_v2 FROM PUBLIC;
GRANT CONNECT ON DATABASE vl_m52_b1_v2 TO vl_m52b1v2_app,vl_m52b1v2_inviter;
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public,learning TO vl_m52b1v2_app;
GRANT USAGE ON SCHEMA learning TO vl_m52b1v2_inviter;
GRANT SELECT ON public.alembic_version,learning.content_revisions TO vl_m52b1v2_app;
GRANT SELECT,INSERT ON learning.identity_bindings TO vl_m52b1v2_app;
GRANT SELECT,INSERT(tenant_id,id),UPDATE(status,generation) ON learning.users TO vl_m52b1v2_app;
GRANT SELECT,UPDATE(accepted_at,user_id,subject_hash) ON learning.invitations TO vl_m52b1v2_app;
-- PostgreSQL row locking (FOR SHARE) requires an UPDATE column privilege.
GRANT SELECT,INSERT,DELETE,UPDATE(expires_at) ON learning.app_sessions TO vl_m52b1v2_app;
GRANT SELECT,INSERT,DELETE ON learning.login_transactions TO vl_m52b1v2_app;
GRANT SELECT,INSERT,DELETE ON learning.learning_sessions,learning.learning_progress,
 learning.lesson_progress,learning.rate_counters,learning.user_preferences TO vl_m52b1v2_app;
GRANT UPDATE(state_version,state,ended_at) ON learning.learning_sessions TO vl_m52b1v2_app;
GRANT UPDATE(progress_version,last_activity_at,derived_state) ON learning.learning_progress TO vl_m52b1v2_app;
GRANT UPDATE(stage,completed_stages,prediction_attempts,practice_attempts,prediction_correct,
 practice_correct,explored,completed,checkpoint,revision,last_activity_at) ON learning.lesson_progress TO vl_m52b1v2_app;
GRANT UPDATE(count) ON learning.rate_counters TO vl_m52b1v2_app;
GRANT UPDATE(language,updated_at) ON learning.user_preferences TO vl_m52b1v2_app;
GRANT SELECT,INSERT,DELETE ON learning.learning_events,learning.assessment_attempts,learning.feedback TO vl_m52b1v2_app;
GRANT SELECT,INSERT ON learning.deletion_receipts TO vl_m52b1v2_app;
-- Owner-only CLI; no public administrator endpoint or schema privileges.
GRANT SELECT,INSERT(id,tenant_id,email_hash,expires_at,created_by),UPDATE(revoked_at) ON learning.invitations TO vl_m52b1v2_inviter;
GRANT SELECT,DELETE ON learning.app_sessions TO vl_m52b1v2_inviter;
-- FOR UPDATE user-row lock used by revoke; owner RLS context remains enforced.
GRANT SELECT,UPDATE(generation) ON learning.users TO vl_m52b1v2_inviter;
-- Effective checks include PUBLIC, inheritance and ownership, not only ACL rows.
DO $verify$
DECLARE r text; tab record;
BEGIN
 FOREACH r IN ARRAY ARRAY['vl_m52b1v2_app','vl_m52b1v2_inviter'] LOOP
  IF has_database_privilege(r,current_database(),'CREATE')
     OR has_database_privilege(r,current_database(),'TEMP') THEN
   RAISE EXCEPTION 'runtime_database_creation_forbidden';
  END IF;
  FOR tab IN SELECT oid,nspname FROM pg_namespace WHERE nspname !~ '^pg_' AND nspname<>'information_schema' LOOP
   IF has_schema_privilege(r,tab.oid,'CREATE') THEN RAISE EXCEPTION 'runtime_schema_creation_forbidden'; END IF;
  END LOOP;
  FOR tab IN SELECT c.oid FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname='ai_operations' OR (n.nspname='learning' AND
      (c.relname IN ('schema_migrations','revoked_tokens','ai_usage_ledger') OR
       (r='vl_m52b1v2_inviter' AND c.relname NOT IN ('users','invitations','app_sessions')))) LOOP
   IF has_table_privilege(r,tab.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
      OR has_any_column_privilege(r,tab.oid,'SELECT,INSERT,UPDATE,REFERENCES') THEN
    RAISE EXCEPTION 'unexpected_runtime_table_privilege';
   END IF;
  END LOOP;
 END LOOP;
 IF has_table_privilege('vl_m52b1v2_app','learning.invitations','INSERT,DELETE,TRUNCATE')
    OR has_any_column_privilege('vl_m52b1v2_app','learning.invitations','INSERT')
    OR has_column_privilege('vl_m52b1v2_app','learning.invitations','revoked_at','UPDATE')
    OR has_column_privilege('vl_m52b1v2_inviter','learning.invitations','accepted_at','UPDATE') THEN
  RAISE EXCEPTION 'invitation_capability_separation_failed';
 END IF;
 IF EXISTS(SELECT FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname='learning' AND c.relname IN
     ('users','learning_sessions','learning_events','assessment_attempts','learning_progress',
      'user_preferences','feedback','ai_usage_ledger','deletion_receipts','revoked_tokens','rate_counters','lesson_progress')
    AND NOT (c.relrowsecurity AND c.relforcerowsecurity)) THEN
  RAISE EXCEPTION 'force_rls_required';
 END IF;
 IF (SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname='learning' AND c.relname IN
     ('users','learning_sessions','learning_events','assessment_attempts','learning_progress',
      'user_preferences','feedback','ai_usage_ledger','deletion_receipts','revoked_tokens','rate_counters','lesson_progress'))<>12 THEN
  RAISE EXCEPTION 'all_twelve_owner_tables_required';
 END IF;
END $verify$;
COMMIT;
