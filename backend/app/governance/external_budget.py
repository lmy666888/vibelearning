"""Fail-closed policy and single-process reference ledger, exercised only by offline tests.
Multi-worker public use requires an independently reviewed atomic shared store.
"""
import math
import threading
import time
from dataclasses import dataclass
from datetime import datetime,timezone
from app.governance.assistant_contract import GatewayError
@dataclass(frozen=True)
class ExternalPolicy:
    enabled:bool=False
    daily_micro_usd:int=0
    monthly_micro_usd:int=0
    requests:int=0
    user_minute:int=0
    user_daily:int=0
    user_concurrency:int=0
    global_concurrency:int=0
    tools_allowed:bool=False
    max_input_tokens:int=8192
    max_output_tokens:int=1024
@dataclass(frozen=True)
class Price:
    model:str
    input_micro_per_million:int
    output_micro_per_million:int
    verified:bool=False
    def reserve_cost(self,model,input_tokens,output_tokens):
        if self.verified is not True or self.model!=model or any(type(v) is not int or v<0 for v in [self.input_micro_per_million,self.output_micro_per_million,input_tokens,output_tokens]):raise GatewayError('PRICING_MISSING',503)
        return math.ceil((input_tokens*self.input_micro_per_million+output_tokens*self.output_micro_per_million)/1000000)
@dataclass(frozen=True)
class Reservation:
    user:str
    day:str
    month:str
    cost:int
class ExternalBudgetLedger:
    def __init__(self,clock=time.time):
        self.lock=threading.Lock();self.clock=clock;self.available=True;self.killed=False;self.inflight={};self.seen=set();self.costs={};self.counts={}
    def reserve(self,policy,user,key,model,price,input_tokens,output_tokens):
        with self.lock:
            if not self.available:raise GatewayError('BUDGET_STORE_UNAVAILABLE',503)
            if self.killed or policy.enabled is not True:raise GatewayError('EXTERNAL_AI_DISABLED',503)
            if not isinstance(user,str) or not 1<=len(user)<=128:raise GatewayError('IDENTITY_REQUIRED',401)
            if not isinstance(key,str) or not key or len(key)>80 or len(self.seen)>=4096:raise GatewayError('INVALID_IDEMPOTENCY',422)
            if (user,key) in self.seen:raise GatewayError('DUPLICATE_REQUEST',409)
            values=[policy.daily_micro_usd,policy.monthly_micro_usd,policy.requests,policy.user_minute,policy.user_daily,policy.user_concurrency,policy.global_concurrency]
            if any(type(v) is not int or v<=0 for v in values) or policy.tools_allowed is not False or type(policy.max_input_tokens) is not int or not 1<=policy.max_input_tokens<=8192 or type(policy.max_output_tokens) is not int or not 1<=policy.max_output_tokens<=1024:raise GatewayError('INVALID_POLICY',503)
            if any(type(v) is not int or v<0 for v in [input_tokens,output_tokens]) or input_tokens>policy.max_input_tokens or output_tokens>policy.max_output_tokens:raise GatewayError('TOKEN_LIMIT',422)
            if price is None:raise GatewayError('PRICING_MISSING',503)
            cost=price.reserve_cost(model,input_tokens,output_tokens)
            dt=datetime.fromtimestamp(self.clock(),timezone.utc);day=dt.strftime('%Y-%m-%d');month=dt.strftime('%Y-%m');minute=int(self.clock()//60)
            if len(self.inflight)>=policy.global_concurrency or sum(r.user==user for r in self.inflight.values())>=policy.user_concurrency:raise GatewayError('CONCURRENCY_LIMIT',429)
            specs=[(('global',day),policy.requests),(('user',user,day),policy.user_daily),(('minute',user,minute),policy.user_minute)]
            if any(self.counts.get(k,0)>=limit for k,limit in specs):raise GatewayError('RATE_LIMIT',429)
            if self.costs.get(day,0)+cost>policy.daily_micro_usd or self.costs.get(month,0)+cost>policy.monthly_micro_usd:raise GatewayError('BUDGET_EXHAUSTED',429)
            self.costs[day]=self.costs.get(day,0)+cost;self.costs[month]=self.costs.get(month,0)+cost
            for k,_ in specs:self.counts[k]=self.counts.get(k,0)+1
            self.seen.add((user,key));self.inflight[(user,key)]=Reservation(user,day,month,cost)
            return self.inflight[(user,key)]
    def reconcile(self,user,key,actual_cost=None):
        with self.lock:
            r=self.inflight.get((user,key))
            if not r:return
            # Cancellation/timeouts/unknown usage retain the entire reservation, never zero-charge assumptions.
            if actual_cost is not None and (type(actual_cost) is not int or actual_cost<0):raise GatewayError('INVALID_USAGE',502)
            if actual_cost is not None:
                if actual_cost>r.cost:self.killed=True
                for bucket in (r.day,r.month):self.costs[bucket]+=actual_cost-r.cost
            self.inflight.pop((user,key),None)

class MockAdmission:
    """Separate local-development limits. Never raises the external budget above zero."""
    def __init__(self):
        self.lock=threading.Lock();self.available=True;self.counts={};self.active=set();self.seen=set()
    def reserve(self,identity,key):
        with self.lock:
            if not self.available:raise GatewayError('MOCK_LIMIT_STORE_UNAVAILABLE',503)
            if (identity,key) in self.seen:raise GatewayError('DUPLICATE_REQUEST',409)
            if len(self.seen)>=512 or self.counts.get(identity,0)>=20:raise GatewayError('MOCK_RATE_LIMIT',429)
            if len(self.active)>=2 or any(user==identity for user,_ in self.active):raise GatewayError('MOCK_BUSY',429)
            self.seen.add((identity,key));self.active.add((identity,key));self.counts[identity]=self.counts.get(identity,0)+1
    def release(self,identity,key):
        with self.lock:self.active.discard((identity,key))
