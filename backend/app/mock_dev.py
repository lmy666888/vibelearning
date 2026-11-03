"""Explicit in-process Mock capability. Fixed loopback, single worker, no proxy trust.
Run only with existing venv: python -B -m app.mock_dev --port 18044.
"""
def main():
    import argparse,os
    parser=argparse.ArgumentParser(__doc__);parser.add_argument('--port',type=int,default=18044);args=parser.parse_args()
    if not 1024<=args.port<=65535:parser.error('Use an unprivileged port')
    if os.getenv('AI_ENV','development')=='production':raise SystemExit('Mock gateway is development-only')
    # Remove inherited runtime/provider configuration by NAME, without reading secret values.
    for name in list(os.environ):
        if name.startswith(('AI_','LLM_','GEMINI_','JUDGE_')):os.environ.pop(name,None)
    os.environ['PYTHON_DOTENV_DISABLED']='1'
    os.environ['AI_ENABLED']='false'
    from app.main import app
    from app.governance.mock_gateway import MockRuntime
    import uvicorn
    # Code-only activation; no environment flag/key can enable Gemini or this capability.
    if os.getenv('AI_ENV','development')=='production':raise SystemExit('Mock gateway is development-only')
    app.state.assistant_mock_runtime=MockRuntime()
    uvicorn.run(app,host='127.0.0.1',port=args.port,proxy_headers=False,workers=1,access_log=False)
if __name__=='__main__':main()
