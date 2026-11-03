"""Local-only M2 admission. Fail closed in production until shared job state exists."""
import asyncio,hashlib,hmac,secrets,time,os
from contextvars import ContextVar
from starlette.responses import JSONResponse,Response
from app.governance.quota import MemoryStore,GovernanceError

OWNER=ContextVar('judge_owner',default=None)
SECRET=secrets.token_bytes(32);COOKIE='vl_judge_session'
class JudgeAdmission:
    def __init__(self):self.store=MemoryStore()
    async def reserve(self,owner,peer):
        now=int(time.time());day=now//86400;minute=now//60
        specs=[(f'judge:session:{owner}:{minute}',5,1,120,'judge_rate_limited',60),(f'judge:day:{owner}:{day}',20,1,86400,'judge_daily_limit',86400),(f'judge:network:{peer}:{minute}',10,1,120,'judge_rate_limited',60),(f'judge:global:{day}',100,1,86400,'judge_daily_limit',86400)]
        return await self.store.reserve(specs,secrets.token_hex(16),time.time()+60,2,0,'judge-no-dedup')
    async def release(self,reservation):await self.store.finish(reservation)

class JudgeBoundary:
    def __init__(self,app):self.app=app
    async def __call__(self,scope,receive,send):
        if scope['type']!='http' or not scope['path'].startswith('/api/v2/cs/'):
            return await self.app(scope,receive,send)
        headers={k.lower():v for k,v in scope.get('headers',[])};origin=headers.get(b'origin',b'').decode();peer=scope.get('client',('',0))[0]
        if origin and origin not in scope['app'].state.frontend_origins:return await JSONResponse({'detail':{'code':'judge_origin_denied','message':'Origin is not allowed.'}},403)(scope,receive,send)
        # Metadata is public; execution and private results require a loopback peer in M2.
        if scope['method']=='POST' or '/submissions/' in scope['path']:
            if os.getenv('AI_ENV')=='production' or peer not in {'127.0.0.1','::1','localhost'}:
                return await JSONResponse({'detail':{'code':'judge_local_only','message':'Judge execution is local-only in this milestone.'}},503)(scope,receive,send)
        cookie=headers.get(b'cookie',b'').decode();from http.cookies import SimpleCookie
        try:
            cookies=SimpleCookie();cookies.load(cookie);signed=cookies[COOKIE].value if COOKIE in cookies else None
            if signed:
                sid,stamp,signature=signed.split('.')
                if len(sid)!=32 or not all(c in '0123456789abcdef' for c in sid) or not 0<=time.time()-int(stamp)<=86400:raise ValueError()
                expected=hmac.new(SECRET,f'{sid}.{stamp}'.encode(),hashlib.sha256).hexdigest()
                if not hmac.compare_digest(expected,signature):raise ValueError()
            else:
                sid=secrets.token_hex(16);stamp=str(int(time.time()));signed=f'{sid}.{stamp}.'+hmac.new(SECRET,f'{sid}.{stamp}'.encode(),hashlib.sha256).hexdigest()
        except Exception:return await JSONResponse({'detail':{'code':'judge_session_invalid','message':'Reload after clearing the expired judge session.'}},401)(scope,receive,send)
        data=bytearray()
        if scope['method']=='POST':
            while True:
                part=await receive()
                if part['type']=='http.disconnect':return
                data.extend(part.get('body',b''))
                if len(data)>65536:return await JSONResponse({'detail':{'code':'request_too_large','message':'Judge request exceeds 64 KiB.'}},413)(scope,receive,send)
                if not part.get('more_body'):break
        delivered=False;body_read=asyncio.Event();token=OWNER.set(sid)
        async def replay():
            nonlocal delivered
            if not delivered:delivered=True;body_read.set();return {'type':'http.request','body':bytes(data),'more_body':False}
            return await receive()
        async def guarded_send(message):
            if message['type']=='http.response.start':
                cookie=Response();cookie.set_cookie(COOKIE,signed,max_age=86400,httponly=True,samesite='strict',secure=scope.get('scheme')=='https')
                message={**message,'headers':list(message.get('headers',[]))+[(b'cache-control',b'no-store')]+[h for h in cookie.raw_headers if h[0]==b'set-cookie']}
            await send(message)
        async def disconnect():
            await body_read.wait()
            return (await receive())['type']=='http.disconnect'
        task=asyncio.create_task(self.app(scope,replay,guarded_send));watch=asyncio.create_task(disconnect())
        try:
            done,_=await asyncio.wait({task,watch},return_when=asyncio.FIRST_COMPLETED)
            if task in done:await task
            elif await watch:task.cancel();await asyncio.gather(task,return_exceptions=True)
            else:await task
        finally:
            for pending in (task,watch):
                if not pending.done():pending.cancel()
            await asyncio.gather(task,watch,return_exceptions=True);OWNER.reset(token)
