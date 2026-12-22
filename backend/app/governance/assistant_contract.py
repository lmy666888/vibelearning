"""Strict security projection of the existing platform registry; not a knowledge engine."""
import hashlib
import json
import math
from pathlib import Path
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

POLICY = json.loads((Path(__file__).resolve().parents[3] / 'shared/assistant-policy.json').read_text())
class GatewayError(Exception):
    def __init__(self, code, status=403):
        self.code, self.status = code, status
        super().__init__(code)

class Strict(BaseModel):
    model_config = ConfigDict(extra='forbid', strict=True, frozen=True, allow_inf_nan=False)

class ExternalPayload(Strict):
    version: Literal[1]
    provider: Literal['gemini','local-development-mock']
    model: Literal['gemini-2.5-flash-lite','synthetic-v1']
    question: str = Field(min_length=1, max_length=2000)
    labId: Literal['math','physics','cs']
    topicId: str = Field(max_length=80)
    conceptIds: tuple[str,...] = Field(min_length=1,max_length=1)
    locale: Literal['en','zh-CN']
    parameters: dict[str, int|float|str|bool] = Field(max_length=12)
    @field_validator('version',mode='before')
    @classmethod
    def version_type(cls,value):
        if type(value) is not int:raise ValueError('invalid_version')
        return value
    @field_validator('question')
    @classmethod
    def text(cls, value):
        try: value.encode('utf-8')
        except UnicodeError: raise ValueError('invalid_encoding') from None
        if not value.strip(): raise ValueError('empty_question')
        return value
    @model_validator(mode='after')
    def context(self):
        if (self.provider,self.model) not in {('gemini','gemini-2.5-flash-lite'),('local-development-mock','synthetic-v1')}:raise ValueError('invalid_provider_model')
        topic=POLICY['topics'].get(self.topicId)
        if not topic or topic['lab']!=self.labId or self.conceptIds!=(topic['concept'],):raise ValueError('invalid_context')
        if set(self.parameters)-set(POLICY['parameters'][self.labId]):raise ValueError('unknown_parameter')
        for k,v in self.parameters.items():
            if k in {'family','algorithmId'}:
                allowed=['constant','linear','quadratic','cubic','sin','cos','exp','log','absolute','reciprocal','removable','jump'] if k=='family' else ['reverse-linked-list']
                if type(v) is not str or v not in allowed:raise ValueError('invalid_parameter')
            elif type(v) not in {int,float} or not math.isfinite(v) or abs(v)>1e9:raise ValueError('invalid_parameter')
            if k=='mass' and v<=0:raise ValueError('invalid_parameter')
            if k in {'stepIndex','nodeCount','subdivisions'} and (type(v) is not int or v<0):raise ValueError('invalid_parameter')
        if len(canonical(self).encode())>8192:raise ValueError('payload_too_large')
        return self

def canonical(payload):
    # Digest exactly the validated JSON data; no string interpolation or provider URL from input.
    return json.dumps(payload.model_dump(mode='json'),ensure_ascii=False,sort_keys=True,separators=(',',':'),allow_nan=False)
def digest(payload):return hashlib.sha256(canonical(payload).encode()).hexdigest()
def parse_payload(raw):
    if not isinstance(raw,dict):raise GatewayError('INVALID_REQUEST',422)
    # JSON arrays become tuples only in JSON validation; other coercions stay forbidden.
    try:return ExternalPayload.model_validate_json(json.dumps(raw,allow_nan=False))
    except (ValueError,TypeError,UnicodeError):raise GatewayError('INVALID_REQUEST',422) from None

class Usage(Strict):
    inputTokens:int=Field(ge=0,le=8192)
    outputTokens:int=Field(ge=0,le=1024)
    estimatedMicroUsd:int=Field(ge=0,le=1000000)
class Output(Strict):
    explanation:str=Field(min_length=1,max_length=6000)
    suggestedConcepts:tuple[str,...]=Field(max_length=5)
    followUpQuestion:str|None=Field(default=None,max_length=500)
    resourceIds:tuple[str,...]=Field(max_length=4)
    provider:Literal['gemini','test-only-mock','local-development-mock']
    model:str=Field(min_length=1,max_length=80)
    limitations:tuple[str,...]=Field(min_length=1,max_length=5)
    usage:Usage
    @model_validator(mode='after')
    def bounded(self):
        values=[self.explanation,self.model,*self.limitations]+([self.followUpQuestion] if self.followUpQuestion else [])
        if any(len(v)>6000 or not v.strip() for v in values):raise ValueError('invalid_output')
        try:
            encoded=self.model_dump_json().encode('utf-8')
            for v in values:v.encode('utf-8')
        except UnicodeError:raise ValueError('invalid_encoding') from None
        if len(encoded)>12000:raise ValueError('output_too_large')
        return self

def validate_output(raw,payload,provider='gemini'):
    try:
        result=Output.model_validate_json(json.dumps(raw,allow_nan=False))
        topic=POLICY['topics'][payload.topicId]
        if len(set(result.suggestedConcepts))!=len(result.suggestedConcepts) or len(set(result.resourceIds))!=len(result.resourceIds) or result.provider!=provider or result.model!=payload.model or set(result.suggestedConcepts)-set(payload.conceptIds) or set(result.resourceIds)-set(topic['resources']):raise ValueError()
        # Text remains untrusted React text, never HTML or tool authorization.
        return result
    except (ValueError,TypeError,UnicodeError):raise GatewayError('INVALID_PROVIDER_OUTPUT',502) from None
