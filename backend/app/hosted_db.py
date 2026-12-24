"""Roles and grants for a managed PostgreSQL 17 (docs/m7/02_RUNBOOK.md). Run by the owner, never by the web app.

vl_app     web process        : learner rows through row-level security, no DDL
vl_etl     scheduled job      : migration 005 policies; derived layers only
vl_backup  pg_dump (NOLOGIN)  : read-only, reached with SET ROLE
vl_inviter invitations (NOLOGIN): reached with SET ROLE
Safe to repeat. The connected owner needs CREATEROLE; it does not need superuser or BYPASSRLS.
"""
from psycopg import sql
from psycopg.rows import dict_row
from sqlalchemy import create_engine
from .learning_sync.migrations import migrate

HEAD = '005'
LOGIN, NOLOGIN = ('vl_app', 'vl_etl'), ('vl_backup', 'vl_inviter')
SCHEMAS = ('learning', 'ai_operations', 'bronze', 'silver', 'gold')

GRANTS = '''
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public,learning,gold TO vl_app;
GRANT SELECT ON public.alembic_version,learning.content_revisions TO vl_app;
GRANT SELECT,INSERT ON learning.identity_bindings TO vl_app;
GRANT SELECT,INSERT(tenant_id,id),UPDATE(status,generation) ON learning.users TO vl_app;
GRANT SELECT,UPDATE(accepted_at,user_id,subject_hash) ON learning.invitations TO vl_app;
GRANT SELECT,INSERT,DELETE,UPDATE(expires_at) ON learning.app_sessions TO vl_app;
GRANT SELECT,INSERT,DELETE ON learning.login_transactions TO vl_app;
GRANT SELECT,INSERT,DELETE ON learning.learning_sessions,learning.learning_progress,learning.lesson_progress,learning.rate_counters,learning.user_preferences TO vl_app;
GRANT UPDATE(state_version,state,ended_at) ON learning.learning_sessions TO vl_app;
GRANT UPDATE(progress_version,last_activity_at,derived_state) ON learning.learning_progress TO vl_app;
GRANT UPDATE(stage,completed_stages,prediction_attempts,practice_attempts,prediction_correct,practice_correct,explored,completed,checkpoint,revision,last_activity_at) ON learning.lesson_progress TO vl_app;
GRANT UPDATE(count) ON learning.rate_counters TO vl_app;
GRANT UPDATE(language,updated_at) ON learning.user_preferences TO vl_app;
GRANT SELECT,INSERT,DELETE ON learning.learning_events,learning.assessment_attempts,learning.feedback,learning.event_outbox TO vl_app;
GRANT SELECT,INSERT ON learning.deletion_receipts TO vl_app;
GRANT SELECT ON ALL TABLES IN SCHEMA gold TO vl_app;

GRANT USAGE ON SCHEMA learning,bronze,silver,gold TO vl_etl;
GRANT SELECT ON learning.users,learning.learning_sessions,learning.learning_events,learning.event_outbox TO vl_etl;
GRANT UPDATE(processed_at) ON learning.event_outbox TO vl_etl;
GRANT SELECT,INSERT,DELETE ON ALL TABLES IN SCHEMA bronze,silver,gold TO vl_etl;
GRANT UPDATE ON bronze.watermarks TO vl_etl;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA bronze TO vl_etl;

GRANT USAGE ON SCHEMA public,learning,ai_operations,bronze,silver,gold TO vl_backup;
GRANT SELECT ON ALL TABLES IN SCHEMA public,learning,ai_operations,bronze,silver,gold TO vl_backup;
GRANT SELECT ON ALL SEQUENCES IN SCHEMA public,learning,ai_operations,bronze,silver,gold TO vl_backup;

GRANT USAGE ON SCHEMA learning TO vl_inviter;
GRANT SELECT,INSERT(id,tenant_id,email_hash,expires_at,created_by),UPDATE(revoked_at) ON learning.invitations TO vl_inviter;
GRANT SELECT,DELETE ON learning.app_sessions TO vl_inviter;
GRANT SELECT,UPDATE(generation) ON learning.users TO vl_inviter;
'''

class SetupError(RuntimeError): pass

def inspect(db):
    """Read-only facts shown to the operator before anything changes."""
    with db.cursor(row_factory=dict_row) as c:
        f = c.execute('''SELECT current_database() AS database, current_user AS owner, current_setting('server_version_num')::int/10000 AS major,
          r.rolcreaterole OR r.rolsuper AS can_create_roles, to_regclass('public.alembic_version') IS NOT NULL AS initialised FROM pg_roles r WHERE r.rolname=current_user''').fetchone()
        f['head'] = c.execute('SELECT version_num FROM public.alembic_version').fetchone()['version_num'] if f['initialised'] else None
    db.rollback()
    if f['major'] != 17: raise SetupError('postgresql_17_required')
    if not f['can_create_roles']: raise SetupError('owner_cannot_create_roles')
    return f

def apply_migrations(connect):
    engine = create_engine('postgresql+psycopg://', creator=connect)
    try:
        with engine.begin() as connection: migrate(connection, HEAD)
    finally: engine.dispose()

def apply_roles(db, app_password, etl_password):
    if min(len(app_password), len(etl_password)) < 24 or app_password == etl_password: raise SetupError('two_different_long_passwords_required')
    with db.transaction():
        existing = {r[0] for r in db.execute('SELECT rolname FROM pg_roles WHERE rolname=ANY(%s)', (list(LOGIN + NOLOGIN),)).fetchall()}
        for role in LOGIN + NOLOGIN:
            if role not in existing: db.execute(sql.SQL('CREATE ROLE {} NOLOGIN').format(sql.Identifier(role)))
        for role, password in zip(LOGIN, (app_password, etl_password)):
            # Only the SCRAM verifier travels to the server, so the password cannot end up in its statement log.
            verifier = db.pgconn.encrypt_password(password.encode(), role.encode(), b'scram-sha-256').decode()
            db.execute(sql.SQL('ALTER ROLE {} LOGIN PASSWORD {}').format(sql.Identifier(role), sql.Literal(verifier)))
        for role in NOLOGIN: db.execute(sql.SQL('GRANT {} TO CURRENT_USER WITH INHERIT FALSE, SET TRUE').format(sql.Identifier(role)))
        db.execute(GRANTS)
        verify(db)

def verify(db):
    """Fails the transaction if a job role could do more than intended, or a backup could miss rows."""
    one = lambda q, *a: db.execute(q, a).fetchone()[0]
    roles = list(LOGIN + NOLOGIN)
    if one('SELECT count(*) FROM pg_roles WHERE rolname=ANY(%s) AND NOT (rolsuper OR rolbypassrls OR rolcreatedb OR rolcreaterole OR rolreplication)', roles) != 4: raise SetupError('privileged_job_role')
    if one('SELECT count(*) FROM pg_auth_members m JOIN pg_roles r ON r.oid=m.member WHERE r.rolname=ANY(%s)', roles): raise SetupError('job_role_membership')
    if one("SELECT count(*) FROM pg_shdepend d JOIN pg_roles r ON r.oid=d.refobjid WHERE d.refclassid='pg_authid'::regclass AND d.deptype='o' AND r.rolname=ANY(%s)", roles): raise SetupError('job_role_owns_objects')
    if one("SELECT count(*) FROM unnest(%s::text[]) r, unnest(%s::text[]) s WHERE has_schema_privilege(r,s,'CREATE')", roles, list(SCHEMAS) + ['public']): raise SetupError('job_role_can_create')
    if one("""SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE c.relkind='r' AND c.relrowsecurity AND n.nspname=ANY(%s)
      AND (NOT c.relforcerowsecurity OR NOT EXISTS (SELECT 1 FROM pg_policies p WHERE p.schemaname=n.nspname AND p.tablename=c.relname AND p.policyname='backup_read'))""", list(SCHEMAS)): raise SetupError('row_security_incomplete')
    if one("""SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE c.relkind='r' AND n.nspname=ANY(%s) AND NOT has_table_privilege('vl_backup',c.oid,'SELECT')""", list(SCHEMAS) + ['public']): raise SetupError('backup_would_miss_tables')
    if one("SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE c.relkind='r' AND n.nspname=ANY(%s) AND has_table_privilege('vl_backup',c.oid,'INSERT,UPDATE,DELETE,TRUNCATE')", list(SCHEMAS)): raise SetupError('backup_can_write')
    if one("SELECT has_any_column_privilege('vl_app','learning.invitations','INSERT') OR has_schema_privilege('vl_app','bronze','USAGE') OR has_schema_privilege('vl_etl','ai_operations','USAGE') OR has_table_privilege('vl_etl','learning.identity_bindings','SELECT')"): raise SetupError('unexpected_job_privilege')
