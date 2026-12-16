"""Persona 2 end to end: disposable PostgreSQL, mocked Google, the real BFF, events v3, ETL and review.
Owns its own database and HTTP fixture; never touches the deployed app, persistent databases or real Google."""
import os, socket, subprocess, threading, time
from pathlib import Path
from urllib.parse import urlencode
import httpx, psycopg, uvicorn
from fastapi import Request
from fastapi.responses import RedirectResponse
from test_m52_account import account
from test_m48_postgres import cluster
from app.learning_loop.api import router as loop_router
from app.learning_loop import etl

def freeport():
    with socket.socket() as s: s.bind(('127.0.0.1', 0)); return s.getsockname()[1]

def test_persona2_review_loop_in_a_browser(account, tmp_path):
    s = account; backend, frontend = freeport(), freeport(); origin = f'http://127.0.0.1:{frontend}'; app = s['app']; s['identity'].frontend_origin = origin
    s['admin'].execute('GRANT USAGE ON SCHEMA gold TO m48_app; GRANT SELECT ON ALL TABLES IN SCHEMA gold TO m48_app; GRANT SELECT,INSERT,DELETE ON learning.event_outbox TO m48_app')
    app.include_router(loop_router, prefix='/api')
    s['state'].update(sub='synthetic-m65-p2', email='synthetic-m65-p2@example.invalid'); s['invite']()
    @app.get('/api/__m52_oidc')
    def mocked_authorization(request: Request):
        q = request.query_params; s['state'].update(nonce=q['nonce'], challenge=q['code_challenge'])
        return RedirectResponse(origin + '/api/auth/google/callback?' + urlencode({'state': q['state'], 'code': 'synthetic-only'}), 302)
    runs = []
    @app.post('/api/__m65_etl')
    def run_etl():  # the scheduled job, triggered by the test instead of a timer
        with psycopg.connect(host=s['cluster']['host'], user='m48_owner', dbname='postgres') as conn:
            runs.append(etl.run(conn, predictor=None)); return runs[-1]
    server = uvicorn.Server(uvicorn.Config(app, host='127.0.0.1', port=backend, log_level='error', access_log=False))
    thread = threading.Thread(target=server.run, daemon=True); thread.start()
    root = Path(__file__).resolve().parents[2]
    env = {**os.environ, 'LOCAL_MVP_BACKEND_URL': f'http://127.0.0.1:{backend}', 'M65_BROWSER_BASE_URL': origin, 'M65_BROWSER_OUTPUT': str(tmp_path / 'browser-output'), 'M65_SCREENSHOTS': os.environ.get('M65_SCREENSHOTS', '')}
    with (tmp_path / 'vite.log').open('w') as log:
        vite = subprocess.Popen(['./node_modules/.bin/vite', '--host', '127.0.0.1', '--port', str(frontend)], cwd=root / 'frontend', env=env, stdout=log, stderr=log)
        try:
            for _ in range(100):
                try:
                    if httpx.get(origin, timeout=.2).status_code == 200: break
                except httpx.HTTPError: pass
                time.sleep(.1)
            result = subprocess.run(['./node_modules/.bin/playwright', 'test', '-c', 'playwright.m65.config.ts'], cwd=root / 'frontend', env=env, capture_output=True, text=True, timeout=240)
            assert result.returncode == 0, result.stdout + '\n' + result.stderr
            print(result.stdout)
        finally:
            vite.terminate(); vite.wait(timeout=10); server.should_exit = True; thread.join(timeout=10)
    # The browser's facts went through the outbox and the ETL into gold.
    assert len(runs) == 3 and runs[0]['ingested'] == 8 and runs[1]['ingested'] >= 3 and all(r['shadow'] == 'model_unavailable' for r in runs)
    with psycopg.connect(host=s['cluster']['host'], user='m48_owner', dbname='postgres') as db:
        kinds = dict(db.execute("SELECT event_type,count(*) FROM bronze.raw_events WHERE tenant_id=%s GROUP BY 1", (s['tenant'],)).fetchall())
        assert kinds.get('answer_submitted', 0) >= 11 and kinds.get('time_segment', 0) >= 1, kinds
        assert db.execute('SELECT sum(active_ms) FROM gold.daily_activity WHERE tenant_id=%s', (s['tenant'],)).fetchone()[0] > 0
