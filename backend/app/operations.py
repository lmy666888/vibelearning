"""Bounded structured operational records. Never serialize request or exception objects."""
import asyncio
import json
import logging
import time
from uuid import uuid4
log=logging.getLogger('vibelearning.operations')
# Dedicated JSON-lines logger: no root/uvicorn exception formatter or request interpolation.
if not log.handlers:
    log.addHandler(logging.StreamHandler())
log.setLevel(logging.INFO)
log.propagate=False

def route_group(path):
    for prefix,name in (('/api/v1/learning/','learning'),('/api/assistant/','assistant'),('/api/v2/cs/','cs'),('/api/ai/','legacy_ai')):
        if path.startswith(prefix):return name
    return 'other'

class RequestRecordMiddleware:
    def __init__(self,app,emit=None):self.app,self.emit=app,emit or log.info
    async def __call__(self,scope,receive,send):
        if scope['type']!='http':return await self.app(scope,receive,send)
        identifier=uuid4().hex;start=time.monotonic();status=500;outcome='completed'
        scope.setdefault('state',{})['request_id']=identifier
        async def observed(message):
            nonlocal status
            if message['type']=='http.response.start':
                status=message['status'];message={**message,'headers':[(k,v) for k,v in message.get('headers',[]) if k.lower()!=b'x-request-id']+[(b'x-request-id',identifier.encode())]}
            await send(message)
        try:await self.app(scope,receive,observed)
        except asyncio.CancelledError:outcome='cancelled';raise
        except Exception:outcome='failed';raise
        finally:
            # Client request IDs, IPs, raw paths/queries, headers, bodies and exceptions are omitted.
            record=dict(version=1,requestId=identifier,routeGroup=route_group(scope['path']),status=status,
              outcome=outcome,durationMs=round((time.monotonic()-start)*1000,2))
            try:self.emit(json.dumps(record,separators=(',',':'),allow_nan=False))
            except Exception:pass # logging failure must not mask the original response/exception
