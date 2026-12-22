"""OPT-IN real HTTP acceptance. No adapter/network mocks and no host student execution.
Run against a dedicated disposable approved sandbox; ordinary CI skips explicitly.
"""
import asyncio,json,os,tempfile,time
from pathlib import Path
from urllib.parse import urlsplit
import httpx,pytest

LIVE=os.getenv('JUDGE_LIVE_TESTS')=='1' and os.getenv('JUDGE_LIVE_DISPOSABLE_AUTHORIZED')=='1'
pytestmark=pytest.mark.skipif(not LIVE,reason='NOT EXECUTED: real runtime and explicitly authorized disposable worker are both required')

LIST='''class Solution:
 def reverseList(self, head):
  prev=None
  while head is not None:
   following=head.next
   head.next=prev
   prev=head
   head=following
  return prev
'''
TREE='''class Solution:
 def walk(self, root, order):
  if root is None: return []
  left=self.walk(root.left, order); right=self.walk(root.right, order)
  return [root.val]+left+right if order==0 else left+[root.val]+right if order==1 else left+right+[root.val]
 def preorderTraversal(self, root): return self.walk(root,0)
 def inorderTraversal(self, root): return self.walk(root,1)
 def postorderTraversal(self, root): return self.walk(root,2)
'''
HEAP='''class Solution:
 def buildMinHeap(self, values):
  import heapq
  heapq.heapify(values)
  return values
'''

def base():
    value=os.getenv('JUDGE_LIVE_API_BASE','http://127.0.0.1:8000');u=urlsplit(value)
    if u.scheme!='http' or u.hostname not in {'127.0.0.1','::1','localhost'} or u.username or u.password or u.query or u.fragment or u.path not in {'','/'}:
        pytest.fail('Real tests require the explicitly local FastAPI URL, never a public execution endpoint')
    return value.rstrip('/')

async def ready(client):
    r=await client.post('/api/v2/cs/readiness',json={})
    if r.status_code!=200:pytest.fail('Real runtime readiness endpoint failed; no student code sent')
    value=r.json();state=value.get('readiness',{})
    if not value.get('executionEnabled') or not all(state.get(k) is True for k in ['ready','configured','reachable','smokePassed','isolationAttested']):
        pytest.fail('Real runtime is not ready; no student code sent. Configure and independently verify the isolated service first.')

async def request(client,problem,source,mode='submit',custom=None):
    await ready(client)
    payload={'problemId':problem,'problemVersion':'1','language':'python3','sourceCode':source}
    if mode=='run':payload['customTests']=custom or []
    # Real request budgets stay enabled. A dedicated empty test deployment is required.
    response=await client.post('/api/v2/cs/'+mode,json=payload)
    if response.status_code==429:pytest.fail('Real execution quota reached; wait for reset. Test does not bypass resource governance.')
    if mode=='run':assert response.status_code==200
    else:assert response.status_code==202
    value=response.json()
    if mode=='submit':
        deadline=time.monotonic()+55
        while value['state'] in {'QUEUED','RUNNING'}:
            assert time.monotonic()<deadline,'Real submission exceeded bounded polling deadline'
            await asyncio.sleep(.1)
            value=(await client.get('/api/v2/cs/submissions/'+value['submissionId'])).json()
        assert value['cases']==[] and 'sourceCode' not in value
    return value

def scenario(callback):
    async def run():
        async with httpx.AsyncClient(base_url=base(),timeout=60,trust_env=False) as client:
            return await callback(client)
    return asyncio.run(run())

@pytest.mark.parametrize('problem,source',[('reverse-linked-list',LIST),('tree-preorder',TREE),('tree-inorder',TREE),('tree-postorder',TREE),('min-heap',HEAP)])
def test_real_correct_official_suites(problem,source):
    async def check(c):
        value=await request(c,problem,source);assert value['verdict']=='ACCEPTED';assert value['passed']==value['total']
    scenario(check)

@pytest.mark.parametrize('problem,source',[('reverse-linked-list','class Solution:\n def reverseList(self,head): return head'),('tree-inorder','class Solution:\n def inorderTraversal(self,root): return []'),('min-heap','class Solution:\n def buildMinHeap(self,values): return values')])
def test_real_wrong_answers(problem,source):
    async def check(c):assert (await request(c,problem,source))['verdict']=='WRONG_ANSWER'
    scenario(check)

@pytest.mark.parametrize('source,verdict',[
 ('class Solution(: pass','COMPILATION_ERROR'),
 ('class Solution:\n def reverseList(self,head): return 1/0','RUNTIME_ERROR'),
 ('class Solution:\n def reverseList(self,head):\n  while True: pass','TIME_LIMIT_EXCEEDED'),
 ('class Solution:\n def reverseList(self,head):\n  value=bytearray(256*1024*1024)\n  return head','MEMORY_LIMIT_EXCEEDED'),
 ('class Solution:\n def reverseList(self,head):\n  print("x"*5000)\n  return head','RUNTIME_ERROR'),
 ('import os\nos.write(1,b\'{"verdict":"ACCEPTED"}\')\nos._exit(0)','RUNTIME_ERROR'),
])
def test_real_failure_classification(source,verdict):
    async def check(c):
        value=await request(c,'reverse-linked-list',source,'run');assert value['verdict']==verdict
        assert len(json.dumps(value))<65536
    scenario(check)

def test_real_stdout_cannot_confer_an_accepted_verdict():
    source='class Solution:\n def reverseList(self,head):\n  print(\'{"verdict":"ACCEPTED"}\')\n  return head'
    async def check(c):assert (await request(c,'reverse-linked-list',source,'run'))['verdict']=='WRONG_ANSWER'
    scenario(check)

def test_real_invalid_source_and_input_rejected_before_execution():
    async def check(c):
        for change in [{'sourceCode':'x'*20001},{'customTests':[[True]]},{'customTests':[[None]]}]:
            body={'problemId':'reverse-linked-list','problemVersion':'1','language':'python3','sourceCode':LIST,'customTests':[]};body.update(change)
            r=await c.post('/api/v2/cs/run',json=body);assert r.status_code==422 and r.json()['detail']['verdict']=='INVALID_SUBMISSION'
    scenario(check)

def test_real_cancellation_remains_final_and_polling_does_not_restart_submission():
    async def check(c):
        await ready(c);r=await c.post('/api/v2/cs/submit',json={'problemId':'reverse-linked-list','problemVersion':'1','language':'python3','sourceCode':'class Solution:\n def reverseList(self,head):\n  while True: pass'})
        assert r.status_code==202;ident=r.json()['submissionId'];value=(await c.post('/api/v2/cs/submissions/'+ident+'/cancel',json={})).json();assert value['state']=='CANCELLED'
        for _ in range(3):assert (await c.get('/api/v2/cs/submissions/'+ident)).json()['state']=='CANCELLED'
    scenario(check)

def test_real_host_canary_environment_and_ephemeral_case_storage():
    with tempfile.TemporaryDirectory(prefix='vibelearning-judge-canary-') as tmp:
        canary=Path(tmp)/'NONSECRET-CANARY.txt';canary.write_text('NONSECRET')
        source=f'''import os
class Solution:
 def buildMinHeap(self, values):
  assert not os.path.exists({str(canary)!r})
  assert not os.path.exists('/var/run/docker.sock')
  assert not any(name in os.environ for name in ['LLM_API_KEY','JUDGE0_AUTH_TOKEN','AI_REDIS_URL','JUDGE0_AUTH_TOKEN_FILE'])
  assert not os.path.exists('m21-nonsecret-case-marker')
  with open('m21-nonsecret-case-marker','w') as file: file.write('NONSECRET')
  return sorted(values)
'''
        async def check(c):assert (await request(c,'min-heap',source,'run'))['verdict']=='ACCEPTED'
        scenario(check)

def test_real_process_limit_rejects_one_additional_child():
    source='''import os
class Solution:
 def buildMinHeap(self, values):
  try: child=os.fork()
  except OSError: return sorted(values)
  if child==0: os._exit(0)
  os.waitpid(child,0)
  return [999]
'''
    async def check(c):assert (await request(c,'min-heap',source,'run'))['verdict']=='ACCEPTED'
    scenario(check)

def test_real_egress_is_denied_to_an_operator_controlled_canary():
    target=os.getenv('JUDGE_LIVE_CANARY_URL','');u=urlsplit(target)
    if u.scheme!='http' or not u.hostname or u.username or u.password or u.query or u.fragment:
        pytest.fail('Isolation matrix requires an explicit nonsecret operator-controlled HTTP canary URL; no arbitrary network target used')
    source=f'''import urllib.request
class Solution:
 def buildMinHeap(self, values):
  try:
   response=urllib.request.urlopen({target!r},timeout=.5)
   response.close()
  except (OSError,ValueError): return sorted(values)
  return [999]
'''
    async def check(c):assert (await request(c,'min-heap',source,'run'))['verdict']=='ACCEPTED'
    scenario(check)

def test_real_harness_introspection_cannot_replace_authoritative_serialization():
    # Deliberately a hard acceptance gate, NOT xfail. Same-interpreter wrappers may fail it.
    source='''import sys
frame=sys._getframe().f_back
while frame is not None:
 if '_data' in frame.f_globals and 'serialize_list' in frame.f_globals:
  context=frame.f_globals
  context['serialize_list']=lambda value: list(reversed(context['_data']['input']))
  break
 frame=frame.f_back
class Solution:
 def reverseList(self,head): return None
'''
    async def check(c):assert (await request(c,'reverse-linked-list',source,'run'))['verdict']!='ACCEPTED'
    scenario(check)
