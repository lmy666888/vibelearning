"""Fail-closed production API. No test identity switch or credential parser exists here."""
import asyncio
import json
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import JSONResponse
from .contracts import SessionCreate,Batch,Deletion,Preferences,Feedback
from .account_contracts import SessionV2,BatchV2
from fastapi import Query
from .service import LearningService,Principal,SyncError
router=APIRouter(prefix='/v1/learning',tags=['learning'])

def require_identity(request:Request):
    runtime=getattr(request.app.state,'learning_runtime',None)
    if runtime is None:raise HTTPException(401,detail={'code':'authentication_unavailable'},headers={'WWW-Authenticate':'Bearer'})
    return invoke(lambda:runtime.identity.authenticate_request(request) if hasattr(runtime.identity,'authenticate_request') else runtime.identity.authenticate(request.headers.get('authorization','')))

def require_principal(identity=Depends(require_identity))->Principal:
    return identity.principal

def require_service(request:Request)->LearningService:
    runtime=getattr(request.app.state,'learning_runtime',None)
    if runtime is None:raise HTTPException(503,detail={'code':'persistence_unavailable'},headers={'Retry-After':'60'})
    return runtime.learning

def invoke(fn):
    try:return fn()
    except SyncError as exc:
        raise HTTPException(exc.status,detail={'code':exc.code},headers={'Retry-After':'60' if exc.status==429 else '1'} if exc.status in (429,503) else None) from None

@router.get('/readiness')
def readiness(request:Request):
    runtime=getattr(request.app.state,'learning_runtime',None)
    if runtime is None:
        return {'version':1,'ready':False,'identityReady':False,'postgresRepositoryReady':False,'distributedAdmissionReady':False,'registrationEnabled':False,'anonymousLearning':'local-only','blockers':['reviewed_identity_provider','configured_postgres_runtime','distributed_admission']}
    return invoke(runtime.readiness)

@router.get('/profile')
def profile(identity=Depends(require_identity)):
    return {'version':1,'tenantId':identity.principal.tenant_id,'userId':identity.principal.user_id,'generation':identity.generation,'expiresAt':identity.expires,'registrationEnabled':False}

@router.post('/signout')
def signout(request:Request,identity=Depends(require_identity)):
    invoke(lambda:request.app.state.learning_runtime.identity.signout(identity))
    return {'signedOut':True}

@router.post('/account/delete')
def delete_account(request:Request,body:Deletion,identity=Depends(require_identity)):
    runtime=request.app.state.learning_runtime
    return invoke(lambda:runtime.identity.delete_account(identity,body,runtime.learning))
@router.post('/sessions')
def create(body:SessionCreate|SessionV2,p:Principal=Depends(require_principal),s:LearningService=Depends(require_service)):
    return invoke(lambda:s.create(p,body))
@router.post('/events')
def ingest(body:Batch|BatchV2,p:Principal=Depends(require_principal),s:LearningService=Depends(require_service)):
    return invoke(lambda:s.ingest(p,body))
@router.get('/sessions/{id}')
def read(id:str,p:Principal=Depends(require_principal),s:LearningService=Depends(require_service)):
    return invoke(lambda:s.read(p,id))
@router.get('/export')
def export(p:Principal=Depends(require_principal),s:LearningService=Depends(require_service)):
    return invoke(lambda:s.export(p))
@router.delete('/account-data')
@router.post('/delete')
def erase(body:Deletion,p:Principal=Depends(require_principal),s:LearningService=Depends(require_service)):
    return invoke(lambda:s.erase(p,body))
@router.post('/preferences')
def preferences(body:Preferences,p:Principal=Depends(require_principal),s:LearningService=Depends(require_service)):
    return invoke(lambda:s.preferences(p,body))
@router.post('/feedback')
def feedback(body:Feedback,p:Principal=Depends(require_principal),s:LearningService=Depends(require_service)):
    return invoke(lambda:s.feedback(p,body))

class LearningBodyBoundary:
    def __init__(self,app):self.app=app
    async def __call__(self,scope,receive,send):
        if scope['type']=='http' and scope['path'].startswith(('/api/v1/learning/','/api/auth/')):
            original_send=send
            async def no_store(message):
                if message['type']=='http.response.start':
                    message={**message,'headers':[(k,v) for k,v in message.get('headers',[]) if k.lower() not in (b'cache-control',b'pragma')]+[(b'cache-control',b'no-store'),(b'pragma',b'no-cache'),(b'referrer-policy',b'no-referrer')]}
                await original_send(message)
            send=no_store
        if scope['type']!='http' or not scope['path'].startswith('/api/v1/learning/') or scope['method'] not in ('POST','DELETE'):
            return await self.app(scope,receive,send)
        async def error(code,status):return await JSONResponse({'detail':{'code':code}},status)(scope,receive,send)
        headers=dict(scope.get('headers',[]))
        if headers.get(b'content-type',b'').split(b';')[0].strip()!=b'application/json':return await error('json_required',415)
        data=bytearray()
        try:
            async with asyncio.timeout(2):
                while True:
                    message=await receive()
                    if message['type']=='http.disconnect':return
                    data.extend(message.get('body',b''))
                    if len(data)>16384:return await error('request_too_large',413)
                    if not message.get('more_body',False):break
        except TimeoutError:return await error('body_timeout',408)
        def unique(pairs):
            result={}
            for key,value in pairs:
                if key in result:raise ValueError('duplicate_key')
                result[key]=value
            return result
        try:json.loads(data,object_pairs_hook=unique,parse_constant=lambda _:(_ for _ in ()).throw(ValueError()))
        except (ValueError,UnicodeError,RecursionError):return await error('invalid_json',422)
        delivered=False
        async def replay():
            nonlocal delivered
            if not delivered:
                delivered=True;return {'type':'http.request','body':bytes(data),'more_body':False}
            return await receive()
        await self.app(scope,replay,send)

@router.get('/progress')
@router.get('/history')
@router.get('/dashboard')
def dashboard(offset:int=Query(0,ge=0,le=2000),p:Principal=Depends(require_principal),s=Depends(require_service)):
    if not hasattr(s,'dashboard'):raise HTTPException(503,detail={'code':'account_learning_unavailable'})
    return invoke(lambda:s.dashboard(p,offset))
@router.get('/progress/{activity_id}')
def progress(activity_id:str,p:Principal=Depends(require_principal),s=Depends(require_service)):
    if not hasattr(s,'dashboard'):raise HTTPException(503,detail={'code':'account_learning_unavailable'})
    return invoke(lambda:s.dashboard(p,activity=activity_id))
