from fastapi import APIRouter,Request
from app.api.routes.assistant import body,response
from app.governance.assistant_contract import GatewayError
from app.governance.learning_context import LearningContext
from app.governance.exercises import discover,check
router=APIRouter(prefix='/learning/exercises')
@router.post('/discover')
async def discovery(request:Request):
    try:
        data=await body(request)
        if set(data)!={'context','level','recentIds','crossLanguage'}:raise GatewayError('INVALID_EXERCISE_QUERY',422)
        try:context=LearningContext.model_validate_json(__import__('json').dumps(data['context'],allow_nan=False))
        except (ValueError,TypeError):raise GatewayError('INVALID_CONTEXT',422) from None
        return response(discover(context,data['level'],data['recentIds'],data['crossLanguage']))
    except GatewayError as e:return response({'detail':{'code':e.code}},e.status)
@router.post('/check')
async def grade(request:Request):
    try:
        data=await body(request)
        if set(data)!={'exerciseId','answer'}:raise GatewayError('INVALID_EXERCISE_ANSWER',422)
        return response(check(data['exerciseId'],data['answer']))
    except GatewayError as e:return response({'detail':{'code':e.code}},e.status)
