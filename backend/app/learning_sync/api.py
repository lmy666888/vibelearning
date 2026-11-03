"""Fail-closed production API. No test identity switch or credential parser exists here."""
import asyncio
import json
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse
from .contracts import SessionCreate,Batch,Deletion,Preferences,Feedback
from .service import LearningService,Principal,SyncError
router=APIRouter(prefix='/v1/learning',tags=['learning'])

def require_principal()->Principal:
    # Mature verifier/issuer/audience/JWKS/revocation integration requires approval.
    # Headers, cookies and environment flags cannot grant an identity in this build.
    raise HTTPException(401,detail={'code':'authentication_unavailable'},headers={'WWW-Authenticate':'Bearer'})

def require_service()->LearningService:
    raise HTTPException(503,detail={'code':'persistence_unavailable'},headers={'Retry-After':'60'})

def invoke(fn):
    try:return fn()
    except SyncError as exc:
        raise HTTPException(exc.status,detail={'code':exc.code},headers={'Retry-After':'60' if exc.status==429 else '1'} if exc.status in (429,503) else None) from None

@router.get('/readiness')
def readiness():
    return {'version':1,'ready':False,'identityReady':False,'postgresRepositoryReady':False,'distributedAdmissionReady':False,'registrationEnabled':False,'anonymousLearning':'local-only','blockers':['reviewed_identity_provider','approved_postgres_driver_and_repository','distributed_admission']}
@router.post('/sessions')
def create(body:SessionCreate,p:Principal=Depends(require_principal),s:LearningService=Depends(require_service)):
    return invoke(lambda:s.create(p,body))
@router.post('/events')
def ingest(body:Batch,p:Principal=Depends(require_principal),s:LearningService=Depends(require_service)):
    return invoke(lambda:s.ingest(p,body))
@router.get('/sessions/{id}')
def read(id:str,p:Principal=Depends(require_principal),s:LearningService=Depends(require_service)):
    return invoke(lambda:s.read(p,id))
@router.get('/export')
def export(p:Principal=Depends(require_principal),s:LearningService=Depends(require_service)):
    return invoke(lambda:s.export(p))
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
        if scope['type']!='http' or not scope['path'].startswith('/api/v1/learning/') or scope['method']!='POST':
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
