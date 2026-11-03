from enum import StrEnum
from typing import Annotated, Literal
from pydantic import Field, StringConstraints, field_validator
from app.schemas.ai import StrictModel

ProblemVersion = Literal['1']
ProblemId = Literal['reverse-linked-list', 'tree-preorder', 'tree-inorder', 'tree-postorder', 'min-heap']
Integer = Annotated[int, Field(ge=-999, le=999)]
TestInput = Annotated[list[Integer | None], Field(max_length=64)]
Output = Annotated[list[Integer], Field(max_length=64)]

class JudgeVerdict(StrEnum):
    ACCEPTED='ACCEPTED'
    WRONG_ANSWER='WRONG_ANSWER'
    TIME_LIMIT_EXCEEDED='TIME_LIMIT_EXCEEDED'
    MEMORY_LIMIT_EXCEEDED='MEMORY_LIMIT_EXCEEDED'
    RUNTIME_ERROR='RUNTIME_ERROR'
    COMPILATION_ERROR='COMPILATION_ERROR'
    INVALID_SUBMISSION='INVALID_SUBMISSION'
    INTERNAL_ERROR='INTERNAL_ERROR'

class Sample(StrictModel):
    input: TestInput
    expected: Output

class CodingProblem(StrictModel):
    id: ProblemId
    version: ProblemVersion
    algorithmId: Literal['reverse-linked-list','binary-tree-traversal','min-heap']
    title: str
    difficulty: Literal['easy','medium']
    description: str
    signature: str
    supportedLanguages: list[Literal['python3']]
    starterCode: str
    constraints: str
    examples: list[Sample]

class CodeSubmission(StrictModel):
    problemId: ProblemId
    problemVersion: ProblemVersion
    language: Literal['python3']
    sourceCode: Annotated[str, StringConstraints(min_length=1,max_length=20000)]

    @field_validator('sourceCode')
    @classmethod
    def source_bound(cls, value):
        if not value.strip() or len(value.encode('utf-8'))>20000 or '\x00' in value:
            raise ValueError('Source must contain 1–20000 UTF-8 bytes without NUL')
        return value

class RunRequest(CodeSubmission):
    customTests: Annotated[list[TestInput], Field(max_length=3)] = Field(default_factory=list)

class TestCaseResult(StrictModel):
    caseIndex: int
    verdict: JudgeVerdict
    input: TestInput
    expected: Output
    actual: Output | None = None
    stdout: Annotated[str, Field(max_length=4096)] = ''
    diagnostic: Annotated[str, Field(max_length=1000)] = ''
    durationMs: Annotated[float, Field(ge=0,allow_inf_nan=False)] | None = None
    memoryKb: Annotated[int, Field(ge=0)] | None = None

class SubmissionResult(StrictModel):
    schemaVersion: Literal[1] = 1
    submissionId: str
    problemId: ProblemId
    problemVersion: ProblemVersion = '1'
    mode: Literal['run','submit']
    state: Literal['QUEUED','RUNNING','COMPLETED','CANCELLED']
    verdict: JudgeVerdict | None = None
    passed: int = 0
    total: int
    cases: list[TestCaseResult] = Field(default_factory=list)
    diagnostic: str = ''
    durationMs: float | None = None
