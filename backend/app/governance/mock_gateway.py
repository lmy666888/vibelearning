"""Local orchestration only, reusing consent, registry, output validation and audit."""
import asyncio
import secrets
import time
import os
from urllib.parse import urlsplit
from dataclasses import dataclass,field
from app.governance.assistant_contract import GatewayError,validate_output
from app.governance.external_provider import provider_registry,normalize_error
from app.governance.external_budget import MockAdmission
@dataclass
class MockRuntime:
    bind_host:str='127.0.0.1'
    proxy_headers:bool=False
    development:bool=True
    provider:object=field(default_factory=lambda:provider_registry(True)['local-development-mock'])
    admission:MockAdmission=field(default_factory=MockAdmission)

def authorize_runtime(request):
    runtime=getattr(request.app.state,'assistant_mock_runtime',None)
    server=request.scope.get('server')
    if os.getenv('AI_ENV','development')=='production' or not isinstance(runtime,MockRuntime) or runtime.development is not True or runtime.bind_host!='127.0.0.1' or runtime.proxy_headers is not False or not server or server[0]!='127.0.0.1':raise GatewayError('MOCK_DEV_DISABLED',503)
    try:
        origin=urlsplit(request.headers.get('origin',''));port=origin.port
        if origin.scheme!='http' or origin.hostname not in {'127.0.0.1','localhost'} or origin.username or origin.password or origin.path or origin.query or origin.fragment:raise ValueError()
    except ValueError:raise GatewayError('ORIGIN_DENIED') from None
    # Reject proxy markers instead of trusting them, even from an approved browser Origin.
    if any(key in request.headers for key in ['forwarded','x-forwarded-for','x-forwarded-host','x-forwarded-proto']):raise GatewayError('PROXY_NOT_ALLOWED')
    return runtime

async def execute_mock(runtime,identity,key,grant,payload,consents,audit,disconnect=None):
    if payload.provider=='gemini':raise GatewayError('PROVIDER_DISABLED',503)
    if payload.provider!='local-development-mock' or payload.model!='synthetic-v1':raise GatewayError('INVALID_PROVIDER',422)
    runtime.admission.reserve(identity,key);verified=False;started=time.monotonic();request_id=secrets.token_hex(16);cancel=asyncio.Event();watch=None;task=None
    try:
        consents.consume(grant,identity,payload);verified=True
        # Provider cannot grant permissions; descriptor is checked against host's hard policy.
        provider=runtime.provider
        if provider.descriptor.id!='local-development-mock' or provider.descriptor.model!='synthetic-v1' or provider.descriptor.tools:raise GatewayError('INVALID_PROVIDER',422)
        async def disconnected():
            while True:
                message=await disconnect()
                if message is True or isinstance(message,dict) and message.get('type')=='http.disconnect':return
        if disconnect:
            watch=asyncio.create_task(disconnected())
            await asyncio.sleep(0)
            if watch.done():raise GatewayError('MOCK_CANCELLED',409)
        task=asyncio.create_task(provider.execute(payload,cancel))
        done,_=await asyncio.wait({task,*([watch] if watch else [])},timeout=1,return_when=asyncio.FIRST_COMPLETED)
        if not done:raise GatewayError('MOCK_TIMEOUT',504)
        if watch in done:raise GatewayError('MOCK_CANCELLED',409)
        raw=await task
        result=validate_output(raw,payload,'local-development-mock')
        audit.write('MOCK_SUCCESS',True,int((time.monotonic()-started)*1000),mock=True,request_id=request_id)
        return {'kind':'mock','requestId':request_id,'syntheticUsage':True,'result':result.model_dump(mode='json')}
    except (Exception,asyncio.CancelledError) as error:
        outcome=error.code if isinstance(error,GatewayError) else 'MOCK_CANCELLED' if isinstance(error,asyncio.CancelledError) else 'PROVIDER_FAILURE'
        audit.write(outcome if outcome in {'MOCK_CANCELLED','MOCK_TIMEOUT'} else 'MOCK_REJECTED',verified,int((time.monotonic()-started)*1000),mock=True,request_id=request_id)
        if isinstance(error,asyncio.CancelledError):raise
        if isinstance(error,GatewayError):
            error.audited=True
            raise
        normalized=GatewayError('PROVIDER_FAILURE',502);normalized.audited=True
        raise normalized from None
    finally:
        cancel.set()
        for pending in (task,watch):
            if pending and not pending.done():pending.cancel()
        await asyncio.gather(*(p for p in (task,watch) if p),return_exceptions=True)
        runtime.admission.release(identity,key)
