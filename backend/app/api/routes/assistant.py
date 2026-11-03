"""M4.2B.0 local-only security demonstration; NO external submission is enabled."""
import asyncio
import json
import secrets
import threading
import time
from urllib.parse import urlsplit
from fastapi import APIRouter,Request
from starlette.responses import JSONResponse
from app.governance.assistant_contract import GatewayError,parse_payload,digest,canonical
from app.governance.external_provider import select_provider
from app.governance.external_budget import ExternalPolicy
from app.governance.consent import ConsentStore
from app.governance.assistant_audit import AuditWriter
router=APIRouter(prefix='/assistant')
consents=ConsentStore();audit=AuditWriter();sessions={};session_rates={};session_lock=threading.Lock()
COOKIE='vl_assistant_local_session'
session_csrf={}

def boundary(request):
    try:
        target=urlsplit('http://'+request.headers.get('host',''));host=target.hostname;port=target.port
        if target.username is not None or target.password is not None or target.path or target.query or target.fragment:raise ValueError()
    except ValueError:raise GatewayError('LOCAL_ONLY') from None
    if not request.client or request.client.host not in {'127.0.0.1','::1','localhost'} or host not in {'127.0.0.1','::1','localhost'}:raise GatewayError('LOCAL_ONLY')
    origin=request.headers.get('origin')
    if not origin or origin not in request.app.state.frontend_origins:raise GatewayError('ORIGIN_DENIED')
    # Local demo identity only: never trust X-Forwarded-For / client user ID / browser storage.
    return request.client.host

def identity(request):
    boundary(request);token=request.cookies.get(COOKIE,'')
    with session_lock:
        expires=sessions.get(token,0)
        if expires<=time.monotonic():sessions.pop(token,None);session_csrf.pop(token,None);raise GatewayError('IDENTITY_REQUIRED',401)
    return token

async def body(request):
    chunks=bytearray()
    async for chunk in request.stream():
        chunks.extend(chunk)
        if len(chunks)>12288:raise GatewayError('REQUEST_TOO_LARGE',413)
    try:
        value=json.loads(chunks)
        if not isinstance(value,dict):raise ValueError()
        return value
    except (ValueError,UnicodeError,RecursionError):raise GatewayError('INVALID_REQUEST',422) from None

def response(data,status=200):return JSONResponse(data,status_code=status,headers={'Cache-Control':'no-store'})
def failure(error,verified=False):
    audit.write(error.code,verified)
    return response({'detail':{'code':error.code}},error.status)

@router.get('/capabilities')
async def capabilities():
    return response({'version':1,'provider':'gemini','model':'gemini-2.5-flash-lite','externalEnabled':False,'productionIdentityReady':False,'consentMode':'loopback-demo-only','policy':ExternalPolicy().__dict__})

@router.post('/local-session')
async def local_session(request:Request):
    try:
        peer=boundary(request);now=time.monotonic()
        with session_lock:
            for key in list(sessions):
                if sessions[key]<=now:sessions.pop(key);session_csrf.pop(key,None)
            for key in list(session_csrf):
                if key not in sessions:session_csrf.pop(key,None)
            for key in list(session_rates):
                if session_rates[key][1]<=now:session_rates.pop(key)
            count,expires=session_rates.get(peer,(0,now+60))
            if count>=8 or len(sessions)>=128:raise GatewayError('SESSION_RATE_LIMIT',429)
            session_rates[peer]=(count+1,expires);sid=secrets.token_urlsafe(32);sessions[sid]=now+900;session_csrf[sid]=secrets.token_urlsafe(32)
        result=response({'identity':'local-demo-session','productionIdentityReady':False,'csrfToken':session_csrf[sid]})
        result.set_cookie(COOKIE,sid,httponly=True,samesite='strict',max_age=900,path='/api/assistant')
        return result
    except GatewayError as e:return failure(e)

@router.post('/consent-preview')
async def consent_preview(request:Request):
    try:
        identity(request);data=await body(request)
        if set(data)!={'payload'}:raise GatewayError('INVALID_REQUEST',422)
        p=parse_payload(data['payload']);return response({'digest':digest(p),'payload':p.model_dump(mode='json'),'provider':'Google Gemini','destination':'https://generativelanguage.googleapis.com','externalEnabled':False,'expiresInSeconds':60})
    except GatewayError as e:return failure(e)

@router.post('/consent-grant')
async def consent_grant(request:Request):
    try:
        sid=identity(request);data=await body(request)
        if set(data)!={'payload','digest','decision'} or data['decision']!='approve-local-demo':raise GatewayError('CONSENT_DENIED')
        p=parse_payload(data['payload'])
        if not isinstance(data['digest'],str) or not secrets.compare_digest(digest(p),data['digest']):raise GatewayError('CONSENT_PAYLOAD_MISMATCH')
        grant=consents.issue(sid,p);audit.write('CONSENT_ISSUED')
        return response({'grant':grant,'expiresInSeconds':60,'externalEnabled':False,'purpose':'local-contract-demo-only'})
    except GatewayError as e:return failure(e)

@router.post('/explain')
async def explain(request:Request):
    verified=False
    try:
        sid=identity(request);data=await body(request)
        if set(data)!={'payload','grant','idempotencyKey'} or not isinstance(data['grant'],str) or len(data['grant'])>100 or not isinstance(data['idempotencyKey'],str) or not 1<=len(data['idempotencyKey'])<=80:raise GatewayError('INVALID_REQUEST',422)
        p=parse_payload(data['payload']);consents.consume(data['grant'],sid,p);verified=True
        # Mandatory code-level denial AFTER grant verification; no env or consent can enable transport.
        provider=select_provider(p.provider,p.model)
        await provider.execute(p,asyncio.Event())
        raise GatewayError('PROVIDER_DISABLED',503)
    except GatewayError as e:return failure(e,verified)


# M4.2B.1a reuses this router, server sessions and ConsentStore; no parallel identity/grant store.
from app.governance.mock_gateway import authorize_runtime,execute_mock

def mock_failure(error):
    if not getattr(error,'audited',False):audit.write('MOCK_REJECTED',mock=True)
    return response({'detail':{'code':error.code}},error.status)

def csrf_identity(request,data):
    sid=identity(request)
    supplied=data.get('csrfToken')
    expected=session_csrf.get(sid)
    if not isinstance(supplied,str) or not expected or not secrets.compare_digest(expected,supplied):raise GatewayError('CSRF_DENIED')
    return sid

@router.post('/mock-session')
async def mock_session(request:Request):
    try:
        authorize_runtime(request);boundary(request)
        if request.headers.get('content-type','').split(';')[0]!='application/json':raise GatewayError('INVALID_REQUEST',422)
        data=await body(request)
        if data!={}:raise GatewayError('INVALID_REQUEST',422)
        token=request.cookies.get(COOKIE,'')
        with session_lock:
            if sessions.get(token,0)>time.monotonic() and token in session_csrf:return response({'identity':'local-demo-session','productionIdentityReady':False,'csrfToken':session_csrf[token]})
        return await local_session(request)
    except GatewayError as e:return mock_failure(e)

@router.post('/mock-preview')
async def mock_preview(request:Request):
    try:
        authorize_runtime(request);data=await body(request);csrf_identity(request,data)
        if set(data)!={'payload','csrfToken'}:raise GatewayError('INVALID_REQUEST',422)
        p=parse_payload(data['payload'])
        if p.provider=='gemini':raise GatewayError('PROVIDER_DISABLED',503)
        return response({'digest':digest(p),'payload':p.model_dump(mode='json'),'canonical':canonical(p),'provider':'Local deterministic MOCK','destination':'in-process://mock','mockOnly':True,'externalEnabled':False,'expiresInSeconds':60,'excluded':['editorCode','drafts','rawInputArrays','storage','learningHistory','cookies','credentials','files','judgeData','unrelatedLabs']})
    except GatewayError as e:return mock_failure(e)

@router.post('/mock-grant')
async def mock_grant(request:Request):
    try:
        authorize_runtime(request);data=await body(request);sid=csrf_identity(request,data)
        if set(data)!={'payload','csrfToken','digest','decision'} or data['decision']!='approve-mock-once':raise GatewayError('CONSENT_DENIED')
        p=parse_payload(data['payload'])
        if p.provider=='gemini':raise GatewayError('PROVIDER_DISABLED',503)
        if not isinstance(data['digest'],str) or not secrets.compare_digest(digest(p),data['digest']):raise GatewayError('CONSENT_PAYLOAD_MISMATCH')
        return response({'grant':consents.issue(sid,p),'expiresInSeconds':60,'mockOnly':True,'externalEnabled':False})
    except GatewayError as e:return mock_failure(e)

@router.post('/mock-explain')
async def mock_explain(request:Request):
    try:
        runtime=authorize_runtime(request);data=await body(request);sid=csrf_identity(request,data)
        if set(data)!={'payload','csrfToken','grant','idempotencyKey'} or not isinstance(data['grant'],str) or not 1<=len(data['grant'])<=100 or not isinstance(data['idempotencyKey'],str) or not 1<=len(data['idempotencyKey'])<=80:raise GatewayError('INVALID_REQUEST',422)
        p=parse_payload(data['payload'])
        return response(await execute_mock(runtime,sid,data['idempotencyKey'],data['grant'],p,consents,audit,request.receive))
    except GatewayError as e:return mock_failure(e)
