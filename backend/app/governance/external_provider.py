"""No HTTP/SDK imports, credentials, environment activation or callable model tools."""
import asyncio
from dataclasses import dataclass
from typing import Protocol
from app.governance.assistant_contract import ExternalPayload, Output, GatewayError, POLICY

@dataclass(frozen=True)
class ProviderDescriptor:
    id:str='gemini'
    model:str=POLICY['model']
    destination:str=POLICY['destination']
    available:bool=False
    timeout_seconds:int=15
    retries:int=0
    max_input_tokens:int=8192
    max_output_tokens:int=1024
    capabilities:tuple[str,...]=('text-explanation',)
    tools:tuple[str,...]=()
class ExplanationAdapter(Protocol):
    descriptor:ProviderDescriptor
    async def execute(self,payload:ExternalPayload,cancel:asyncio.Event|None=None)->Output:...
class DisabledGeminiAdapter:
    descriptor=ProviderDescriptor()
    async def execute(self,payload,cancel=None):
        raise GatewayError('PROVIDER_DISABLED',503)

def provider_registry(allow_development_mock=False):
    providers={'gemini':DisabledGeminiAdapter()}
    if allow_development_mock is True:providers['local-development-mock']=DeterministicMockProvider()
    return providers
def select_provider(provider,model):
    found=provider_registry().get(provider)
    if not found or model!=found.descriptor.model:raise GatewayError('INVALID_PROVIDER',422)
    return found

def normalize_error(error):
    # Never include provider exception text, URLs, tokens or raw bodies.
    if isinstance(error,GatewayError):return error.code
    if isinstance(error,(TimeoutError,asyncio.TimeoutError)):return 'PROVIDER_TIMEOUT'
    if isinstance(error,asyncio.CancelledError):return 'CANCELLED'
    return 'PROVIDER_FAILURE'


class DeterministicMockProvider:
    """In-process synthetic integration artifact, never a Gemini response or grading signal.
    Scenarios/delay are constructor injection for tests only, never client input.
    """
    descriptor=ProviderDescriptor(id='local-development-mock',model='synthetic-v1',destination='in-process://mock',available=True,timeout_seconds=1)
    def __init__(self,scenario='success',delay=.02):self.scenario=scenario;self.delay=delay;self.calls=0
    async def execute(self,payload,cancel=None):
        self.calls+=1
        if cancel and cancel.is_set():raise asyncio.CancelledError()
        await asyncio.sleep(self.delay)
        if cancel and cancel.is_set():raise asyncio.CancelledError()
        if self.scenario=='exception':raise RuntimeError('synthetic private diagnostic')
        zh=payload.locale=='zh-CN'
        result=dict(explanation='MOCK — 这是固定合成响应，仅验证本地网关流程，不是 Gemini、知识讲解或评分。' if zh else 'MOCK — Fixed synthetic response verifying the local gateway only. This is not Gemini, educational grading, or a generated explanation.',suggestedConcepts=list(payload.conceptIds),followUpQuestion=None,resourceIds=[],provider='local-development-mock',model='synthetic-v1',limitations=['Synthetic development artifact only; no search, tools, mastery evidence, or external network.'],usage=dict(inputTokens=0,outputTokens=0,estimatedMicroUsd=0))
        if self.scenario=='invalid':return {'unexpected':'value'}
        if self.scenario=='oversized':result['explanation']='x'*6001
        if self.scenario=='html':result['explanation']='<script>window.mockInjected=true</script><img src=x onerror=alert(1)> [click](javascript:alert(1))'
        if self.scenario=='tool':result['tools']=['execute-code']
        if self.scenario=='resource':result['resourceIds']=['https://evil.invalid/']
        if self.scenario=='concept':result['suggestedConcepts']=['unregistered-concept']
        return result
