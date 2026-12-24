"""Web process of the hosted image. nginx runs in the same container and forwards /api/ here."""
import asyncio, os

def public_peer(app):
    """Requests arrive from nginx on 127.0.0.1, but they come from the internet. Several development-only
    features accept loopback callers, so no hosted request may look like one."""
    async def wrapped(scope, receive, send):
        if scope['type'] in ('http', 'websocket'): scope = {**scope, 'client': ('0.0.0.0', 0)}
        await app(scope, receive, send)
    return wrapped

def main():
    from app.learning_sync.hosted import public_origin
    if os.getenv('AI_ENV') != 'production': raise SystemExit('Startup refused: AI_ENV=production is required')
    os.environ['FRONTEND_ORIGINS'] = public_origin(os.environ)
    from app.readiness import checks
    errors = asyncio.run(checks())
    if errors: raise SystemExit('Startup refused: ' + ','.join(errors))
    import uvicorn
    from app.main import app
    uvicorn.run(public_peer(app), host='127.0.0.1', port=8000, workers=1, proxy_headers=False, access_log=False, log_level='warning')

if __name__ == '__main__': main()
