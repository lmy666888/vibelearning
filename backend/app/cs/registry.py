import json
from dataclasses import dataclass
from pathlib import Path
from types import MappingProxyType
from app.cs.models import CodingProblem
from app.cs.serialization import build_tree,integer,traversal

@dataclass(frozen=True)
class TestCase:
    input: tuple[int | None,...]
    expected: tuple[int,...]
    hidden: bool = False

ROOT=Path(__file__).resolve().parents[3]
PROBLEMS=MappingProxyType({p.id:p for p in [CodingProblem.model_validate(r) for r in json.loads((ROOT/'shared/cs/problems.json').read_text())]})
_PRIVATE=json.loads((Path(__file__).parent/'problems/hidden.json').read_text())

def validate_input(problem_id,values):
    if type(values) is not list or len(values)>64:raise ValueError('Use at most 64 input entries')
    if problem_id.startswith('tree-'):build_tree(values)
    else:
        for v in values:integer(v)
    return list(values)

def expected(problem_id,values):
    values=validate_input(problem_id,values)
    if problem_id=='reverse-linked-list':return values[::-1]
    if problem_id.startswith('tree-'):return traversal(build_tree(values),problem_id[5:])
    # Sorted is one valid heap; comparison accepts any heap with the same multiset.
    return sorted(values)

def problem(problem_id,version='1'):
    if problem_id not in PROBLEMS or version!='1':raise ValueError('Unknown problem or version')
    return PROBLEMS[problem_id].model_copy(deep=True)

def cases_for(problem_id,hidden=False,custom=()):
    p=problem(problem_id)
    cases=[TestCase(tuple(s.input),tuple(s.expected)) for s in p.examples]
    if hidden:cases += [TestCase(tuple(v),tuple(expected(problem_id,v)),True) for v in _PRIVATE[problem_id]]
    else:cases += [TestCase(tuple(validate_input(problem_id,v)),tuple(expected(problem_id,v))) for v in custom]
    return tuple(cases)
