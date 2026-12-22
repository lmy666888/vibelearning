"""Prepared real operations tests, never mocks or automatic infrastructure changes."""
import asyncio,os,time
import httpx,pytest
from test_cs_judge_live import LIVE,base,ready,request,scenario,LIST

pytestmark=pytest.mark.skipif(not LIVE,reason='NOT EXECUTED: no real isolated runtime plus explicit disposable-worker authorization')

async def start(c,source):
    return await c.post('/api/v2/cs/submit',json={'problemId':'reverse-linked-list','problemVersion':'1','language':'python3','sourceCode':source})

def test_real_multiple_submissions_have_distinct_private_results():
    async def check(c):
        a=await request(c,'reverse-linked-list',LIST);b=await request(c,'reverse-linked-list',LIST)
        assert a['submissionId']!=b['submissionId'] and a['cases']==b['cases']==[]
        assert a['verdict']==b['verdict']=='ACCEPTED'
        async with httpx.AsyncClient(base_url=base(),timeout=5,trust_env=False) as outsider:
            assert (await outsider.get('/api/v2/cs/submissions/'+a['submissionId'])).status_code==404
    scenario(check)

def test_real_two_active_jobs_bound_queue_and_cancel_cleanup():
    async def check(c):
        await ready(c)
        responses=await asyncio.gather(*(start(c,'class Solution:\n def reverseList(self,head):\n  while True: pass') for _ in range(3)))
        ids=[r.json()['submissionId'] for r in responses if r.status_code==202]
        try:
            assert len(ids)==2 and sum(r.status_code==429 for r in responses)==1
        finally:
            for ident in ids:await c.post('/api/v2/cs/submissions/'+ident+'/cancel',json={})
        for ident in ids:
            result=(await c.get('/api/v2/cs/submissions/'+ident)).json()
            assert result['state'] in {'CANCELLED','COMPLETED'} and result['cases']==[]
    scenario(check)

def test_real_operator_managed_outage_then_recovery_is_fail_closed():
    if os.getenv('JUDGE_LIVE_OUTAGE_WINDOW')!='1':pytest.skip('NOT EXECUTED: requires an operator-coordinated approved worker stop/restart; test never changes infrastructure')
    async def check(c):
        await ready(c)
        # Operator must stop ONLY the disposable executor after initial readiness,
        # leave FastAPI alive, then restore it within 50 seconds. No command is run here.
        outage=False;deadline=time.monotonic()+50
        while time.monotonic()<deadline:
            value=(await c.post('/api/v2/cs/readiness',json={})).json()
            if not value.get('executionEnabled'):
                outage=True
                response=await start(c,LIST)
                assert response.status_code==503
            elif outage:return
            await asyncio.sleep(2)
        pytest.fail('Required real outage/recovery sequence was not observed; no simulated pass')
    scenario(check)
