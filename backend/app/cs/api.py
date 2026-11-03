from fastapi import APIRouter,Depends,HTTPException,Request,Path,Response
from app.cs.models import CodeSubmission,RunRequest,SubmissionResult
from app.cs.registry import PROBLEMS,problem
from app.cs.judge import JudgeService,JudgeCapacityError
from app.cs.readiness import RuntimeReadiness,RuntimeNotReady
from app.cs.governance import OWNER
from app.governance.quota import GovernanceError

router=APIRouter(prefix='/v2/cs',tags=['CS Judge']);service=JudgeService()
def get_service():return service

runtime_readiness=RuntimeReadiness(busy=lambda:bool(service.admission.store.leases))
def get_readiness():return runtime_readiness

async def get_adapter(manager=Depends(get_readiness)):
    try:return await manager.acquire()
    except RuntimeNotReady:
        state=manager.snapshot()
        raise HTTPException(503,detail={'code':'judge_not_ready' if state['configured'] else 'judge_disabled','message':'Execution backend is not ready. No student code was executed.'},headers={'Retry-After':str(max(1,state['retryAfterSeconds']))}) from None

def capability(state):
    return {'schemaVersion':1,'executionEnabled':state['ready'],'language':'python3',
            'status':state['status'],'message':'Execution readiness is reported separately from sandbox security verification.',
            'readiness':state}

@router.get('/problems')
async def problems():return {'schemaVersion':1,'problems':[problem(id).model_dump() for id in PROBLEMS]}

@router.get('/capabilities')
async def capabilities(manager=Depends(get_readiness)):
    # Metadata reads never launch execution jobs. Startup and explicit retry do.
    return capability(manager.snapshot())

@router.post('/readiness')
async def recheck_readiness(response:Response,manager=Depends(get_readiness)):
    state=await manager.check(force=True)
    if not state['ready']:response.headers['Retry-After']=str(max(1,state['retryAfterSeconds']))
    return capability(state)

@router.get('/health')
async def runtime_health(response:Response,manager=Depends(get_readiness)):
    state=manager.snapshot()
    if not state['ready']:response.status_code=503
    return capability(state)

async def start(body,request,mode,svc,adapter):
    owner=OWNER.get()
    if not owner:raise HTTPException(401,detail={'code':'judge_session_required','message':'Judge session required.'})
    try:
        problem(body.problemId,body.problemVersion)
        return await svc.start(body,owner,request.client.host,mode,adapter)
    except GovernanceError as e:raise HTTPException(e.status,detail={'code':e.code,'message':'Judge request or concurrency allowance reached.'},headers={'Retry-After':str(e.retry)}) from None
    except JudgeCapacityError:raise HTTPException(503,detail={'code':'judge_capacity','message':'Judge storage capacity is reached. Retry later.'}) from None
    except ValueError:raise HTTPException(422,detail={'code':'invalid_submission','verdict':'INVALID_SUBMISSION','message':'Problem or custom input is invalid.'}) from None

@router.post('/run',response_model=SubmissionResult)
async def run(body:RunRequest,request:Request,svc=Depends(get_service),adapter=Depends(get_adapter)):
    record=await start(body,request,'run',svc,adapter)
    await record.task
    return record.result

@router.post('/submit',response_model=SubmissionResult,status_code=202)
async def submit(body:CodeSubmission,request:Request,svc=Depends(get_service),adapter=Depends(get_adapter)):
    record=await start(body,request,'submit',svc,adapter)
    return record.result

@router.get('/submissions/{ident}',response_model=SubmissionResult)
async def submission(ident:str=Path(pattern=r'^[0-9a-f]{32}$'),svc=Depends(get_service)):
    try:return svc.get(ident,OWNER.get()).result
    except KeyError:raise HTTPException(404,detail={'code':'submission_not_found','message':'Submission not found or expired.'}) from None

@router.post('/submissions/{ident}/cancel',response_model=SubmissionResult)
async def cancel(ident:str=Path(pattern=r'^[0-9a-f]{32}$'),svc=Depends(get_service)):
    try:return await svc.cancel(ident,OWNER.get())
    except KeyError:raise HTTPException(404,detail={'code':'submission_not_found','message':'Submission not found or expired.'}) from None

# Separate public-sample authority; never calls get_adapter/JudgeService or hidden cases.
from app.cs.practice import router as practice_router
router.include_router(practice_router)
