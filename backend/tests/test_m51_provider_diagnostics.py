"""Offline only. Distinguish token-count failures from generation without raw provider data."""
import asyncio,sqlite3
import httpx,pytest
from app.governance.gemini_dev import DevLedger,DevRuntime,ProviderStageError,RESERVATION
from test_m471_gemini_dev import approval,payload

@pytest.mark.parametrize('stage',['countTokens','generateContent'])
@pytest.mark.parametrize('status,code',[(401,'PROVIDER_AUTH'),(403,'PROVIDER_PERMISSION'),(404,'MODEL_UNAVAILABLE'),(429,'PROVIDER_QUOTA'),(500,'PROVIDER_FAILURE')])
def test_stage_diagnostics_no_leak_or_refund(tmp_path,stage,status,code):
    calls=[]
    def serve(request):
        actual=request.url.path.split(':')[-1];calls.append(actual)
        return httpx.Response(status,text='sensitive-provider-body') if actual==stage else httpx.Response(200,json={'totalTokens':100})
    ledger=DevLedger(tmp_path/'ledger',approval())
    with pytest.raises(ProviderStageError) as caught:
        asyncio.run(DevRuntime(ledger,'synthetic',httpx.MockTransport(serve)).execute(payload(),'synthetic-stage-001'))
    error=caught.value
    assert error.code==code and error.status==502
    assert error.provider_stage==stage and error.provider_http_status==status
    assert 'sensitive' not in str(error)
    assert calls==(['countTokens'] if stage=='countTokens' else ['countTokens','generateContent'])
    assert ledger.status()['reservedMicroUsd']==RESERVATION and not ledger.status()['active']
    with sqlite3.connect(tmp_path/'ledger') as db:
        assert db.execute('select status from attempts').fetchone()[0]==f'provider-{stage}-{status}'
