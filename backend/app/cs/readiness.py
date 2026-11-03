"""Single-process, fail-closed execution readiness. A smoke pass is NOT an isolation audit."""
import asyncio,math,os,secrets,time
from datetime import datetime,timezone
from app.cs.execution.base import ExecutionRequest,ExecutionResult
from app.cs.execution.judge0 import Judge0Settings,Judge0Adapter
from app.cs.models import JudgeVerdict as V

SMOKE_SOURCE='''import sys
assert sys.version_info[:2] == (3, 13)
class Solution:
    def buildMinHeap(self, values):
        return sorted(values)
'''

class RuntimeNotReady(RuntimeError):pass

class RuntimeReadiness:
    TTL=15.0
    COOLDOWN=10.0
    DEADLINE=12.0
    def __init__(self,loader=None,factory=None,clock=None,busy=None):
        self.loader=loader or (lambda:Judge0Settings.load(require_verified=False))
        self.factory=factory or Judge0Adapter
        self.clock=clock or time.monotonic
        self.busy=busy or (lambda:False)
        self.settings=None
        self.stage='disabled';self.reachable=False;self.smoke=False
        self.checked=None;self.checked_at=None;self.last_attempt=-math.inf
        self.task=None;self.epoch=0;self.closed=False

    def configuration(self):
        if self.closed:return None
        try:return self.loader()
        except (ValueError,TypeError,OverflowError,OSError):return None

    def _sync(self):
        settings=self.configuration()
        if settings!=self.settings:
            self.settings=settings;self.epoch+=1
            if self.task and not self.task.done():self.task.cancel()
            self.stage='configured' if settings else 'disabled'
            self.reachable=False;self.smoke=False;self.checked=None;self.checked_at=None
            # Keep the global cooldown across configuration changes to bound probes.
        return settings

    def snapshot(self):
        settings=self._sync();now=self.clock()
        attested=os.getenv('JUDGE_SANDBOX_VERIFIED')=='true'
        fresh=self.checked is not None and now-self.checked<self.TTL
        checking=self.task is not None and not self.task.done()
        stage=self.stage
        if not settings and not self.closed and os.getenv('JUDGE_ENABLED')=='true' and os.getenv('AI_ENV')!='production':stage='invalid_configuration'
        if settings and not attested:stage='verification_required'
        elif settings and checking:stage='checking'
        elif stage=='ready' and not fresh:stage='stale'
        return {'status':stage,'configured':settings is not None,'reachable':self.reachable,
                'smokePassed':self.smoke,'isolationAttested':attested,'ready':bool(settings and attested and fresh and stage=='ready' and self.reachable and self.smoke),
                'checkedAt':self.checked_at,'expiresInSeconds':max(0,int(self.TTL-(now-self.checked))) if self.checked is not None else 0,
                'retryAfterSeconds':math.ceil(max(0,self.COOLDOWN-(now-self.last_attempt)))}

    async def check(self,force=False):
        settings=self._sync()
        if not settings or os.getenv('JUDGE_SANDBOX_VERIFIED')!='true':return self.snapshot()
        task=self.task
        if task and not task.done():
            try:await asyncio.shield(task)
            except asyncio.CancelledError:
                if not task.cancelled():raise
            return self.snapshot()
        if not force and self.snapshot()['ready']:return self.snapshot()
        if self.clock()-self.last_attempt<self.COOLDOWN or self.busy():return self.snapshot()
        self.last_attempt=self.clock();epoch=self.epoch
        self.task=asyncio.create_task(self._probe(settings,epoch))
        task=self.task
        # One caller disconnecting cannot cancel the shared bounded readiness probe.
        try:await asyncio.shield(task)
        except asyncio.CancelledError:
            if not task.cancelled():raise
        return self.snapshot()

    async def _probe(self,settings,epoch):
        stage='unreachable';reachable=False;smoke=False
        try:
            adapter=self.factory(settings)
            async with asyncio.timeout(self.DEADLINE):
                reachable,compatible=await adapter.healthcheck()
                if reachable and not compatible:stage='incompatible'
                elif reachable is True and compatible is True:
                    stage='smoke_failed'
                    challenge=tuple(secrets.randbelow(1999)-999 for _ in range(3))
                    version=tuple(int(part) for part in settings.python_version.split('.'))
                    source=SMOKE_SOURCE.replace('sys.version_info[:2]',f'sys.version_info[:{len(version)}]').replace('(3, 13)',repr(version))
                    result=await adapter.execute(ExecutionRequest('min-heap',source,challenge))
                    smoke=result.verdict is None and result.output==tuple(sorted(challenge))
                    if smoke:stage='ready' if getattr(adapter,'result_extraction_verified',False) is True else 'result_unverified'
        except asyncio.CancelledError:raise
        except Exception:stage='smoke_failed' if reachable else 'unreachable'
        finally:
            if epoch==self.epoch and self.configuration()==settings and not self.closed:
                self.stage=stage;self.reachable=reachable;self.smoke=smoke
                self.checked=self.clock();self.checked_at=datetime.now(timezone.utc).isoformat()

    def revoke(self,settings):
        if settings==self.settings:
            self.stage='unreachable';self.smoke=False;self.reachable=False;self.epoch+=1
            self.checked=self.clock();self.checked_at=datetime.now(timezone.utc).isoformat()

    def authorized(self,settings,epoch):
        return (self._sync()==settings and self.epoch==epoch and self.stage=='ready'
                and os.getenv('JUDGE_SANDBOX_VERIFIED')=='true')

    async def acquire(self):
        state=await self.check()
        if not state['ready']:raise RuntimeNotReady('Judge runtime is not ready')
        return ReadyAdapter(self,self.settings,self.epoch,self.factory(self.settings))

    async def start(self):
        self.closed=False
        # Startup may perform one bounded trusted probe; never a student submission.
        if self.configuration() and os.getenv('JUDGE_SANDBOX_VERIFIED')=='true':
            await self.check()

    async def close(self):
        self.closed=True;self.epoch+=1
        if self.task and not self.task.done():
            self.task.cancel();await asyncio.gather(self.task,return_exceptions=True)
        self.stage='disabled';self.smoke=False;self.reachable=False;self.settings=None
        self.last_attempt=-math.inf;self.task=None

class ReadyAdapter:
    """Pins readiness at job admission; TTL does not abort an admitted bounded job."""
    def __init__(self,manager,settings,epoch,adapter):self.manager,self.settings,self.epoch,self.adapter=manager,settings,epoch,adapter
    async def execute(self,request):
        if not self.manager.authorized(self.settings,self.epoch):
            return ExecutionResult(V.INTERNAL_ERROR,diagnostic='Execution service failed.')
        try:result=await self.adapter.execute(request)
        except asyncio.CancelledError:raise
        except Exception:
            self.manager.revoke(self.settings)
            return ExecutionResult(V.INTERNAL_ERROR,diagnostic='Execution service failed.')
        if not self.manager.authorized(self.settings,self.epoch):
            return ExecutionResult(V.INTERNAL_ERROR,diagnostic='Execution service failed.')
        if result.verdict==V.INTERNAL_ERROR:self.manager.revoke(self.settings)
        return result
