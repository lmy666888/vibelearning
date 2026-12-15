"""Verify the operator grant plan on a fresh disposable database, never existing services."""
from pathlib import Path
import sys
import psycopg
import pytest
from sqlalchemy import create_engine,URL
from test_m48_postgres import cluster
from test_m52_account import account,create,event,send,CP
from app.learning_sync.migrations import migrate
from app.learning_sync.postgres import PostgresDatabase
from app.learning_sync import invite_admin

def test_migration_owner_runtime_and_inviter_least_privileges(account,monkeypatch):
    s=account;admin=s['admin'];host=s['cluster']['host'];root=Path(__file__).resolve().parents[2]
    admin.execute('''CREATE ROLE vl_migrator LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOREPLICATION;
      CREATE ROLE vl_beta_app LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOREPLICATION;
      CREATE ROLE vl_beta_inviter LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOREPLICATION;''')
    admin.execute('CREATE DATABASE vibelearning_beta OWNER vl_migrator')
    engine=create_engine(URL.create('postgresql+psycopg',username='vl_migrator',database='vibelearning_beta',query={'host':host}))
    try:
        with engine.begin() as connection:migrate(connection,'003')
        with psycopg.connect(host=host,user='vl_migrator',dbname='vibelearning_beta',autocommit=True) as migration:
            migration.execute((root/'docs/M52_ACTIVATION_GRANTS.sql').read_text())
            assert migration.execute('SELECT version_num FROM public.alembic_version').fetchone()[0]=='003'
            assert migration.execute("SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='learning' AND c.relname IN ('users','learning_sessions','learning_events','lesson_progress') AND c.relrowsecurity AND c.relforcerowsecurity").fetchone()[0]==4
        s['db'].close()
        db=PostgresDatabase(f'host={host} dbname=vibelearning_beta user=vl_beta_app');s['identity'].database=db;s['service'].database=db
        monkeypatch.setenv('M52_ADMIN_DSN',f'host={host} dbname=vibelearning_beta user=vl_beta_inviter')
        import getpass
        monkeypatch.setattr(getpass,'getpass',lambda prompt:s['state']['email'])
        monkeypatch.setattr(sys,'argv',['invite-admin','create','--tenant',s['tenant']]);invite_admin.main()
        assert s['login']().status_code==303
        assert s['c'].get('/api/v1/learning/readiness').json()['ready']
        b=create(s);r=send(s,b,[event('lesson_started',{'checkpoint':CP})]);assert r.status_code==200,r.text
        assert s['c'].get('/api/v1/learning/dashboard').json()['summary']['started']==1
        assert len(s['c'].get('/api/v1/learning/export').json()['data']['learning_events'])==1
        with psycopg.connect(host=host,user='vl_beta_app',dbname='vibelearning_beta') as runtime:
            assert not any(runtime.execute('SELECT rolsuper,rolbypassrls,rolcreatedb,rolcreaterole FROM pg_roles WHERE rolname=current_user').fetchone())
            assert runtime.execute('SELECT count(*) FROM learning.learning_events').fetchone()[0]==0
            with pytest.raises(psycopg.errors.InsufficientPrivilege):
                with runtime.transaction():runtime.execute('CREATE TABLE public.forbidden(id int)')
            with pytest.raises(psycopg.errors.InsufficientPrivilege):
                with runtime.transaction():runtime.execute('SELECT * FROM ai_operations.control')
            assert runtime.execute("SELECT has_table_privilege(current_user,'learning.invitations','INSERT')").fetchone()[0] is False
            with pytest.raises(psycopg.errors.RaiseException):
                with runtime.transaction():runtime.execute((root/'docs/M52_ACTIVATION_GRANTS.sql').read_text())
        # Wrong or missing head is rejected atomically, never silently approved.
        with psycopg.connect(host=host,user='vl_migrator',dbname='vibelearning_beta') as migration:
            for mutation in ("UPDATE public.alembic_version SET version_num='002'",'DELETE FROM public.alembic_version'):
                with pytest.raises(psycopg.errors.RaiseException):
                    with migration.transaction():
                        migration.execute(mutation);migration.execute((root/'docs/M52_ACTIVATION_GRANTS.sql').read_text())
                assert migration.execute('SELECT version_num FROM public.alembic_version').fetchone()[0]=='003'
        monkeypatch.setattr(sys,'argv',['invite-admin','revoke','--tenant',s['tenant']]);invite_admin.main()
        assert s['c'].get('/api/auth/me').status_code==401
    finally:engine.dispose()


def test_private_socket_scram_passfile_without_owner_credentials(cluster,tmp_path):
    """Only changes this fixture's temporary cluster; no real password file is inspected."""
    import secrets,time
    from psycopg import sql
    admin=cluster['admin'];host=cluster['host'];role='vl_scram_probe';password=secrets.token_urlsafe(32)
    admin.execute(sql.SQL('CREATE ROLE {} LOGIN NOSUPERUSER NOBYPASSRLS PASSWORD {}').format(sql.Identifier(role),sql.Literal(password)))
    hba=Path(host).parent/'data'/'pg_hba.conf';original=hba.read_text()
    passfile=tmp_path/'pgpass'
    passfile.write_text(f'{host}:5432:postgres:{role}:{password}\n');passfile.chmod(0o600)
    wrong=tmp_path/'wrong-passfile';wrong.write_text(f'{host}:5432:postgres:{role}:synthetic-wrong-password\n');wrong.chmod(0o600)
    try:
        hba.write_text(f'local all {role} scram-sha-256\n'+original)
        assert admin.execute('SELECT pg_reload_conf()').fetchone()[0]
        loaded=False
        for _ in range(40):
            try:
                with psycopg.connect(host=host,port=5432,dbname='postgres',user=role,passfile=str(wrong),connect_timeout=1):pass
            except psycopg.OperationalError:loaded=True;break
            time.sleep(.05)
        assert loaded,'temporary SCRAM rule was not loaded'
        with psycopg.connect(host=host,port=5432,dbname='postgres',user=role,passfile=str(passfile),connect_timeout=1) as db:
            assert db.execute('SELECT current_user,inet_server_addr()').fetchone()==(role,None)
        with pytest.raises(psycopg.OperationalError):
            psycopg.connect(host=host,port=5432,dbname='postgres',user=role,passfile=str(wrong),connect_timeout=1)
    finally:
        hba.write_text(original);admin.execute('SELECT pg_reload_conf()')
