"""A throwaway PostgreSQL 17 that satisfies the real local gate (app/learning_sync/local_gate.py).

The gate hard-codes one Mac's paths and port 55432. Instead of stubbing its checks, tests point those path
constants at a private temporary directory and run every check for real. The port number is only part of the
socket's file name here: listen_addresses is empty, so the owner's own database on that port is never reached.
"""
import json, os, secrets, shutil, subprocess, sys, tempfile
from pathlib import Path
import psycopg, pytest
from psycopg import sql
from sqlalchemy import URL, create_engine
from app.learning_sync import local_gate as gate
from app.learning_sync.migrations import migrate

ROOT = Path(__file__).resolve().parents[2]
PORT = 55432
ROLES = ('vl_migrator', 'vl_beta_app', 'vl_beta_inviter')

@pytest.fixture
def gate_cluster(monkeypatch):
    if any(not shutil.which(x) for x in ('initdb', 'pg_ctl')): pytest.skip('PostgreSQL command-line tools not installed')
    version = subprocess.run(['initdb', '--version'], capture_output=True, text=True, check=True).stdout
    if ' 17.' not in version: pytest.skip(f'the gate accepts PostgreSQL 17 only; found {version.strip()}')
    base = Path(tempfile.mkdtemp(prefix='m52g-')).resolve()
    try:
        try: gate.checked_path(base, directory=True)
        except gate.GateError as error: pytest.skip(f'the gate refuses this temporary directory ({error}): set TMPDIR to a directory only you can write to')
        data, sock, private = base / 'pg' / 'data', base / 's', base / 'private'
        for d in (data.parent, sock, private): d.mkdir(mode=0o700)
        env = {'PATH': os.environ['PATH'], 'LC_ALL': 'C'}
        run = lambda *args: subprocess.run(args, env=env, check=True, capture_output=True, text=True, timeout=45)
        run('initdb', '-D', str(data), '-U', 'vl_bootstrap', '-A', 'trust', '--no-locale', '-E', 'UTF8')
        hba = data / 'pg_hba.conf'; hba.write_text('local all vl_beta_app,vl_beta_inviter scram-sha-256\n' + hba.read_text())
        ctl = lambda action, *more: run('pg_ctl', '-D', str(data), '-w', *more, action)
        options = f"-p {PORT} -k {sock} -c listen_addresses='' -c unix_socket_permissions=0700 -c max_connections=30 -c shared_buffers=32MB"
        start = lambda: ctl('start', '-l', str(data.parent / 'log'), '-o', options)
        connect = lambda user='vl_bootstrap', db='postgres', **kw: psycopg.connect(host=str(sock), port=PORT, user=user, dbname=db, **{'autocommit': True, **kw})
        start()
        try:
            # The gate compares postmaster.pid with the server's start time in whole seconds; start again if they straddle one.
            for _ in range(5):
                with connect() as admin: started = admin.execute('SELECT floor(extract(epoch FROM pg_postmaster_start_time()))::bigint').fetchone()[0]
                if int((data / 'postmaster.pid').read_text().splitlines()[2]) == started: break
                ctl('stop', '-m', 'fast'); start()
            passwords = {role: secrets.token_urlsafe(24) for role in ROLES}
            with connect() as admin:
                for role in ROLES:
                    admin.execute(sql.SQL('CREATE ROLE {} LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOREPLICATION PASSWORD {}').format(sql.Identifier(role), sql.Literal(passwords[role])))
                admin.execute('CREATE DATABASE vibelearning_beta OWNER vl_migrator')
                identifier = admin.execute('SELECT system_identifier FROM pg_control_system()').fetchone()[0]
            engine = create_engine(URL.create('postgresql+psycopg', username='vl_migrator', database='vibelearning_beta', query={'host': str(sock), 'port': str(PORT)}))
            try:
                with engine.begin() as connection: migrate(connection, '003')
            finally: engine.dispose()
            with connect('vl_migrator', 'vibelearning_beta') as migration: migration.execute((ROOT / 'docs/M52_ACTIVATION_GRANTS.sql').read_text())
            info = data.stat(); receipt = private / 'cluster-identity.json'; passfile = private / 'runtime.pgpass'
            receipt.write_text(json.dumps(dict(plan='m52-local-activation-v2', data_directory=str(data), socket=str(sock), port=PORT, major=17, system_identifier=str(identifier), device=info.st_dev, inode=info.st_ino)))
            passfile.write_text(f"{sock}:{PORT}:vibelearning_beta:vl_beta_app:{passwords['vl_beta_app']}\n")
            for f in (receipt, passfile): f.chmod(0o600)
            for name, value in dict(DATA=data, SOCKET=sock, PRIVATE=private, RECEIPT=receipt, PASSFILES={**gate.PASSFILES, 'runtime': passfile}).items(): monkeypatch.setattr(gate, name, value)
            for name in [k for k in os.environ if k.upper().startswith('PG')]: monkeypatch.delenv(name)
            dsn = lambda role: f'host={sock} port={PORT} dbname=vibelearning_beta user={role}'

            def invite_admin_cli(action, tenant, email):
                """The owner's interactive command, with the two hidden prompts answered."""
                import getpass
                from app.learning_sync import invite_admin
                with monkeypatch.context() as m:
                    m.setenv('M52_ADMIN_DSN', dsn('vl_beta_inviter')); m.setattr(sys, 'argv', ['invite-admin', action, '--tenant', tenant]); m.setattr('sys.stdin.isatty', lambda: True, raising=False)
                    m.setattr(getpass, 'getpass', lambda prompt: passwords['vl_beta_inviter'] if 'password' in prompt else email)
                    invite_admin.main()
            yield dict(dsn=dsn, connect=connect, passfile=str(passfile), invite_admin=invite_admin_cli)
        finally: ctl('stop', '-m', 'fast')
    finally: shutil.rmtree(base)
