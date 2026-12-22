"""Report-only wire contracts. Existing grading and local evidence are not imported."""
import json
import time
from pathlib import Path
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, model_validator

CONTRACT=json.loads((Path(__file__).resolve().parents[3]/'shared/learning-sync-contract.json').read_text())
UUID_PATTERN=r'^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
class Strict(BaseModel):
    model_config=ConfigDict(extra='forbid',strict=True,frozen=True)
    @model_validator(mode='before')
    @classmethod
    def integer_version(cls,value):
        if isinstance(value,dict) and any(k in value and type(value[k]) is not int for k in ('version','eventVersion')):raise ValueError('invalid_version_type')
        return value
class Empty(Strict):pass
class SessionCreate(Strict):
    version:Literal[1]
    sessionId:str=Field(pattern=UUID_PATTERN)
    generation:int=Field(ge=0,le=1000000)
    topicId:str=Field(max_length=80)
    conceptId:str=Field(max_length=80)
    activityId:str=Field(max_length=80)
    @model_validator(mode='after')
    def scope(self):
        if not any(all(getattr(self,k)==s[k] for k in ('topicId','conceptId','activityId')) for s in CONTRACT['scopes']):raise ValueError('invalid_scope')
        return self
class Event(Strict):
    id:str=Field(pattern=UUID_PATTERN)
    idempotencyKey:str=Field(pattern=UUID_PATTERN)
    eventVersion:Literal[1]
    eventType:Literal['activity_opened','interaction_recorded','practice_attempted','completion_reported']
    occurredAt:int=Field(ge=0)
    payload:Empty
    @model_validator(mode='after')
    def timestamp(self):
        now=int(time.time()*1000)
        if not now-30*86400000<=self.occurredAt<=now+300000:raise ValueError('invalid_event_time')
        return self
class Batch(Strict):
    version:Literal[1]
    sessionId:str=Field(pattern=UUID_PATTERN)
    generation:int=Field(ge=0,le=1000000)
    expectedRevision:int=Field(ge=0,le=1000000)
    events:list[Event]=Field(min_length=1,max_length=20)
    @model_validator(mode='after')
    def distinct(self):
        if len({e.id for e in self.events})!=len(self.events) or len({e.idempotencyKey for e in self.events})!=len(self.events):raise ValueError('duplicate_batch_identity')
        return self
class Deletion(Strict):
    version:Literal[1]
    requestId:str=Field(pattern=UUID_PATTERN)
    expectedGeneration:int=Field(ge=0,le=1000000)
class Preferences(Strict):
    version:Literal[1]
    generation:int=Field(ge=0,le=1000000)
    language:Literal['en','zh-CN']
class Feedback(Strict):
    version:Literal[1]
    generation:int=Field(ge=0,le=1000000)
    id:str=Field(pattern=UUID_PATTERN)
    understanding:Literal['clear','mixed','unclear']
    confusing:Literal['none','graph','controls','explanation','practice']
    reuse:Literal['yes','maybe','no']
