"""Rehearses the whole hosted life cycle on this computer: setup, invitation, sign-in, learning, scheduled job,
backup, restore drill, revocation and recovery after a database restart. Google is mocked; nothing leaves the machine.

  cd backend && uv run python ../deploy/render/rehearsal/rehearse.py

Needs Docker, the PostgreSQL 17 command-line tools and an installed frontend with Chromium for Playwright.
Every value is random and deleted at the end. Containers and volumes of this project are removed; others are not touched.
"""
import base64, json, os, pty, secrets, select, socket, subprocess, sys, tempfile, threading, time
from pathlib import Path
HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[2]
sys.path[:0] = [str(ROOT / 'backend'), str(ROOT / 'backend/tests'), str(ROOT / 'deploy/local')]
from hosted_cluster import self_signed
from identity import DEMO_EMAIL, TENANT
from app import hosted_backup
from app.hosted_admin import owner_kwargs
IMAGE = 'vibelearning-hosted-rehearsal'

def port():
    with socket.socket() as s: s.bind(('127.0.0.1', 0)); return s.getsockname()[1]

def step(text): print(f'== {text}', flush=True)

def main():
    with tempfile.TemporaryDirectory(prefix='vlr-') as d:
        d = Path(d); d.chmod(0o755); web, db = port(), port(); origin = f'https://localhost:{web}'
        owner, app, job = secrets.token_urlsafe(24), base64.b64encode(secrets.token_bytes(32)).decode(), base64.b64encode(secrets.token_bytes(32)).decode()
        self_signed(d); (d / 'server.key').chmod(0o644)  # throwaway key; readable by the containers' own users
        (d / 'platform-password').write_text(secrets.token_urlsafe(24)); (d / 'owner-password').write_text(owner)
        address = dict(M52_DB_HOST='db', M52_DB_PORT='5432', M52_DB_NAME='vibelearning')
        write = lambda name, values: (d / name).write_text(''.join(f'{k}={v}\n' for k, v in values.items()))
        write('web.env', dict(address, PORT='8080', AI_ENV='production', AI_ENABLED='false', M52_ENABLED='true', M52_PROFILE='hosted', M52_BETA_TENANT_ID=TENANT, VL_APP_PASSWORD=app, RENDER_GIT_COMMIT='rehearsal',
              M52_SESSION_ENCRYPTION_KEY=base64.b64encode(secrets.token_bytes(32)).decode(), OPS_METRICS_TOKEN=secrets.token_urlsafe(32), M52_GOOGLE_CLIENT_ID='synthetic', M52_GOOGLE_CLIENT_SECRET='synthetic', RENDER_EXTERNAL_URL=origin))
        write('job.env', dict(address, VL_ETL_PASSWORD=job, WEB_HOSTPORT='web:8080'))
        env = {**os.environ, 'REHEARSAL_DIR': str(d), 'REHEARSAL_PORT': str(web), 'REHEARSAL_DB_PORT': str(db),
               'REHEARSAL_PG': hosted_backup.client_version(hosted_backup.tool('pg_dump'))}  # pg_dump may not be older than the server
        compose = lambda *a, check=True, **k: subprocess.run(['docker', 'compose', '-f', str(HERE / 'compose.yaml'), *a], env=env, check=check, text=True, **k)
        inside = f'postgresql://vl_owner:{owner}@db:5432/vibelearning'

        def admin(action, answers):
            """Types into the real command through a terminal, as the owner does in Render's shell."""
            pid, fd = pty.fork()
            if pid == 0: os.execvpe('docker', ['docker', 'compose', '-f', str(HERE / 'compose.yaml'), 'exec', 'web', 'python', '-m', 'app.hosted_admin', action], env)
            seen, end = '', time.time() + 90
            for prompt, answer in answers:
                while prompt not in seen:
                    if time.time() > end or not select.select([fd], [], [], 90)[0]: raise SystemExit(f'{action}: no prompt "{prompt}"')
                    try: seen += os.read(fd, 4096).decode(errors='replace')
                    except OSError: raise SystemExit(f'{action} ended early: {seen[-400:]}') from None
                seen = seen.split(prompt, 1)[1]; time.sleep(.3); os.write(fd, answer.encode() + b'\n')
            tail = ''
            while True:
                try: chunk = os.read(fd, 4096)
                except OSError: break
                if not chunk: break
                tail += chunk.decode(errors='replace')
            code = os.waitstatus_to_exitcode(os.waitpid(pid, 0)[1]); os.close(fd)
            if code or any(s in seen + tail for s in (owner, app, job)): raise SystemExit(f'{action} failed ({code}): ' + tail.replace(owner, '***')[-400:])
            print('   ' + tail.strip().splitlines()[-1], flush=True)

        def ready(expected, seconds=60):
            code = "import urllib.request,json;print(json.load(urllib.request.urlopen('http://127.0.0.1:8080/api/v1/learning/readiness',timeout=3)).get('ready'))"
            for _ in range(seconds):
                r = compose('exec', '-T', 'web', 'python', '-c', code, check=False, capture_output=True)
                if ('True' in r.stdout) == expected: return
                time.sleep(1)
            raise SystemExit('accounts did not become ' + ('ready' if expected else 'unavailable'))

        def browser(tag):
            subprocess.run(['npx', 'playwright', 'test', '-c', 'playwright.hosted.config.ts', '--grep', tag], cwd=ROOT / 'frontend', env={**os.environ, 'HOSTED_URL': origin}, check=True)
        run_job = lambda **k: compose('run', '--rm', '-T', 'job', capture_output=True, **k)
        try:
            step('build and start; the site must open before the database is prepared')
            subprocess.run(['docker', 'build', '-q', '-f', str(ROOT / 'deploy/render/Dockerfile'), '-t', IMAGE, str(ROOT)], check=True)
            compose('up', '-d', '--wait', '--quiet-pull', 'db'); compose('up', '-d', 'web', 'edge')
            for _ in range(60):
                if compose('exec', '-T', 'web', 'python', '-c', "import urllib.request;urllib.request.urlopen('http://127.0.0.1:8080/api/live',timeout=2)", check=False, capture_output=True).returncode == 0: break
                time.sleep(1)
            else: raise SystemExit('the site did not start')
            if run_job(check=False).returncode == 0: raise SystemExit('the job must fail while accounts are not ready')
            step('database setup, typed at the prompts; accounts start without a redeploy')
            admin('setup', [('(hidden): ', inside), ('to continue: ', 'vibelearning'), ('(hidden): ', job)]); ready(True)
            step('an uninvited account is refused'); browser('@denied')
            step('invitation, then lesson, experiment, second device, export, sign-out, deletion')
            admin('invite', [('(hidden): ', inside), ('(hidden): ', DEMO_EMAIL)])
            stop = threading.Event()
            def every_few_seconds():
                while not stop.wait(3): run_job(check=False)
            worker = threading.Thread(target=every_few_seconds); worker.start()
            try: browser('@learner')
            finally: stop.set(); worker.join()
            print('   ' + run_job().stdout.strip(), flush=True)
            step('backup through the external address, then a restore drill')
            dump = hosted_backup.backup(owner_kwargs(f'postgresql://vl_owner:{owner}@127.0.0.1:{db}/vibelearning'), d / 'backups'); print('   %d tables, %d rows restored and identical' % hosted_backup.drill(dump), flush=True)
            step('revoked account is refused'); admin('revoke', [('(hidden): ', inside), ('(hidden): ', DEMO_EMAIL)]); browser('@denied')
            step('database and site restart; accounts come back on their own')
            compose('stop', 'db'); compose('restart', 'web'); ready(False); compose('up', '-d', '--wait', 'db'); ready(True, 90)
            step('logs hold no secrets, addresses or learner data')
            logs = compose('logs', '--no-color', 'web', capture_output=True).stdout
            if any(s in logs for s in (owner, app, job, DEMO_EMAIL, 'cookie', 'Traceback', 'pl-stack-heap')): raise SystemExit('private data found in the logs')
            rows = [json.loads(l.split('|', 1)[1]) for l in logs.splitlines() if '{' in l]; print(f'   {len(rows)} structured log lines', flush=True)
            print(subprocess.run(['docker', 'stats', '--no-stream', '--format', '   {{.Name}} {{.MemUsage}}', 'vibelearning-rehearsal-web-1', 'vibelearning-rehearsal-db-1'], capture_output=True, text=True).stdout.rstrip())
            print('Rehearsal passed.')
        except BaseException:
            print(compose('logs', '--no-color', '--tail', '40', check=False, capture_output=True).stdout.replace(owner, '***')); raise
        finally: compose('--profile', 'manual', 'down', '-v', '--remove-orphans', '--timeout', '5', check=False, capture_output=True)

if __name__ == '__main__': main()
