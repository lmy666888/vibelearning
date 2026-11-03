from dataclasses import dataclass
from typing import Protocol
from app.cs.models import JudgeVerdict

@dataclass(frozen=True)
class ExecutionRequest:
    problem_id: str
    source: str
    input: tuple[int | None,...]

@dataclass(frozen=True)
class ExecutionResult:
    verdict: JudgeVerdict | None = None
    output: tuple[int,...] | None = None
    stdout: str = ''
    diagnostic: str = ''
    duration_ms: float | None = None
    memory_kb: int | None = None

class ExecutionAdapter(Protocol):
    async def execute(self,request:ExecutionRequest)->ExecutionResult: ...

# Optional extended interface; existing ExecutionAdapter implementations stay valid.
from app.cs.execution.capabilities import ProviderCapabilities

class ObservableIOAdapter(ExecutionAdapter,Protocol):
    io_capabilities: ProviderCapabilities
