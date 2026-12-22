"""Start only the fixed-loopback, in-process Mock backend with sanitized process env.
No dotenv, dependencies, public bind, inherited provider/Judge configuration or cloud action.
Run the existing Vite server separately with LOCAL_MVP_BACKEND_URL pointing to this backend.
"""
import argparse,os,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def main():
    p=argparse.ArgumentParser(__doc__);p.add_argument('--port',type=int,default=18044);p.add_argument('--frontend-port',type=int,default=5175);a=p.parse_args()
    if any(not 1024<=v<=65535 for v in (a.port,a.frontend_port)) or a.port==a.frontend_port:p.error('Use distinct unprivileged ports')
    python=ROOT/'backend/.venv/bin/python'
    if not python.is_file():raise SystemExit('Existing backend venv missing; no install attempted')
    env={k:os.environ[k] for k in ['PATH','TMPDIR','LANG','LC_ALL','SYSTEMROOT'] if k in os.environ}
    env.update(PYTHON_DOTENV_DISABLED='1',AI_ENABLED='false',FRONTEND_ORIGINS=f'http://127.0.0.1:{a.frontend_port},http://localhost:{a.frontend_port}')
    raise SystemExit(subprocess.call([str(python),'-B','-m','app.mock_dev','--port',str(a.port)],cwd=ROOT/'backend',env=env))
if __name__=='__main__':main()
