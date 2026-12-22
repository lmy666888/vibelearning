"""Local-only context Mock, reusing the existing session/CSRF/consent/admission authority."""
import asyncio,secrets
from fastapi import APIRouter,Request
from app.api.routes import assistant as boundary
from app.governance.assistant_contract import GatewayError,digest
from app.governance.learning_context import parse_context,explain
from app.governance.mock_gateway import authorize_runtime
router=APIRouter(prefix='/assistant')
async def checked(request):
    runtime=authorize_runtime(request)
    if request.headers.get('content-type','').split(';')[0]!='application/json':raise GatewayError('INVALID_REQUEST',422)
    try:data=await asyncio.wait_for(boundary.body(request),2)
    except asyncio.TimeoutError:raise GatewayError('MOCK_TIMEOUT',408) from None
    identity=boundary.csrf_identity(request,data)
    return runtime,identity,data
@router.post('/context-preview')
async def preview(request:Request):
    try:
        _,_,data=await checked(request)
        if set(data)!={'payload','csrfToken'}:raise GatewayError('INVALID_REQUEST',422)
        payload=parse_context(data['payload'])
        return boundary.response(dict(payload=payload.model_dump(mode='json'),digest=digest(payload),mockOnly=True,externalEnabled=False))
    except GatewayError as error:return boundary.mock_failure(error)
@router.post('/context-grant')
async def grant(request:Request):
    try:
        _,identity,data=await checked(request)
        if set(data)!={'payload','csrfToken','digest','decision'} or data['decision']!='approve-mock-once':raise GatewayError('CONSENT_DENIED')
        payload=parse_context(data['payload'])
        if not isinstance(data['digest'],str) or not secrets.compare_digest(data['digest'],digest(payload)):raise GatewayError('CONSENT_PAYLOAD_MISMATCH')
        return boundary.response({'grant':boundary.consents.issue(identity,payload),'mockOnly':True})
    except GatewayError as error:return boundary.mock_failure(error)
@router.post('/context-explain')
async def execute(request:Request):
    reserved=False;runtime=None;identity=key=None
    try:
        runtime,identity,data=await checked(request)
        if set(data)!={'payload','csrfToken','grant','idempotencyKey'} or not isinstance(data['grant'],str) or not 1<=len(data['grant'])<=100 or not isinstance(data['idempotencyKey'],str) or not 1<=len(data['idempotencyKey'])<=80:raise GatewayError('INVALID_REQUEST',422)
        payload=parse_context(data['payload']);key=data['idempotencyKey'];runtime.admission.reserve(identity,key);reserved=True
        boundary.consents.consume(data['grant'],identity,payload)
        # No external transport, code evaluation, navigation or grading action exists here.
        result=explain(payload);boundary.audit.write('MOCK_SUCCESS',True,mock=True)
        return boundary.response(result)
    except GatewayError as error:return boundary.mock_failure(error)
    finally:
        if reserved:runtime.admission.release(identity,key)
