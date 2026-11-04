import json
import re
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from app.operations import RequestRecordMiddleware

@pytest.mark.parametrize('path',['/api/v1/learning/private-id','/unknown/private-prompt'])
def test_record_is_closed_and_redacted(path):
    app=FastAPI();records=[];app.add_middleware(RequestRecordMiddleware,emit=records.append)
    with TestClient(app) as client:r=client.post(path+'?key=PRIVATE',headers={'Authorization':'Bearer PRIVATE','X-Request-ID':'PRIVATE'},json={'code':'PRIVATE'})
    record=json.loads(records[0]);assert set(record)=={'version','requestId','routeGroup','status','outcome','durationMs'}
    assert 'PRIVATE' not in records[0] and 'private-id' not in records[0]
    assert re.fullmatch('[0-9a-f]{32}',r.headers['x-request-id'])
    assert r.headers['x-request-id']==record['requestId'] and record['status']==404

def test_exception_does_not_serialize_private_diagnostics():
    app=FastAPI();records=[];app.add_middleware(RequestRecordMiddleware,emit=records.append)
    @app.get('/failure')
    def fail():raise ValueError('PRIVATE diagnostic')
    with TestClient(app,raise_server_exceptions=False) as client:assert client.get('/failure').status_code==500
    assert 'PRIVATE' not in records[0] and json.loads(records[0])['outcome']=='failed'
