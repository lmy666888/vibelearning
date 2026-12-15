"""Inert in the regular app. Explicit loopback launcher grants a process-local capability."""
import asyncio, json, os, secrets
from dataclasses import dataclass, field
from pathlib import Path
from urllib.parse import urlsplit
from fastapi import APIRouter, Request, HTTPException
from fastapi.responses import JSONResponse

router=APIRouter(prefix='/api/developer/ml-lab',include_in_schema=False)
@dataclass
class Runtime:
    root: Path
    python: Path
    token: str
    origins: frozenset[str]
    slots: asyncio.Semaphore=field(default_factory=lambda:asyncio.Semaphore(1))

def authorize(request):
    runtime=getattr(request.app.state,'ml_lab_runtime',None)
    if os.getenv('AI_ENV')=='production' or not isinstance(runtime,Runtime):raise HTTPException(404,'ML_LAB_DISABLED')
    if not request.client or request.client.host!='127.0.0.1' or request.scope.get('server',('',))[0]!='127.0.0.1':raise HTTPException(403,'LOCAL_ONLY')
    if any(k in request.headers for k in ('forwarded','x-forwarded-for','x-forwarded-host','x-forwarded-proto')):raise HTTPException(403,'PROXY_DENIED')
    host=urlsplit('//'+request.headers.get('host','')).hostname
    if host not in ('localhost','127.0.0.1'):raise HTTPException(403,'HOST_DENIED')
    if request.headers.get('origin') not in runtime.origins:raise HTTPException(403,'ORIGIN_DENIED')
    token=request.headers.get('authorization','')
    if not secrets.compare_digest(token,'Bearer '+runtime.token):raise HTTPException(401,'DEVELOPER_CAPABILITY_REQUIRED')
    return runtime

async def execute(runtime,data):
    if runtime.slots.locked():raise HTTPException(429,'ML_LAB_BUSY')
    async with runtime.slots:
        process=None
        try:
            process=await asyncio.create_subprocess_exec(str(runtime.python),'-I','-B',str(Path(__file__).with_name('worker.py')),str(runtime.root),stdin=asyncio.subprocess.PIPE,stdout=asyncio.subprocess.PIPE,stderr=asyncio.subprocess.DEVNULL,env={'PATH':'/usr/bin:/bin','OMP_NUM_THREADS':'1','OPENBLAS_NUM_THREADS':'1','MKL_NUM_THREADS':'1'})
            output,_=await asyncio.wait_for(process.communicate(json.dumps(data,allow_nan=False).encode()),30)
            result=json.loads(output)
            if not result.get('ok'):raise HTTPException(503,result.get('error','ML_RUNTIME_UNAVAILABLE'))
            return JSONResponse(result['result'],headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
        except (OSError,ValueError):raise HTTPException(503,'ML_RUNTIME_UNAVAILABLE') from None
        except TimeoutError:raise HTTPException(504,'ML_RUNTIME_TIMEOUT') from None
        finally:
            if process and process.returncode is None:
                process.kill();await process.wait()

@router.get('/inventory')
@router.post('/inventory')
async def inventory(request:Request):return await execute(authorize(request),{'operation':'inventory'})

@router.post('/predict')
async def predict(request:Request):
    runtime=authorize(request)
    if request.headers.get('content-type','').split(';')[0]!='application/json':raise HTTPException(415,'JSON_REQUIRED')
    body=bytearray()
    async for chunk in request.stream():
        body.extend(chunk)
        if len(body)>4096:raise HTTPException(413,'REQUEST_TOO_LARGE')
    try:
        data=json.loads(body)
        if not isinstance(data,dict) or set(data)!={'features','problem_id'}:raise ValueError()
        # Validate before starting an interpreter; worker independently revalidates.
        from .worker import validate
        if not isinstance(data['problem_id'],str) or len(data['problem_id'])>100:raise ValueError()
        validate({'operation':'predict',**data},{data['problem_id']:''})
    except (ValueError,TypeError):raise HTTPException(422,'INVALID_FEATURE_CONTRACT') from None
    return await execute(runtime,{'operation':'predict',**data})
