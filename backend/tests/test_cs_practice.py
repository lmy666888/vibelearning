"""Real ASGI public comparison; no Python executor, sandbox, or hidden test runs."""
import asyncio
import json
import httpx
import pytest
from app.main import app
from app.cs.registry import PROBLEMS
from app.cs import api

async def request(body,peer='127.0.0.1'):
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app,client=(peer,1234)),base_url='http://127.0.0.1') as client:
        return await client.post('/api/v2/cs/practice/compare',content=json.dumps(body,ensure_ascii=True),headers={'Content-Type':'application/json'})

def payload(id='reverse-linked-list',**changes):
    return {'mode':'browser_practice_v1','problemId':id,'sampleIndex':0,'stdout':json.dumps(PROBLEMS[id].examples[0].expected),**changes}

@pytest.mark.parametrize('id',list(PROBLEMS))
def test_public_sample_matches_without_executor_or_official_verdict(id,monkeypatch):
    def forbidden(*args,**kwargs):raise AssertionError('Execution admission must not be touched')
    monkeypatch.setattr(api.runtime_readiness,'acquire',forbidden)
    response=asyncio.run(request(payload(id)));assert response.status_code==200
    data=response.json();assert data=={'mode':'browser_practice_v1','official':False,'matchesPublicSample':True,'validOutputFormat':True}
    assert not any(k in data for k in ['verdict','expected','hidden','submissionId','sourceCode'])

@pytest.mark.parametrize('stdout,formatted',[('[]',True),('[true]',False),('[3.0,2,1]',False),('[3,2,1]\n[]',False),('{"verdict":"ACCEPTED"}',False),('x'*4096,False),('\ud800',False),('é'*3000,False)])
def test_wrong_and_malformed_output_never_official(stdout,formatted):
    response=asyncio.run(request(payload(stdout=stdout)))
    if stdout=='\ud800':
        assert response.status_code==422
        return
    assert response.status_code==200
    assert response.json()['validOutputFormat']==formatted and response.json()['matchesPublicSample'] is False
    assert response.json()['official'] is False

@pytest.mark.parametrize('change',[{'sampleIndex':2},{'sampleIndex':-1},{'sampleIndex':True},{'stdout':'x'*4097},{'sourceCode':'print(1)'},{'mode':'trusted_server_judge_v1'},{'problemId':'hidden-case'}])
def test_closed_schema_does_not_accept_source_or_hidden_selector(change):
    assert asyncio.run(request(payload(**change))).status_code==422

@pytest.mark.parametrize('peer,production',[('198.51.100.20',False),('127.0.0.1',True)])
def test_existing_local_and_production_boundary_still_applies(peer,production,monkeypatch):
    if production:monkeypatch.setenv('AI_ENV','production')
    assert asyncio.run(request(payload(),peer)).status_code==503
