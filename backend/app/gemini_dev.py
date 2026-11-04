"""Dedicated explicit launcher; never imported or activated by the production application.
An approved private manifest and a persistent ledger outside the project are mandatory.
"""
def main():
    import argparse,os
    from pathlib import Path
    from app.governance.gemini_dev import read_approval,DevLedger,DevRuntime
    parser=argparse.ArgumentParser(__doc__)
    parser.add_argument('--approval',required=True);parser.add_argument('--ledger',required=True)
    parser.add_argument('--opt-in',choices=['m471-live'],required=True);parser.add_argument('--port',type=int,default=18086)
    args=parser.parse_args()
    if os.getenv('AI_ENV','development')=='production' or not 1024<=args.port<=65535:raise SystemExit('Development loopback only')
    root=Path(__file__).resolve().parents[2]
    for path in (args.approval,args.ledger):
        if Path(path).resolve().is_relative_to(root):raise SystemExit('Private approval and ledger must be outside project')
    approval=read_approval(args.approval);ledger=DevLedger(args.ledger,approval)
    # Real credentials are loaded privately by the existing environment owner, only after approval.
    from app.environment import load_backend_environment
    load_backend_environment()
    if os.getenv('AI_ENV','development')=='production':raise SystemExit('Production configuration cannot activate local live mode')
    os.environ['JUDGE_ENABLED']='false'
    os.environ['JUDGE_SANDBOX_VERIFIED']='false'
    key=os.getenv('LLM_API_KEY','').strip()
    if not key:raise SystemExit('CREDENTIAL_MISSING (LLM_API_KEY)')
    os.environ['AI_ENABLED']='false' # legacy provider and all production authority remain disabled
    from app.main import app
    import uvicorn
    app.state.gemini_dev_runtime=DevRuntime(ledger,key)
    uvicorn.run(app,host='127.0.0.1',port=args.port,workers=1,proxy_headers=False,access_log=False)
if __name__=='__main__':main()
