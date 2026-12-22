"""Versioned, bounded M5.2 facts; checkpoints contain model inputs, never code/tokens."""
import json
import math
from pathlib import Path
from typing import Literal, Annotated
from pydantic import Field, model_validator
from .contracts import Strict, UUID_PATTERN
UUIDString=Annotated[str,Field(pattern=UUID_PATTERN)]

CATALOG=json.loads((Path(__file__).resolve().parents[3]/'shared/learning-sync-v2.json').read_text())
ACTIVITIES=CATALOG['activities']

class SessionV2(Strict):
    version:Literal[2]
    sessionId:UUIDString
    generation:Annotated[int,Field(ge=0)]
    activityId:Annotated[str,Field(max_length=80)]
    contentRevision:Literal['1']
    assessmentRevision:Literal['1']
    @model_validator(mode='after')
    def scope(self):
        if self.activityId not in ACTIVITIES:raise ValueError('unsupported_activity')
        return self

class Payload(Strict):
    stage:Annotated[int,Field(ge=0,le=6)]|None=None
    answer:Annotated[float,Field(ge=-1e9,le=1e9,allow_inf_nan=False)]|None=None
    checkpoint:dict|None=None


def checkpoint(activity,value):
    if type(value) is not dict or len(json.dumps(value,allow_nan=False))>4096:raise ValueError('checkpoint_shape')
    def number(v,lo,hi):
        if type(v) not in (int,float) or not math.isfinite(v) or not lo<=v<=hi:raise ValueError('checkpoint_number')
        return v
    if activity=='ml-attention':
        if set(value)!={'q','k','v','causal','row'} or type(value['causal']) is not bool or type(value['row']) is not int or value['row'] not in (0,1):raise ValueError('attention_checkpoint')
        for key in ('q','k','v'):
            if type(value[key]) is not list or len(value[key])!=4:raise ValueError('matrix_shape')
            for x in value[key]:number(x,-5,5)
    elif activity=='reverse-linked-list':
        if set(value)!={'values','step'} or type(value['values']) is not list or not 0<=len(value['values'])<=12 or type(value['step']) is not int or not 0<=value['step']<=5*len(value['values'])+3:raise ValueError('trace_checkpoint')
        for x in value['values']:
            number(x,-999,999)
            if type(x) is not int:raise ValueError('trace_integer')
    elif activity=='math-derivatives':
        if set(value)!={'model','a','h','probe'} or type(value['model']) is not dict:raise ValueError('math_checkpoint')
        m=value['model']
        if set(m)!={'family','amplitude','scale','shift','offset'} or m['family'] not in ('constant','linear','quadratic','cubic','sin','cos','exp','log','absolute','reciprocal','removable','jump'):raise ValueError('function_model')
        number(m['amplitude'],-10,10);number(m['scale'],-5,5)
        if 0<abs(m['scale'])<.05:raise ValueError('function_scale')
        for k in ('shift','offset'):number(m[k],-10,10)
        for k in ('a','probe'):number(value[k],-20,20)
        number(value['h'],-2,2)
    elif activity=='uniform-electric-field':
        from ..schemas.ai import Parameters
        from ..services.physics.actions import check_parameters
        if set(value)!={'parameters'}:raise ValueError('physics_checkpoint')
        params=Parameters.model_validate(value['parameters'])
        check_parameters(params)
    return value


def expected_answer(activity,cp,practice=False):
    if activity=='ml-attention':
        q,k,v=(cp[x] for x in ('q','k','v'));row=cp['row']
        scores=[sum(q[row*2+i]*k[j*2+i] for i in (0,1))/math.sqrt(2) for j in (0,1)]
        if cp['causal'] and row==0:scores[1]=-math.inf
        ex=[math.exp(x-max(scores)) for x in scores];weights=[x/sum(ex) for x in ex]
        return sum(weights[j]*v[j*2] for j in (0,1)) if practice else weights[0]
    if activity=='uniform-electric-field':
        p=cp['parameters'];return (2 if practice else 1)*p['charge']*p['field']['y']/p['mass']
    if activity=='reverse-linked-list':return cp['values'][0 if practice else -1] if cp['values'] else 0
    if practice:return 2.01
    m=cp['model'];a=cp['a'];h=cp['h']
    if abs(h)<1e-7:raise ValueError('undefined_secant')
    def value(x):
        u=m['scale']*(x-m['shift']);f=m['family']
        if (f=='log' and u<=0) or (f=='reciprocal' and u==0) or (f=='removable' and u==1):raise ValueError('undefined_domain')
        v={'constant':lambda:1,'linear':lambda:u,'quadratic':lambda:u*u,'cubic':lambda:u**3,'sin':lambda:math.sin(u),'cos':lambda:math.cos(u),'exp':lambda:math.exp(u),'log':lambda:math.log(u),'absolute':lambda:abs(u),'reciprocal':lambda:1/u,'removable':lambda:u+1,'jump':lambda:1 if u>0 else -1 if u<0 else 0}[f]()
        return m['amplitude']*v+m['offset']
    result=(value(a+h)-value(a))/h
    if not math.isfinite(result) or abs(result)>1e9:raise ValueError('unsupported_secant')
    return result

class EventV2(Strict):
    id:UUIDString
    idempotencyKey:UUIDString
    eventVersion:Literal[2]
    eventType:Literal['lesson_started','stage_completed','prediction_submitted','practice_submitted','exploration_observed','lesson_completed','learning_session_ended']
    occurredAt:Annotated[int,Field(ge=0)]
    payload:Payload
    @model_validator(mode='after')
    def shape(self):
        from time import time
        if not (time()-86400*30)*1000<=self.occurredAt<=(time()+300)*1000:raise ValueError('event_time')
        p=self.payload
        expected={'stage'} if self.eventType=='stage_completed' else {'answer','checkpoint'} if self.eventType in ('prediction_submitted','practice_submitted') else {'checkpoint'} if self.eventType in ('lesson_started','exploration_observed') else set()
        if p.model_fields_set!=expected or any(getattr(p,k) is None for k in expected):raise ValueError('event_payload_shape')
        return self

class BatchV2(Strict):
    version:Literal[2]
    sessionId:UUIDString
    generation:Annotated[int,Field(ge=0)]
    expectedRevision:Annotated[int,Field(ge=0)]
    progressRevision:Annotated[int,Field(ge=0)]
    events:Annotated[list[EventV2],Field(min_length=1,max_length=10)]
    @model_validator(mode='after')
    def unique(self):
        if len({e.id for e in self.events})!=len(self.events) or len({e.idempotencyKey for e in self.events})!=len(self.events):raise ValueError('duplicate_event')
        return self
