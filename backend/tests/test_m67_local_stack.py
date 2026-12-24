"""The `docker compose up` demo without Docker: the same setup, server and ETL against a throwaway PostgreSQL.
nginx and the images themselves are checked by `npm run test:local` against the running stack."""
import os, shutil, socket, subprocess, sys, time
from pathlib import Path
import httpx, psycopg, pytest

ROOT = Path(__file__).resolve().parents[2]

def freeport():
    with socket.socket() as s: s.bind(('127.0.0.1', 0)); return s.getsockname()[1]

def wait(url, process):
    for _ in range(150):
        assert process.poll() is None, 'server exited early'
        try:
            if httpx.get(url, timeout=.5).status_code == 200: return
        except httpx.HTTPError: pass
        time.sleep(.1)
    raise AssertionError('not ready: ' + url)

def clean_env(**extra):
    keep = {k: v for k, v in os.environ.items() if not k.startswith(('AI_', 'LLM_', 'GEMINI_', 'JUDGE_', 'M52_', 'PG'))}
    return {**keep, 'PYTHON_DOTENV_DISABLED': '1', 'VIBELEARNING_BACKEND': str(ROOT / 'backend'), **extra}

def test_server_refuses_production_and_public_origins():
    for extra in ({'AI_ENV': 'production'}, {'LOCAL_ORIGIN': 'https://learn.example.com'}):
        r = subprocess.run([sys.executable, str(ROOT / 'deploy/local/server.py')], env={**clean_env(), **extra}, capture_output=True, text=True, timeout=30)
        assert r.returncode != 0 and 'this computer only' in r.stderr

def test_only_the_text_comparison_is_treated_as_local(monkeypatch):
    import asyncio
    monkeypatch.syspath_prepend(str(ROOT / 'deploy/local')); import server
    seen = {}
    async def app(scope, receive, send): seen[scope['path']] = scope['client'][0]
    for path in (server.COMPARE, '/api/v2/cs/submissions', server.COMPARE + '/x'):
        asyncio.run(server.local_compare(app)({'type': 'http', 'path': path, 'client': ('172.18.0.5', 1)}, None, None))
    assert seen == {server.COMPARE: '127.0.0.1', '/api/v2/cs/submissions': '172.18.0.5', server.COMPARE + '/x': '172.18.0.5'}

def test_local_stack(tmp_path):
    if any(not shutil.which(x) for x in ('initdb', 'pg_ctl')): pytest.skip('PostgreSQL CLI unavailable')
    import tempfile
    running = []
    with tempfile.TemporaryDirectory(prefix='m67-') as d:
        data, sock = Path(d) / 'data', Path(d) / 's'; sock.mkdir(mode=0o700)
        run = lambda *a: subprocess.run(a, env={'PATH': os.environ['PATH'], 'LC_ALL': 'C'}, check=True, capture_output=True, timeout=45)
        run('initdb', '-D', str(data), '-U', 'vl_owner', '-A', 'trust', '--no-locale', '-E', 'UTF8')
        run('pg_ctl', '-w', '-D', str(data), '-l', str(tmp_path / 'pg.log'), '-o', f"-k {sock} -c listen_addresses='' -c shared_buffers=32MB", 'start')
        try:
            owner = f'host={sock} user=vl_owner dbname=postgres'; backend, web = freeport(), freeport(); origin = f'http://localhost:{web}'
            for _ in range(2): subprocess.run([sys.executable, str(ROOT / 'deploy/local/setup.py')], env=clean_env(LOCAL_OWNER_DSN=owner), check=True, timeout=60)
            with psycopg.connect(owner) as db: assert db.execute('SELECT count(*) FROM learning.invitations').fetchone()[0] == 1
            with (tmp_path / 'servers.log').open('w') as log:
                def start(args, cwd, **env): p = subprocess.Popen(args, cwd=cwd, env=clean_env(**env), stdout=log, stderr=log); running.append(p); return p
                api = start([sys.executable, str(ROOT / 'deploy/local/server.py')], ROOT, LOCAL_APP_DSN=f'host={sock} user=vl_app dbname=postgres', LOCAL_ORIGIN=origin, LOCAL_PORT=str(backend))
                wait(f'http://127.0.0.1:{backend}/api/v1/learning/readiness', api)
                start(['sh', '-c', f'while true; do "{sys.executable}" -m app.learning_loop.etl; sleep 3; done'], ROOT / 'backend', LEARNING_ETL_DSN=f'host={sock} user=vl_etl dbname=postgres')
                vite = start(['./node_modules/.bin/vite', '--host', 'localhost', '--port', str(web)], ROOT / 'frontend', LOCAL_MVP_BACKEND_URL=f'http://127.0.0.1:{backend}')
                wait(origin, vite)
                r = subprocess.run(['./node_modules/.bin/playwright', 'test', '-c', 'playwright.local.config.ts'], cwd=ROOT / 'frontend', env=clean_env(LOCAL_STACK_URL=origin), capture_output=True, text=True, timeout=240)
                assert r.returncode == 0, r.stdout[-6000:] + r.stderr[-1500:] + (tmp_path / 'servers.log').read_text()[-2000:]
        finally:
            for p in reversed(running): p.terminate()
            for p in running: p.wait(timeout=15)
            run('pg_ctl', '-D', str(data), '-m', 'fast', 'stop')
