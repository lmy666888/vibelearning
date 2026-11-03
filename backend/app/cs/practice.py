"""Public-sample comparison ONLY. Never executes code or creates official submissions."""
from typing import Literal, Annotated
from fastapi import APIRouter
from pydantic import Field
from app.schemas.ai import StrictModel
from app.cs.models import ProblemId, JudgeVerdict
from app.cs.registry import problem
from app.cs.io_contract import parse_stdout, InvalidProgramOutput
from app.cs.comparator import compare

router=APIRouter()
class PracticeComparison(StrictModel):
    mode: Literal['browser_practice_v1']
    problemId: ProblemId
    sampleIndex: Annotated[int, Field(ge=0, le=1)]
    stdout: Annotated[str, Field(max_length=4096)]

@router.post('/practice/compare')
async def compare_public_sample(body:PracticeComparison):
    samples=problem(body.problemId).examples
    if body.sampleIndex>=len(samples):
        from fastapi import HTTPException
        raise HTTPException(422,detail={'code':'invalid_submission','message':'Public sample does not exist.'})
    sample=samples[body.sampleIndex]
    try:
        actual=parse_stdout(body.stdout.encode('utf-8'))
        matches=compare(body.problemId,list(actual),sample.expected,sample.input)==JudgeVerdict.ACCEPTED
        formatted=True
    except (InvalidProgramOutput,UnicodeError):
        matches=False;formatted=False
    return {'mode':'browser_practice_v1','official':False,'matchesPublicSample':matches,'validOutputFormat':formatted}
