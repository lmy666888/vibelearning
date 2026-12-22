import asyncio
import os
from contextlib import asynccontextmanager
from app.environment import load_backend_environment

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.api.routes.assistant import router as assistant_router
from app.api.routes.learning_context import router as learning_context_router
from app.api.routes.gemini_dev import router as gemini_dev_router
from app.api.routes.exercises import router as exercise_router
from app.api.routes.health import router as health_router
from app.api.routes.ai import router as ai_router
from app.experiments.ai import router as experiment_ai_router
from app.request_limits import TutorBodyLimit
from app.cs.api import router as cs_router, service as judge_service, runtime_readiness as judge_readiness
from app.cs.governance import JudgeBoundary
from app.observability import TelemetryMiddleware,router as telemetry_router
from app.operations import RequestRecordMiddleware,runtime_event
from app.learning_sync.api import router as learning_router, LearningBodyBoundary
from app.readiness import router as readiness_router
from app.learning_sync.bff import router as auth_router
from app.learning_loop.api import router as learning_loop_router
from app.learning_sync.account_config import configured_runtime
from app.governance.middleware import AIGovernanceMiddleware

load_backend_environment()

RETRY_SECONDS=30
async def retry_runtime(app):
    """Hosted only: a database that is briefly away at start-up must not disable accounts until the next restart."""
    while True:
        await asyncio.sleep(RETRY_SECONDS)
        try:app.state.learning_runtime=await asyncio.to_thread(configured_runtime)
        except Exception as error:runtime_event('not_ready',error);continue
        app.state.learning_blocker=None;runtime_event('ready');return

@asynccontextmanager
async def lifespan(app):
    retry=None
    try:
        if getattr(app.state,'learning_runtime',None) is None:app.state.learning_runtime=configured_runtime()
    except Exception as error:
        # Never log exceptions/DSNs/secrets. Landing and anonymous learning remain available.
        app.state.learning_runtime=None
        app.state.learning_blocker='account_runtime_not_ready'
        if os.getenv('M52_PROFILE')=='hosted':runtime_event('not_ready',error);retry=asyncio.create_task(retry_runtime(app))
    await judge_readiness.start()
    try:yield
    finally:
        if retry is not None:retry.cancel()
        runtime=getattr(app.state,'learning_runtime',None)
        if runtime is not None:runtime.close()
        await judge_service.close()
        await judge_readiness.close()

app = FastAPI(title="VibeLearning API", version="0.3.0", lifespan=lifespan)
origins = [value.strip() for value in os.getenv("FRONTEND_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",") if value.strip()]
if "*" in origins:
    raise RuntimeError("Configure explicit frontend origins; wildcard CORS is not permitted")
app.state.frontend_origins = origins
app.add_middleware(TutorBodyLimit)
app.add_middleware(LearningBodyBoundary)
app.add_middleware(AIGovernanceMiddleware)
app.add_middleware(JudgeBoundary)
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True, expose_headers=["Retry-After","X-AI-Remaining-Daily","X-AI-Remaining-Minute","X-Request-ID"], allow_methods=["GET", "POST", "DELETE"], allow_headers=["Content-Type","Authorization","X-CSRF-Token"])
app.add_middleware(TelemetryMiddleware)
app.add_middleware(RequestRecordMiddleware)
app.include_router(learning_router,prefix="/api")
app.include_router(learning_loop_router,prefix="/api")
app.include_router(auth_router,prefix="/api")
app.include_router(cs_router,prefix="/api")
app.include_router(assistant_router, prefix="/api")
app.include_router(learning_context_router, prefix="/api")
app.include_router(gemini_dev_router, prefix="/api")
app.include_router(exercise_router, prefix="/api")
app.include_router(health_router, prefix="/api")
app.include_router(telemetry_router,prefix="/api")
app.include_router(readiness_router,prefix="/api")
app.include_router(ai_router, prefix="/api")
app.include_router(experiment_ai_router,prefix="/api")

@app.exception_handler(RequestValidationError)
async def validation_error(request: Request, exc: RequestValidationError):
    # Do not echo request bodies or Pydantic input/context objects.
    errors = [
        {"loc": list(error["loc"]), "msg": error["msg"], "type": error["type"]}
        for error in exc.errors()
    ]
    if request.url.path.startswith("/api/v1/learning/"):
        return JSONResponse(status_code=422, content={"detail":{"code":"invalid_learning_request"}})
    if request.url.path.startswith("/api/v2/cs/"):
        return JSONResponse(status_code=422, content={"detail": {"code": "invalid_submission", "verdict": "INVALID_SUBMISSION", "message": "Judge request validation failed.", "errors": errors}})
    return JSONResponse(status_code=422, content={"detail": errors})
