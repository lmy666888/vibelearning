"""Local demo API: the real application with the pretend identity provider from identity.py.
Not part of the production image; refuses production settings and any origin other than this computer."""
import os, sys
from pathlib import Path
from urllib.parse import urlparse
sys.path[:0] = [os.getenv('VIBELEARNING_BACKEND', '/app/backend'), str(Path(__file__).parent)]

COMPARE = '/api/v2/cs/practice/compare'

def local_compare(app):
    """The shared guard accepts judge-area requests only from this machine; here they arrive through the nginx container.
    The published port is bound to 127.0.0.1, so the caller is this machine. Only the text comparison is let through:
    it never runs code. Code submission stays refused."""
    async def wrapped(scope, receive, send):
        if scope['type'] == 'http' and scope['path'] == COMPARE: scope = {**scope, 'client': ('127.0.0.1', 0)}
        await app(scope, receive, send)
    return wrapped

def main():
    origin = os.getenv('LOCAL_ORIGIN', 'http://localhost:8080')
    if os.getenv('AI_ENV') == 'production' or urlparse(origin).hostname not in ('localhost', '127.0.0.1'):
        raise SystemExit('The local demo server is for this computer only.')
    # No provider, account or judge settings are inherited; live AI and code judging stay off.
    for name in list(os.environ):
        if name.startswith(('AI_', 'LLM_', 'GEMINI_', 'JUDGE_', 'M52_')): del os.environ[name]
    os.environ.update(PYTHON_DOTENV_DISABLED='1', AI_ENABLED='false', FRONTEND_ORIGINS=origin)
    import uvicorn
    from cryptography.fernet import Fernet
    from app.learning_sync.account_repository import AccountLearningService
    from app.learning_sync.postgres import PostgresDatabase
    from app.learning_sync.runtime import LearningRuntime
    from app.main import app
    from identity import TENANT, LocalIdentity, LocalProvider
    provider = LocalProvider(origin); provider.oidc.refresh()
    db = PostgresDatabase(os.environ['LOCAL_APP_DSN'])
    identity = LocalIdentity(db, provider.oidc, tenant=TENANT, frontend_origin=origin, backend_origin=origin, encryption_key=Fernet.generate_key())
    runtime = LearningRuntime(identity, AccountLearningService(db)); runtime.readiness()
    app.state.learning_runtime = runtime; app.include_router(provider.router)
    # Pretend sign-in codes live in memory, so exactly one worker.
    uvicorn.run(local_compare(app), host=os.getenv('LOCAL_BIND', '127.0.0.1'), port=int(os.getenv('LOCAL_PORT', '8000')), workers=1, proxy_headers=False, access_log=False)

if __name__ == '__main__': main()
