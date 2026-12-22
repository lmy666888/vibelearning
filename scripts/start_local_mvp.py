"""Start trusted development servers only. NEVER executes student Python.

No dotenv files, provider credentials, Judge0 environment, cloud tools or public bind.
Uses existing repo-local dependencies; no installation or paid API request.
"""
import argparse
import json
import os
from pathlib import Path
import shutil
import signal
import socket
import subprocess
import time

ROOT=Path(__file__).resolve().parents[1]

def commands(backend_port,frontend_port):
    return [([str(ROOT/'backend/.venv/bin/python'),'-B','-m','uvicorn','app.main:app','--host','127.0.0.1','--port',str(backend_port)],ROOT/'backend'),
            (['npm','run','dev','--','--port',str(frontend_port)],ROOT/'frontend')]

def environment(backend_port):
    result={key:os.environ[key] for key in ['PATH','TMPDIR','LANG','LC_ALL','SYSTEMROOT'] if key in os.environ}
    result.update(PYTHON_DOTENV_DISABLED='1',LLM_API_KEY='',LLM_MODEL='',VITE_API_BASE_URL='',LOCAL_MVP_BACKEND_URL=f'http://127.0.0.1:{backend_port}')
    return result

def main():
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--backend-port',type=int,default=8000);parser.add_argument('--frontend-port',type=int,default=5173);parser.add_argument('--check',action='store_true');args=parser.parse_args()
    if any(not 1024<=p<=65535 for p in [args.backend_port,args.frontend_port]) or args.backend_port==args.frontend_port:parser.error('Use distinct unprivileged local ports (1024–65535).')
    checks={'backend_python':(ROOT/'backend/.venv/bin/python').is_file(),'local_vite':(ROOT/'frontend/node_modules/.bin/vite').exists(),'pinned_pyodide':False,'npm':shutil.which('npm') is not None}
    try:checks['pinned_pyodide']=json.loads((ROOT/'frontend/node_modules/pyodide/package.json').read_text())['version']=='0.29.3'
    except (OSError,ValueError,KeyError):pass
    if args.check:
        print(json.dumps({'dependencies':checks,'dotenv_loading':False,'live_ai':False,'official_execution':False},indent=2));return 0 if all(checks.values()) else 2
    if not all(checks.values()):raise SystemExit('Existing local dependencies are incomplete; no installation attempted. Run --check.')
    for port in [args.backend_port,args.frontend_port]:
        with socket.socket() as probe:
            if probe.connect_ex(('127.0.0.1',port))==0:raise SystemExit(f'Local port {port} is occupied. Existing processes were not modified; select another port.')
    env=environment(args.backend_port);env['FRONTEND_ORIGINS']=f'http://127.0.0.1:{args.frontend_port},http://localhost:{args.frontend_port}'
    children=[]
    def stop(_signal=None,_frame=None):raise KeyboardInterrupt
    signal.signal(signal.SIGTERM,stop)
    try:
        for argv,cwd in commands(args.backend_port,args.frontend_port):children.append(subprocess.Popen(argv,cwd=cwd,env=env,start_new_session=True))
        print(f'ZERO-COST LOCAL MVP: http://127.0.0.1:{args.frontend_port}/?demo=local',flush=True)
        print('No dotenv loading, no live AI or Judge0. Ctrl+C stops only these development servers.',flush=True)
        while all(child.poll() is None for child in children):time.sleep(.25)
        return next((child.returncode for child in children if child.returncode),0)
    except KeyboardInterrupt:return 0
    finally:
        for child in children:
            if child.poll() is None:os.killpg(child.pid,signal.SIGTERM)
        for child in children:
            try:child.wait(timeout=5)
            except subprocess.TimeoutExpired:os.killpg(child.pid,signal.SIGKILL);child.wait()

if __name__=='__main__':raise SystemExit(main())
