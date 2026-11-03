"""Offline candidate I/O codec. No execution provider, route, source evaluation or activation.

All program output is untrusted data. Future providers must independently authenticate
control-plane observations and enforce isolation; this module establishes neither.
Active problem v1, Judge0 decoding and readiness gates are intentionally unchanged.
"""
import json,math
from dataclasses import dataclass,field
from enum import StrEnum
from pathlib import Path
from types import MappingProxyType
from app.cs.execution.base import ExecutionResult
from app.cs.models import JudgeVerdict as V
from app.cs.registry import problem,validate_input

_SPEC=json.loads((Path(__file__).resolve().parents[3]/'shared/cs/io-contract-v1.json').read_text())
CONTRACT_ID=_SPEC['contractId']
LIMITS=MappingProxyType(_SPEC['limits'])
PROBLEM_IDS=frozenset(_SPEC['problems'])

class InvalidProgramOutput(ValueError):
    """Never embeds raw output, diagnostics or hidden input in its message."""

class SandboxState(StrEnum):
    EXITED='exited'
    CPU_TIMEOUT='cpu_timeout'
    WALL_TIMEOUT='wall_timeout'
    MEMORY_LIMIT='memory_limit'
    OUTPUT_LIMIT='output_limit'
    COMPILATION_ERROR='compilation_error'
    RUNTIME_ERROR='runtime_error'
    INFRASTRUCTURE_ERROR='infrastructure_error'
    CANCELLED='cancelled'

@dataclass(frozen=True)
class SandboxObservation:
    # Constructed only by a future trusted provider from its control plane.
    # NEVER parse this structure from stdout/stderr or a student-written file.
    state:SandboxState
    stdout:bytes=field(default=b'',repr=False)
    stderr:bytes=field(default=b'',repr=False)
    exit_code:int | None=None
    exit_signal:int | None=None
    duration_ms:float | None=None
    memory_kb:int | None=None

def encode_stdin(problem_id,values):
    """Candidate wire input only; no expected result, source, key or verdict."""
    if type(problem_id) is not str or problem_id not in PROBLEM_IDS:raise ValueError('Unknown I/O problem')
    problem(problem_id) # existing v1 catalog identity/constraints, no activation of v2
    validated=validate_input(problem_id,values)
    data=(json.dumps(validated,separators=(',',':'),allow_nan=False)+'\n').encode('utf-8')
    if len(data)>LIMITS['inputBytes']:raise ValueError('Input exceeds I/O byte limit')
    return data

def _invalid_number(_):raise InvalidProgramOutput('Expected a bounded integer array')

def parse_stdout(raw):
    """Entire finite stdout is the answer. No marker, envelope or verdict channel."""
    if type(raw) is not bytes or len(raw)>LIMITS['stdoutBytes']:
        raise InvalidProgramOutput('Invalid or oversized program output')
    try:
        text=raw.decode('utf-8')
        # Our schema has depth exactly one and no strings/objects. Reject them
        # lexically BEFORE JSON decoding; duplicate-key objects are always invalid.
        if text.count('[')!=1 or text.count(']')!=1 or any(c not in '[]-0123456789, \t\r\n' for c in text):
            raise InvalidProgramOutput('Expected a flat integer array')
        value=json.loads(text,parse_float=_invalid_number,parse_constant=_invalid_number)
        if type(value) is not list or len(value)>LIMITS['elements'] or any(type(v) is not int or not LIMITS['minValue']<=v<=LIMITS['maxValue'] for v in value):
            raise InvalidProgramOutput('Expected a bounded integer array')
        return tuple(value)
    except (ValueError,UnicodeError,RecursionError):
        raise InvalidProgramOutput('Invalid program output format') from None

def decode_observation(observation):
    """Translate a CONTROL-PLANE observation; only JudgeService may confer Accepted.

    This pure helper is not authenticated execution, not a new provider and not
    connected to the live API. It cannot establish how stdout was computed.
    """
    def failed(verdict,message):return ExecutionResult(verdict,diagnostic=message)
    if type(observation) is not SandboxObservation or type(observation.state) is not SandboxState:
        return failed(V.INTERNAL_ERROR,'Invalid execution observation.')
    o=observation
    if type(o.stdout) is not bytes or type(o.stderr) is not bytes:
        return failed(V.INTERNAL_ERROR,'Invalid execution observation.')
    if o.duration_ms is not None and (type(o.duration_ms) not in {int,float} or not 0<=o.duration_ms<=100000 or not math.isfinite(o.duration_ms)):
        return failed(V.INTERNAL_ERROR,'Invalid execution metrics.')
    if o.memory_kb is not None and (type(o.memory_kb) is not int or not 0<=o.memory_kb<=1000000):
        return failed(V.INTERNAL_ERROR,'Invalid execution metrics.')
    failures={
        SandboxState.CPU_TIMEOUT:(V.TIME_LIMIT_EXCEEDED,'Python CPU limit exceeded.'),
        SandboxState.WALL_TIMEOUT:(V.TIME_LIMIT_EXCEEDED,'Python wall-clock limit exceeded.'),
        SandboxState.MEMORY_LIMIT:(V.MEMORY_LIMIT_EXCEEDED,'Python memory limit exceeded.'),
        SandboxState.OUTPUT_LIMIT:(V.RUNTIME_ERROR,'Program output limit exceeded.'),
        SandboxState.COMPILATION_ERROR:(V.COMPILATION_ERROR,'Python syntax/compilation failed.'),
        SandboxState.RUNTIME_ERROR:(V.RUNTIME_ERROR,'Python execution failed.'),
        SandboxState.INFRASTRUCTURE_ERROR:(V.INTERNAL_ERROR,'Execution service failed.'),
        SandboxState.CANCELLED:(V.INTERNAL_ERROR,'Cancelled execution observation cannot pass.')}
    if o.state in failures:return failed(*failures[o.state])
    if type(o.exit_code) is not int or o.exit_signal is not None and (type(o.exit_signal) is not int or not 0<=o.exit_signal<=128):
        return failed(V.INTERNAL_ERROR,'Invalid process exit metadata.')
    if o.exit_code!=0 or o.exit_signal:return failed(V.RUNTIME_ERROR,'Python process exited unsuccessfully.')
    if len(o.stderr)>LIMITS['stderrBytes'] or len(o.stdout)>LIMITS['stdoutBytes']:
        return failed(V.RUNTIME_ERROR,'Program output limit exceeded.')
    try:output=parse_stdout(o.stdout)
    except InvalidProgramOutput:return failed(V.WRONG_ANSWER,'Invalid program output format.')
    # No raw stdout/stderr diagnostics, no student-supplied verdict, no truncation.
    return ExecutionResult(output=output,duration_ms=o.duration_ms,memory_kb=o.memory_kb)
