"""Hosted profile end to end against a managed-service-shaped PostgreSQL. All data is synthetic."""
import asyncio, base64, getpass, http.server, json, os, threading
import psycopg, pytest
from fastapi.testclient import TestClient
from hosted_cluster import APP_PASSWORD, ETL_PASSWORD, hosted
from test_m48_postgres import cluster
from test_m52_account import account
from app import hosted_admin, hosted_db, hosted_job
from app.hosted import public_peer
from app.learning_sync import account_config, hosted as profile
from app.learning_sync.local_gate import GateError

TENANT = '6f0c1d52-0000-4000-8000-0000000000aa'

def admin(monkeypatch, hosted, action, email='learner@example.invalid', confirm='vibelearning', argv=()):
    prompts = lambda p: hosted['url'] if 'connection URL' in p else ETL_PASSWORD if 'VL_ETL' in p else email
    with monkeypatch.context() as m:
        m.setattr(getpass, 'getpass', prompts); m.setattr('builtins.input', lambda p: confirm); m.setattr('sys.stdin.isatty', lambda: True, raising=False)
        m.setenv('VL_APP_PASSWORD', APP_PASSWORD); m.setenv('M52_BETA_TENANT_ID', TENANT); hosted_admin.main([action, *argv])

def settings(hosted):
    return dict(M52_ENABLED='true', M52_PROFILE='hosted', M52_DB_HOST=hosted['host'], M52_DB_PORT=hosted['port'], M52_DB_NAME='vibelearning', VL_APP_PASSWORD=APP_PASSWORD, VL_ETL_PASSWORD=ETL_PASSWORD,
                M52_GOOGLE_CLIENT_ID='synthetic', M52_GOOGLE_CLIENT_SECRET='synthetic', M52_BETA_TENANT_ID=TENANT, RENDER_EXTERNAL_URL='https://vibelearning.example.invalid',
                M52_SESSION_ENCRYPTION_KEY=base64.b64encode(b'\xfb\xff' * 16).decode(), AI_ENV='production', AI_ENABLED='false')

@pytest.fixture
def clean_env(monkeypatch):
    for k in [k for k in os.environ if k.upper().startswith('PG')]: monkeypatch.delenv(k)

def test_setup_needs_confirmation_then_migrates_and_can_be_repeated(hosted, monkeypatch, clean_env, capsys):
    with pytest.raises(hosted_db.SetupError, match='not_confirmed'): admin(monkeypatch, hosted, 'setup', confirm='yes')
    with hosted['platform']() as db: assert db.execute("SELECT to_regclass('public.alembic_version')").fetchone()[0] is None
    admin(monkeypatch, hosted, 'setup'); admin(monkeypatch, hosted, 'setup'); admin(monkeypatch, hosted, 'status')
    out = capsys.readouterr().out
    assert 'schema empty' in out and 'schema 005' in out and APP_PASSWORD not in out
    log = hosted['log'].read_text(); assert 'SCRAM-SHA-256$' in log and APP_PASSWORD not in log and ETL_PASSWORD not in log
    # A missing backup policy must stop setup: such a dump would silently lose rows.
    with hosted['platform']() as db: db.execute('DROP POLICY backup_read ON learning.feedback')
    try:
        with pytest.raises(hosted_db.SetupError, match='row_security_incomplete'): admin(monkeypatch, hosted, 'setup')
    finally:
        with hosted['platform']() as db: db.execute("CREATE POLICY backup_read ON learning.feedback FOR SELECT USING (current_user='vl_backup')")

def test_app_and_job_roles_are_separate(hosted, clean_env):
    env = settings(hosted)
    with psycopg.connect(**profile.database_kwargs(env)) as app:
        for q in ('SELECT * FROM bronze.raw_events', 'CREATE TABLE public.x(id int)', "INSERT INTO learning.invitations(id) VALUES(gen_random_uuid())", 'SET ROLE vl_backup'):
            with pytest.raises(psycopg.errors.InsufficientPrivilege), app.transaction(): app.execute(q)
    with psycopg.connect(**profile.database_kwargs(env, 'vl_etl', 'VL_ETL_PASSWORD')) as job:
        for q in ('SELECT * FROM learning.identity_bindings', 'SELECT * FROM learning.app_sessions', 'DELETE FROM learning.users'):
            with pytest.raises(psycopg.errors.InsufficientPrivilege), job.transaction(): job.execute(q)
    with pytest.raises(psycopg.OperationalError): psycopg.connect(**{**profile.database_kwargs(env), 'sslmode': 'disable'})

def test_sign_in_learning_etl_and_revocation_on_the_real_app(hosted, account, monkeypatch, clean_env, capsys, tmp_path):
    import app.main as main
    from app import hosted_backup
    from test_m65_loop import answer, NOW
    from urllib.parse import parse_qs, urlparse
    s = account; email = 'learner@example.invalid'; s['state']['email'] = email; env = settings(hosted)
    for k, v in env.items(): monkeypatch.setenv(k, v)
    monkeypatch.setattr(account_config, 'GoogleOIDC', lambda *a: s['identity'].provider); monkeypatch.setattr(main.app.state, 'learning_runtime', None, raising=False)
    admin(monkeypatch, hosted, 'invite', email)
    with pytest.raises(psycopg.errors.UniqueViolation): admin(monkeypatch, hosted, 'invite', email)
    with pytest.raises(hosted_db.SetupError, match='no_invitation'): admin(monkeypatch, hosted, 'revoke', 'someone-else@example.invalid')
    origin = 'https://vibelearning.example.invalid'
    with TestClient(main.app, base_url=origin) as c:
        def login():
            r = c.get('/api/auth/google/start', follow_redirects=False); q = parse_qs(urlparse(r.headers['location']).query); s['state'].update(nonce=q['nonce'][0], challenge=q['code_challenge'][0])
            return c.get('/api/auth/google/callback', params={'state': q['state'][0], 'code': 'synthetic'}, follow_redirects=False)
        done = login(); assert done.status_code == 303 and '__Host-vl_session' in done.headers['set-cookie'] and 'Secure' in done.headers['set-cookie']
        me = c.get('/api/auth/me').json(); headers = {'Origin': origin, 'X-CSRF-Token': me['csrfToken']}
        assert c.post('/api/v1/learning/v3/events', json={'version': 3, 'generation': me['generation'], 'events': [answer('bst', True, NOW() - 1000)]}, headers=headers).status_code == 200
        with psycopg.connect(**profile.database_kwargs(env, 'vl_etl', 'VL_ETL_PASSWORD')) as conn: assert hosted_job.etl.run(conn, predictor=None)['ingested'] == 1
        review = c.get('/api/v1/learning/review').json(); assert [x['concept'] for x in review['concepts']] == ['bst'] and review['pendingEvidence'] == 0
        # Rows made by the real flow must survive a backup and restore, not only hand-made ones.
        dump = hosted_backup.backup(hosted_admin.owner_kwargs(hosted['url']), tmp_path / 'b'); assert hosted_backup.drill(dump)[1] > 10
        admin(monkeypatch, hosted, 'revoke', email); assert c.get('/api/auth/me').status_code == 401
        assert login().headers['location'].endswith('/?auth=denied')

@pytest.mark.parametrize('change,code', [({'M52_DB_HOST': ''}, 'hosted_configuration_incomplete'), ({'RENDER_EXTERNAL_URL': 'http://x.example.invalid'}, 'hosted_https_origin_required'),
    ({'M52_SESSION_ENCRYPTION_KEY': 'short'}, 'hosted_session_key_invalid'), ({'M52_DB_HOST': 'a,b'}, 'hosted_database_address_invalid')])
def test_bad_configuration_is_refused_with_a_fixed_code(hosted, clean_env, change, code):
    with pytest.raises(GateError, match='^' + code + '$'): account_config.configured_runtime({**settings(hosted), **change})

def test_privileged_role_is_refused(hosted, clean_env):
    with hosted['platform']() as db: db.execute('ALTER ROLE vl_app CREATEDB')
    try:
        with pytest.raises(GateError, match='hosted_connection_rejected'): account_config.configured_runtime(settings(hosted))
    finally:
        with hosted['platform']() as db: db.execute('ALTER ROLE vl_app NOCREATEDB')

def test_accounts_recover_when_the_database_returns(monkeypatch, clean_env, capsys):
    import time
    import app.main as main
    calls = []; ready = type('Runtime', (), {'close': lambda self: None, 'identity': None})()
    def runtime():
        calls.append(1)
        if len(calls) < 3: raise GateError('hosted_connection_rejected')
        return ready
    monkeypatch.setenv('M52_PROFILE', 'hosted'); monkeypatch.setattr(main, 'configured_runtime', runtime); monkeypatch.setattr(main, 'RETRY_SECONDS', .02); monkeypatch.setattr(main.app.state, 'learning_runtime', None, raising=False)
    with TestClient(main.app) as c:
        assert c.get('/api/live').status_code == 200
        for _ in range(100):
            if main.app.state.learning_runtime is ready: break
            time.sleep(.02)
        assert main.app.state.learning_runtime is ready and len(calls) == 3
    main.app.state.learning_runtime = None

def test_no_hosted_request_looks_local():
    seen = []
    async def app(scope, receive, send): seen.append(scope['client'][0])
    asyncio.run(public_peer(app)({'type': 'http', 'client': ('127.0.0.1', 5)}, None, None)); assert seen == ['0.0.0.0']

@pytest.mark.parametrize('ready,exit_code', [(True, 0), (False, 1)])
def test_job_reports_failures_through_its_exit_code(hosted, monkeypatch, clean_env, capsys, ready, exit_code):
    class H(http.server.BaseHTTPRequestHandler):
        def do_GET(self): self.send_response(200 if ready else 503); self.end_headers(); self.wfile.write(json.dumps({'ready': ready}).encode())
        def log_message(self, *a): pass
    server = http.server.HTTPServer(('127.0.0.1', 0), H); threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        for k, v in {**settings(hosted), 'WEB_HOSTPORT': f'127.0.0.1:{server.server_port}'}.items(): monkeypatch.setenv(k, v)
        assert hosted_job.main() == exit_code
        out = capsys.readouterr(); assert '"event": "etl"' in out.out and ETL_PASSWORD not in out.out + out.err and ('job_failed' in out.err) == (not ready)
    finally: server.shutdown()
