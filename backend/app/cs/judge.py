import asyncio,secrets,time
from dataclasses import dataclass
from app.cs.models import SubmissionResult,TestCaseResult,JudgeVerdict as V
from app.cs.registry import cases_for
from app.cs.comparator import compare,aggregate
from app.cs.execution.base import ExecutionRequest
from app.cs.governance import JudgeAdmission

class JudgeCapacityError(RuntimeError):pass

@dataclass
class Record:
    owner:str
    created:float
    result:SubmissionResult
    task:asyncio.Task | None=None

class JudgeService:
    def __init__(self):self.records={};self.admission=JudgeAdmission()
    def prune(self):
        now=time.monotonic()
        self.records={k:r for k,r in self.records.items() if now-r.created<600 or r.task is not None and not r.task.done()}
    async def start(self,body,owner,peer,mode,adapter):
        cases=cases_for(body.problemId,mode=='submit',body.customTests if mode=='run' else ())
        self.prune()
        if len(self.records)>=128:raise JudgeCapacityError('Submission storage is full; retry later')
        lease=await self.admission.reserve(owner,peer)
        ident=secrets.token_hex(16)
        record=Record(owner,time.monotonic(),SubmissionResult(submissionId=ident,problemId=body.problemId,mode=mode,state='QUEUED',total=len(cases)))
        self.records[ident]=record
        entered=asyncio.Event()
        async def worker():
            entered.set()
            started=time.monotonic();record.result=record.result.model_copy(update={'state':'RUNNING'})
            try:
                async with asyncio.timeout(45):
                    verdicts=[];public=[]
                    for i,case in enumerate(cases):
                        result=await adapter.execute(ExecutionRequest(body.problemId,body.sourceCode,case.input))
                        # Execution services may report failures, never confer correctness.
                        verdict=V.INTERNAL_ERROR if result.verdict==V.ACCEPTED else result.verdict or compare(body.problemId,list(result.output) if result.output is not None else None,case.expected,case.input)
                        verdicts.append(verdict)
                        # No per-case detail at all in submit mode, including raw errors/timing/stdout.
                        if mode=='run':public.append(TestCaseResult(caseIndex=i,verdict=verdict,input=list(case.input),expected=list(case.expected),actual=list(result.output) if result.output is not None else None,stdout=result.stdout[:4096],diagnostic=result.diagnostic[:1000],durationMs=result.duration_ms,memoryKb=result.memory_kb))
                        if verdict!=V.ACCEPTED and (mode=='submit' or verdict==V.INTERNAL_ERROR):break
                    verdict=aggregate(verdicts)
                    if verdict==V.ACCEPTED and len(verdicts)!=len(cases):verdict=V.INTERNAL_ERROR
                    record.result=record.result.model_copy(update={'state':'COMPLETED','verdict':verdict,'passed':verdicts.count(V.ACCEPTED),'cases':public,'diagnostic':'All cases passed.' if verdict==V.ACCEPTED else 'Execution service failed.' if verdict==V.INTERNAL_ERROR else 'One or more tests failed. Hidden inputs, output and diagnostic details are withheld.' if mode=='submit' else 'Inspect the visible case result.','durationMs':(time.monotonic()-started)*1000})
            except asyncio.CancelledError:
                record.result=record.result.model_copy(update={'state':'CANCELLED','diagnostic':'Cancelled. Remote cleanup is best-effort; isolated worker limits remain enforced.'})
                raise
            except Exception:
                record.result=record.result.model_copy(update={'state':'COMPLETED','verdict':V.INTERNAL_ERROR,'cases':[],'diagnostic':'Judge service failed safely.'})
            finally:await asyncio.shield(self.admission.release(lease))
        record.task=asyncio.create_task(worker())
        try:await entered.wait()
        except asyncio.CancelledError:
            not_started=not entered.is_set();record.task.cancel()
            await asyncio.gather(record.task,return_exceptions=True)
            if not_started:
                await self.admission.release(lease)
                record.result=record.result.model_copy(update={'state':'CANCELLED'})
            raise
        return record
    def get(self,ident,owner):
        self.prune();record=self.records.get(ident)
        if record is None or record.owner!=owner:raise KeyError('Submission not found')
        return record
    async def cancel(self,ident,owner):
        record=self.get(ident,owner)
        if record.task and not record.task.done():
            record.task.cancel();await asyncio.gather(record.task,return_exceptions=True)
        return record.result
    async def close(self):
        tasks=[r.task for r in self.records.values() if r.task and not r.task.done()]
        for task in tasks:task.cancel()
        await asyncio.gather(*tasks,return_exceptions=True)
