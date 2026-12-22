"""A pretend identity provider for the local demo. It never contacts Google and knows one synthetic learner.
The real sign-in code (state, nonce, PKCE, signature and invitation checks) runs unchanged against it."""
import json, secrets, time
from urllib.parse import parse_qs, urlencode
import httpx, jwt
from cryptography.hazmat.primitives.asymmetric import rsa
from fastapi import APIRouter, HTTPException
from fastapi.responses import HTMLResponse, RedirectResponse
from app.learning_sync.bff import BFFIdentity
from app.learning_sync.oidc import AUTHORIZATION, DISCOVERY, ISSUER, JWKS, TOKEN, GoogleOIDC, challenge

TENANT = '6f0c1d52-0000-4000-8000-000000000001'
DEMO_EMAIL = 'demo-learner@example.invalid'
CLIENT = 'vibelearning-local-demo'
PAGE = '/api/local-sign-in'

class LocalIdentity(BFFIdentity):
    """Same flow, but the browser is sent to the local page instead of Google."""
    def start(self, return_path):
        response = super().start(return_path)
        response.headers['location'] = response.headers['location'].replace(AUTHORIZATION, PAGE, 1)
        return response

class LocalProvider:
    def __init__(self, origin):
        self.callback = origin + '/api/auth/google/callback'
        self.key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
        self.jwk = {**json.loads(jwt.algorithms.RSAAlgorithm.to_jwk(self.key.public_key())), 'kid': 'local', 'alg': 'RS256', 'use': 'sig'}
        self.codes = {}
        self.oidc = GoogleOIDC(CLIENT, 'not-a-secret', self.callback, httpx.MockTransport(self.answer))
        self.router = APIRouter(); self.router.get(PAGE)(self.page); self.router.get(PAGE + '/continue')(self.approve)

    def answer(self, request):
        url = str(request.url)
        if url == DISCOVERY: return httpx.Response(200, json=dict(issuer=ISSUER, authorization_endpoint=AUTHORIZATION, token_endpoint=TOKEN, jwks_uri=JWKS))
        if url == JWKS: return httpx.Response(200, json={'keys': [self.jwk]})
        if url == TOKEN:
            form = parse_qs(request.content.decode()); entry = self.codes.pop(form.get('code', [''])[0], None)
            if not entry or entry['expires'] < time.time() or challenge(form['code_verifier'][0]) != entry['challenge']: return httpx.Response(400, json={'error': 'invalid_grant'})
            now = int(time.time())
            claims = dict(iss=ISSUER, aud=CLIENT, sub='local-demo-learner', iat=now, exp=now + 3600, nonce=entry['nonce'], email=DEMO_EMAIL, email_verified=True)
            return httpx.Response(200, json={'id_token': jwt.encode(claims, self.key, algorithm='RS256', headers={'kid': 'local'})})
        raise RuntimeError('the local demo makes no outside requests')

    def page(self, state: str = '', nonce: str = '', code_challenge: str = ''):
        go = PAGE + '/continue?' + urlencode(dict(state=state, nonce=nonce, code_challenge=code_challenge))
        return HTMLResponse(f'''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Local demo sign-in</title>
<body style="font:16px/1.6 system-ui;background:#0b101a;color:#e7edf8;max-width:34rem;margin:12vh auto;padding:0 1.5rem">
<h1>Local demo sign-in</h1><p>This is a stand-in that runs only on your computer. It is not Google and asks for no password.</p><p lang="zh-CN">这是只在你电脑上运行的模拟登录，不是 Google，也不需要密码。</p>
<p><a href="{go.replace('&', '&amp;')}" style="display:inline-block;padding:.7rem 1.1rem;border-radius:8px;background:#6d57e0;color:#fff;text-decoration:none">Continue as the demo learner · 以演示学习者继续</a></p></body></html>''', headers={'Cache-Control': 'no-store'})

    def approve(self, state: str = '', nonce: str = '', code_challenge: str = ''):
        if not all(0 < len(v) <= 200 for v in (state, nonce, code_challenge)): raise HTTPException(400)
        self.codes = {k: v for k, v in self.codes.items() if v['expires'] > time.time()}
        if len(self.codes) >= 1000: raise HTTPException(429)
        code = secrets.token_urlsafe(24); self.codes[code] = dict(nonce=nonce, challenge=code_challenge, expires=time.time() + 60)
        return RedirectResponse(self.callback + '?' + urlencode(dict(state=state, code=code)), 302)
