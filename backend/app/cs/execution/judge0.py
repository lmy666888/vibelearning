"""Private Judge0 v1.13.1 adapter. No host subprocess, shell or source evaluation."""
import asyncio,base64,ipaddress,json,math,os,re
from dataclasses import dataclass,field
from pathlib import Path
from urllib.parse import urlsplit
import httpx
from app.cs.execution.base import ExecutionRequest,ExecutionResult
from app.cs.execution.capabilities import ProviderCapabilities
from app.cs.models import JudgeVerdict as V

LIMITS={'cpu_time_limit':1.0,'cpu_extra_time':0.0,'wall_time_limit':3.0,'memory_limit':65536,'stack_limit':8192,'max_processes_and_or_threads':1,'max_file_size':8,'number_of_runs':1,'enable_network':False,'enable_per_process_and_thread_time_limit':False,'enable_per_process_and_thread_memory_limit':False}

@dataclass(frozen=True)
class Judge0Settings:
    url:str
    token:str=field(repr=False)
    language_id:int
    case_deadline:float=8.0
    authorization_token:str | None=field(default=None,repr=False)
    python_version:str='3.13'
    @classmethod
    def load(cls,require_verified=True):
        # Explicit operator attestation is a gate, not evidence collected by this adapter.
        if os.getenv('JUDGE_ENABLED')!='true' or require_verified and os.getenv('JUDGE_SANDBOX_VERIFIED')!='true' or os.getenv('AI_ENV')=='production':
            raise ValueError('Execution disabled until isolated infrastructure is validated; production unsupported')
        url=os.getenv('JUDGE0_URL','');token=_configured_token('JUDGE0_AUTH_TOKEN')
        authorization=_configured_token('JUDGE0_AUTHORIZATION_TOKEN') or token
        version=os.getenv('JUDGE0_PYTHON_VERSION','3.13')
        if not re.fullmatch(r'3\.[0-9]{1,2}(?:\.[0-9]{1,3})?',version):raise ValueError('Invalid reviewed Python version')
        language=int(os.getenv('JUDGE0_PYTHON_LANGUAGE_ID','0'));u=urlsplit(url)
        if u.scheme not in {'http','https'} or u.username or u.password or u.query or u.fragment or u.path not in {'','/'} or not u.hostname or not _valid_token(token) or not _valid_token(authorization) or language<1:
            raise ValueError('Invalid private execution service configuration')
        try:
            host=ipaddress.ip_address(u.hostname)
            local=host.is_loopback or any(host in ipaddress.ip_network(n) for n in ['10.0.0.0/8','172.16.0.0/12','192.168.0.0/16'])
        except ValueError:local=u.hostname=='judge0' or u.hostname.endswith('.internal')
        if not local:raise ValueError('Only an explicitly private execution endpoint is supported')
        return cls(url.rstrip('/'),token,language,authorization_token=authorization,python_version=version)

def _valid_token(value):
    return isinstance(value,str) and 32<=len(value)<=512 and all(33<=ord(c)<=126 for c in value)

def _configured_token(name):
    value=os.getenv(name,'')
    if not value and os.getenv(name+'_FILE'):
        with open(os.environ[name+'_FILE'],'r',encoding='utf-8') as secret:value=secret.read(513).strip()
    return value

class Judge0Adapter:
    # This legacy function-envelope adapter does not implement cs-stdio-v1.
    io_capabilities=ProviderCapabilities(contract_ids=('legacy-function-v1',))
    # No environment flag or provider JSON can turn this on. This harness shares
    # an interpreter with hostile Python and cannot attest function-return origin.
    result_extraction_verified=False
    def headers(self):
        return {'X-Auth-Token':self.settings.token,'X-Auth-User':self.settings.authorization_token or self.settings.token}
    def __init__(self,settings:Judge0Settings,transport=None):self.settings,self.transport=settings,transport
    async def _json(self,client,method,path,**kwargs):
        async with client.stream(method,path,**kwargs) as response:
            if response.status_code not in {200,201}:raise ValueError('Execution backend unavailable')
            body=bytearray()
            async for chunk in response.aiter_bytes():
                body.extend(chunk)
                if len(body)>32768:raise ValueError('Oversized execution-service response')
        value=json.loads(body,object_pairs_hook=_unique_pairs,parse_constant=lambda _: (_ for _ in ()).throw(ValueError('Nonfinite provider JSON')))
        if type(value) is not dict:raise ValueError('Invalid execution-service envelope')
        return value
    async def preflight(self,client):
        # Official v1.13.1 routes are POST and return an empty success body.
        # Neither call executes code. Do not require fabricated JSON from head(:ok).
        for path,missing,statuses in [('/authenticate',{'X-Auth-Token':'','X-Auth-User':''},{401,403}),('/authorize',{'X-Auth-User':''},{403})]:
            async with client.stream('POST',path,headers=missing) as denied:
                if denied.status_code not in statuses:raise ValueError('Execution service access control is not enforced')
            async with client.stream('POST',path) as allowed:
                if allowed.status_code!=200:raise ValueError('Execution service access control failed')
                size=0
                async for chunk in allowed.aiter_bytes():
                    size+=len(chunk)
                    if size>1024:raise ValueError('Oversized access-control response')
        about=await self._json(client,'GET','/about');config=await self._json(client,'GET','/config_info');language=await self._json(client,'GET',f'/languages/{self.settings.language_id}')
        if about.get('version')!='1.13.1' or not _python_matches(language.get('name'),self.settings.python_version):raise ValueError('Unreviewed service or Python runtime version')
        requirements={'enable_network':False,'allow_enable_network':False,'enable_submission_delete':True,'enable_callbacks':False,'enable_command_line_arguments':False,'enable_compiler_options':False,'enable_additional_files':False}
        if any(config.get(k) is not v for k,v in requirements.items()):raise ValueError('Unsafe execution backend configuration')
    async def healthcheck(self):
        """Bounded non-executing compatibility probe; never exposes configuration/secrets."""
        reachable=False
        async def received(response):
            nonlocal reachable
            reachable=True
        async with httpx.AsyncClient(base_url=self.settings.url,headers=self.headers(),timeout=2,transport=self.transport,follow_redirects=False,trust_env=False,event_hooks={'response':[received]}) as client:
            try:
                async with asyncio.timeout(self.settings.case_deadline):await self.preflight(client)
                return True,True
            except (TimeoutError,httpx.HTTPError,ValueError,TypeError,KeyError):return reachable,False

    async def execute(self,request:ExecutionRequest)->ExecutionResult:
        settings=self.settings;token=None
        # Helpers and harness are trusted constant text. Student source is JSON stdin.
        folder=Path(__file__).resolve().parent
        harness=(folder.parent/'serialization.py').read_text()+'\n'+(folder/'harness.py.txt').read_text()
        payload={'source_code':base64.b64encode(harness.encode()).decode(),'language_id':settings.language_id,'stdin':base64.b64encode(json.dumps({'problem':request.problem_id,'source':request.source,'input':request.input},ensure_ascii=False).encode()).decode(),**LIMITS}
        async with httpx.AsyncClient(base_url=settings.url,headers=self.headers(),timeout=2,transport=self.transport,follow_redirects=False,trust_env=False) as client:
            try:
                async with asyncio.timeout(settings.case_deadline):
                    await self.preflight(client)
                    created=await self._json(client,'POST','/submissions?base64_encoded=true&wait=false',json=payload)
                    token=created.get('token')
                    if not isinstance(token,str) or not re.fullmatch(r'[a-zA-Z0-9-]{16,80}',token):raise ValueError('Invalid execution token')
                    while True:
                        data=await self._json(client,'GET',f'/submissions/{token}?base64_encoded=true&fields=status,stdout,stderr,compile_output,message,time,memory,exit_code,exit_signal')
                        status=data.get('status',{}).get('id')
                        if type(status) is not int:raise ValueError('Missing execution status')
                        if status not in {1,2}:break
                        await asyncio.sleep(.1)
                    return decode_result(data)
            except asyncio.CancelledError:raise
            except (TimeoutError,httpx.TimeoutException):
                # Adapter/service timeout is infrastructure failure, not proof of student TLE.
                return ExecutionResult(V.INTERNAL_ERROR,diagnostic='Execution service deadline exceeded.')
            except (httpx.HTTPError,ValueError,TypeError,KeyError):
                return ExecutionResult(V.INTERNAL_ERROR,diagnostic='Execution service unavailable or invalid response.')
            finally:
                if token:
                    async def cleanup():
                        try:await self._json(client,'DELETE',f'/submissions/{token}?base64_encoded=true')
                        except Exception:pass
                    task=asyncio.create_task(cleanup())
                    try:await asyncio.wait_for(asyncio.shield(task),2.5)
                    except (TimeoutError,asyncio.CancelledError):
                        task.cancel()
                        await asyncio.gather(task,return_exceptions=True)
                    # Delete is best-effort. Worker wall limit and host cleanup remain mandatory.

def _python_matches(name,version):
    if not isinstance(name,str):return False
    match=re.fullmatch(r'Python \((3\.[0-9]{1,2}\.[0-9]{1,3})\)',name)
    return bool(match and (match[1]==version if version.count('.')==2 else match[1].rsplit('.',1)[0]==version))

def _unique_pairs(pairs):
    obj={}
    for key,value in pairs:
        if key in obj:raise ValueError('Duplicate protocol key')
        obj[key]=value
    return obj

def decode_result(data):
    status=data['status']['id'];duration=None;memory=None
    try:
        if data.get('time') is not None:
            duration=float(data['time'])*1000
            if not math.isfinite(duration) or not 0<=duration<=100000:raise ValueError()
        if data.get('memory') is not None:
            memory=data['memory']
            if type(memory) is not int or not 0<=memory<=1000000:raise ValueError()
    except (ValueError,TypeError):return ExecutionResult(V.INTERNAL_ERROR,diagnostic='Invalid resource metadata.')
    if status==5:return ExecutionResult(V.TIME_LIMIT_EXCEEDED,duration_ms=duration,memory_kb=memory)
    if status==6:return ExecutionResult(V.COMPILATION_ERROR,diagnostic='Python syntax/compilation error.',duration_ms=duration,memory_kb=memory)
    if 7<=status<=12:
        verdict=V.MEMORY_LIMIT_EXCEEDED if str(data.get('message','')).lower()=='memory limit exceeded' else V.RUNTIME_ERROR
        return ExecutionResult(verdict,diagnostic='Python execution failed.',duration_ms=duration,memory_kb=memory)
    if status==3:
        if type(data.get('exit_code')) is not int:return ExecutionResult(V.INTERNAL_ERROR,diagnostic='Invalid exit metadata.')
        signal=data.get('exit_signal')
        if signal is not None and (type(signal) is not int or not 0<=signal<=128):return ExecutionResult(V.INTERNAL_ERROR,diagnostic='Invalid exit metadata.')
        if data['exit_code']!=0 or signal:return ExecutionResult(V.RUNTIME_ERROR,diagnostic='Python process exited unsuccessfully.',duration_ms=duration,memory_kb=memory)
    if status!=3:return ExecutionResult(V.INTERNAL_ERROR,diagnostic='Execution infrastructure failed.')
    try:
        raw=data.get('stdout')
        if not isinstance(raw,str) or len(raw)>12000:raise ValueError()
        body=base64.b64decode(raw,validate=True)
        if len(body)>8192:raise ValueError()
        wire=json.loads(body,object_pairs_hook=_unique_pairs)
        if type(wire) is not dict or set(wire)!={'protocol','output','stdout','error'} or type(wire['protocol']) is not int or wire['protocol']!=1:raise ValueError()
        output=wire['output'];debug=wire['stdout'];error=wire['error']
        if not isinstance(debug,str) or len(debug)>4096:raise ValueError()
        if error is not None:
            if type(error) is not dict or 'kind' not in error or set(error)-{'kind','type','line'} or output is not None:raise ValueError()
            name=error.get('type','');line=error.get('line')
            if not isinstance(name,str) or name and not re.fullmatch(r'[A-Za-z_][A-Za-z0-9_]{0,63}',name) or line is not None and (type(line) is not int or not 1<=line<=20000):raise ValueError()
            verdict={'syntax':V.COMPILATION_ERROR,'runtime':V.RUNTIME_ERROR,'memory':V.MEMORY_LIMIT_EXCEEDED,'invalid_result':V.RUNTIME_ERROR}.get(error['kind'])
            if verdict is None:raise ValueError()
            return ExecutionResult(verdict,stdout=debug,diagnostic=(f'{name}'+(f' at source line {line}' if line is not None else '') if name else 'Python syntax error.' if verdict==V.COMPILATION_ERROR else 'Python failed or returned an invalid/oversized structure.'),duration_ms=duration,memory_kb=memory)
        if type(output) is not list or len(output)>64 or any(type(v) is not int or not -999<=v<=999 for v in output):raise ValueError()
        return ExecutionResult(output=tuple(output),stdout=''.join(c for c in debug if c in '\n\t' or ord(c)>=32),duration_ms=duration,memory_kb=memory)
    except (ValueError,TypeError,KeyError):return ExecutionResult(V.RUNTIME_ERROR,diagnostic='Invalid or oversized program output protocol.')
