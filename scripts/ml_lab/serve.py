"""Explicit developer-only launch. Does not change normal runtime config or credentials."""
import argparse,os,secrets,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/'backend'))

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--academic-root',type=Path,required=True)
    parser.add_argument('--port',type=int,default=8012)
    parser.add_argument('--frontend-origin',default='http://127.0.0.1:5173')
    parser.add_argument('--token-file',type=Path,required=True)
    args=parser.parse_args()
    if os.getenv('AI_ENV')=='production':raise SystemExit('Production forbidden')
    from urllib.parse import urlsplit
    origin=urlsplit(args.frontend_origin)
    if origin.scheme!='http' or origin.hostname not in ('127.0.0.1','localhost') or origin.path or origin.query or origin.fragment:raise SystemExit('Exact loopback frontend origin required')
    root=args.academic_root.resolve();python=root/'.venv/bin/python'
    if not python.is_file():raise SystemExit('Original academic interpreter required')
    token=secrets.token_urlsafe(32)
    # Refuse overwrite, symlinks and repository-local capability files.
    target=args.token_file.expanduser().absolute()
    if target.is_relative_to(ROOT) or not target.parent.is_dir():raise SystemExit('Existing private directory outside repository required')
    if target.parent.stat().st_mode & 0o077:raise SystemExit('Token directory must have mode 0700')
    fd=os.open(target,os.O_CREAT|os.O_EXCL|os.O_WRONLY,0o600)
    with os.fdopen(fd,'w') as f:f.write(token)
    from fastapi import FastAPI
    app=FastAPI(title="Developer ML Lab",docs_url=None,redoc_url=None,openapi_url=None)
    from app.ml_lab.api import router,Runtime
    app.include_router(router)
    @app.get("/health")
    def health():return {"status":"developer-local-only"}
    app.state.ml_lab_runtime=Runtime(root,python,token,frozenset([args.frontend_origin]))
    print('Developer ML Lab enabled on loopback only. Capability file:',target,flush=True)
    import uvicorn
    try:uvicorn.run(app,host='127.0.0.1',port=args.port,proxy_headers=False,access_log=False)
    finally:
        # Capability invalid on process exit; remove only the file we created.
        if target.is_file() and target.read_text()==token:target.unlink()
if __name__=='__main__':main()
