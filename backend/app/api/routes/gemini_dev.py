"""Routes inert unless the dedicated, explicitly approved loopback launcher installs runtime."""
import asyncio,os,secrets
from fastapi import APIRouter,Request
from app.api.routes import assistant as boundary
from app.governance.assistant_contract import GatewayError,digest
from app.governance.gemini_dev import DevRuntime,parse,MODEL,RESERVATION
router=APIRouter(prefix='/assistant/dev-gemini')
def authorize(request):
    runtime=getattr(request.app.state,'gemini_dev_runtime',None)
    if os.getenv('AI_ENV','development')=='production' or not isinstance(runtime,DevRuntime) or runtime.bind_host!='127.0.0.1' or runtime.proxy_headers is not False or request.scope.get('server',())[0:1]!=('127.0.0.1',):raise GatewayError('LIVE_DEV_DISABLED',503)
    boundary.boundary(request)
    if any(h in request.headers for h in ('forwarded','x-forwarded-for','x-forwarded-host','x-forwarded-proto')):raise GatewayError('PROXY_NOT_ALLOWED',403)
    runtime.ledger.approval.check();return runtime
async def checked(request):
    runtime=authorize(request)
    if request.headers.get('content-type','').split(';')[0]!='application/json':raise GatewayError('INVALID_REQUEST',422)
    try:data=await asyncio.wait_for(boundary.body(request),2)
    except TimeoutError:raise GatewayError('REQUEST_TIMEOUT',408) from None
    return runtime,boundary.csrf_identity(request,data),data
@router.post('/session')
async def session(request:Request):
    try:
        runtime=authorize(request)
        if not runtime.api_key:raise GatewayError('CREDENTIAL_MISSING',503)
        return await boundary.local_session(request)
    except GatewayError as e:return boundary.response({'detail':{'code':e.code}},e.status)
@router.post('/preview')
async def preview(request:Request):
    try:
        runtime,_,data=await checked(request)
        if set(data)!={'payload','csrfToken'}:raise GatewayError('INVALID_REQUEST',422)
        p=parse(data['payload']);return boundary.response(dict(payload=p.model_dump(mode='json'),digest=digest(p),model=MODEL,destination='https://generativelanguage.googleapis.com',reservedMicroUsd=RESERVATION,status=runtime.ledger.status(),developmentOnly=True))
    except GatewayError as e:return boundary.response({'detail':{'code':e.code}},e.status)
@router.post('/grant')
async def grant(request:Request):
    try:
        _,identity,data=await checked(request)
        if set(data)!={'payload','csrfToken','digest','decision'} or data['decision']!='approve-dev-gemini-once':raise GatewayError('CONSENT_DENIED',403)
        p=parse(data['payload'])
        if not isinstance(data['digest'],str) or not secrets.compare_digest(digest(p),data['digest']):raise GatewayError('CONSENT_PAYLOAD_MISMATCH',403)
        return boundary.response({'grant':boundary.consents.issue(identity,p)})
    except GatewayError as e:return boundary.response({'detail':{'code':e.code}},e.status)
@router.post('/explain')
async def explain(request:Request):
    task=watch=None
    try:
        runtime,identity,data=await checked(request)
        if set(data)!={'payload','csrfToken','grant','idempotencyKey'} or not isinstance(data['grant'],str):raise GatewayError('INVALID_REQUEST',422)
        p=parse(data['payload']);boundary.consents.consume(data['grant'],identity,p)
        async def disconnected():
            while True:
                if runtime.ledger.status()['killed']:return
                try:
                    message=await asyncio.wait_for(request.receive(),.05)
                    if message['type']=='http.disconnect':return
                except TimeoutError:pass
        task=asyncio.create_task(runtime.execute(p,data['idempotencyKey']));watch=asyncio.create_task(disconnected())
        done,_=await asyncio.wait({task,watch},return_when=asyncio.FIRST_COMPLETED)
        if watch in done:raise GatewayError('LIVE_CANCELLED',409)
        return boundary.response(await task)
    except GatewayError as e:return boundary.response({'detail':{'code':e.code}},e.status)
    finally:
        for t in (task,watch):
            if t and not t.done():t.cancel()
        await asyncio.gather(*(t for t in (task,watch) if t),return_exceptions=True)
@router.post('/kill')
async def kill(request:Request):
    try:
        runtime,_,data=await checked(request)
        if set(data)!={'csrfToken'}:raise GatewayError('INVALID_REQUEST',422)
        runtime.ledger.kill();return boundary.response({'killed':True})
    except GatewayError as e:return boundary.response({'detail':{'code':e.code}},e.status)
