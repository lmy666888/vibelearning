"""Events v3: bounded structured facts only (no free text, no pointer trajectories, no answers)."""
import json, re
from pathlib import Path
from typing import Annotated, Literal, Union
from pydantic import Field, model_validator
from app.learning_sync.contracts import Strict, UUID_PATTERN
from .model import CONTRACT

ROOT = Path(__file__).resolve().parents[3]
LIMITS = CONTRACT['limits']
TAXONOMY = json.loads((ROOT / 'shared/catalog-taxonomy.json').read_text())
# One concept per available catalog entry. Legacy workspaces report their activityId, which equals the content id.
CONCEPTS = frozenset(c['id'] for c in TAXONOMY['content'] if c['availability'] == 'available')
CONTENT = {c['id']: c for c in TAXONOMY['content'] if c['availability'] == 'available'}
SUBJECTS = frozenset(s['id'] for s in TAXONOMY['subjects'])
LEGACY_CONCEPT = {c['activityId']: c['id'] for c in TAXONOMY['content'] if c.get('activityId') and c['availability'] == 'available'}
TOKEN = LIMITS['tokenPattern']
UUIDString = Annotated[str, Field(pattern=UUID_PATTERN)]
Token = Annotated[str, Field(pattern=TOKEN)]

def concept(value):
    if value not in CONCEPTS: raise ValueError('unknown_concept')
    return value

class StepCompleted(Strict):
    contentId: Token
    step: Annotated[int, Field(ge=0, le=LIMITS['stepMax'])]
    @model_validator(mode='after')
    def known(self): concept(self.contentId); return self

class PredictionMade(Strict):
    contentId: Token
    correct: bool
    attempts: Annotated[int, Field(ge=1, le=LIMITS['attemptsMax'])]
    @model_validator(mode='after')
    def known(self): concept(self.contentId); return self

class AnswerSubmitted(PredictionMade):
    hintUsed: bool

class CheckPassed(Strict):
    contentId: Token
    check: Token
    @model_validator(mode='after')
    def known(self): concept(self.contentId); return self

class TimeSegment(Strict):
    segmentId: UUIDString
    day: Annotated[str, Field(pattern=r'^\d{4}-\d{2}-\d{2}$')]
    contentId: Token | None
    subjectId: Token | None
    kind: Literal['interactive', 'experiment', 'practice', 'review']
    startedAt: Annotated[int, Field(ge=0)]
    activeMs: Annotated[int, Field(ge=1, le=LIMITS['segmentMaxMs'])]
    @model_validator(mode='after')
    def known(self):
        if self.contentId is not None: concept(self.contentId)
        if self.subjectId is not None and self.subjectId not in SUBJECTS: raise ValueError('unknown_subject')
        return self

PAYLOADS = {'step_completed': StepCompleted, 'prediction_made': PredictionMade, 'answer_submitted': AnswerSubmitted,
            'experiment_check_passed': CheckPassed, 'time_segment': TimeSegment}

class EventV3(Strict):
    id: UUIDString
    eventVersion: Literal[3]
    eventType: Literal['step_completed', 'prediction_made', 'answer_submitted', 'experiment_check_passed', 'time_segment']
    occurredAt: Annotated[int, Field(ge=0)]
    payload: dict
    @model_validator(mode='after')
    def typed(self):
        object.__setattr__(self, 'payload', PAYLOADS[self.eventType].model_validate(self.payload).model_dump())  # frozen model
        return self

class BatchV3(Strict):
    version: Literal[3]
    generation: Annotated[int, Field(ge=0)]
    events: Annotated[list[EventV3], Field(min_length=1, max_length=LIMITS['batch'])]
    @model_validator(mode='after')
    def unique(self):
        if len({e.id for e in self.events}) != len(self.events): raise ValueError('duplicate_event')
        return self

DATE = re.compile(r'^\d{4}-\d{2}-\d{2}$')
