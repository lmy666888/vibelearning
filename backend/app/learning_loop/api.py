"""/api/v1/learning/v3/events and /api/v1/learning/review. Same identity, CSRF, body limits and RLS as M5.2."""
import time
from fastapi import APIRouter, Depends, Query
from app.learning_sync.api import require_principal, require_service, invoke
from app.learning_sync.service import Principal
from .contracts import BatchV3
from . import service as loop
from .model import DAY

router = APIRouter(prefix='/v1/learning', tags=['learning-loop'])

@router.post('/v3/events')
def ingest(body: BatchV3, p: Principal = Depends(require_principal), s=Depends(require_service)):
    return invoke(lambda: loop.ingest(s, p, body))

@router.get('/review')
def review(examAt: int | None = Query(None, ge=0), p: Principal = Depends(require_principal), s=Depends(require_service)):
    now = int(time.time() * 1000)
    exam = examAt if examAt is not None and now < examAt <= now + 400 * DAY else None
    return invoke(lambda: loop.review(s, p, exam, now))
