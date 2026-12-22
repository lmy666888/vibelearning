"""Ephemeral local-demo grants. Never production authentication or reusable prompt tokens."""
import secrets
import threading
import time
from dataclasses import dataclass
from app.governance.assistant_contract import GatewayError,digest
@dataclass(frozen=True)
class Grant:
    identity:str
    payload_digest:str
    provider:str
    model:str
    expires:float
class ConsentStore:
    def __init__(self,clock=time.monotonic):self.clock=clock;self.lock=threading.Lock();self.grants={}
    def issue(self,identity,payload):
        if not identity:raise GatewayError('IDENTITY_REQUIRED',401)
        with self.lock:
            self.grants={k:v for k,v in self.grants.items() if v.expires>self.clock()}
            if len(self.grants)>=128:raise GatewayError('CONSENT_STORE_FULL',429)
            token=secrets.token_urlsafe(32)
            self.grants[token]=Grant(identity,digest(payload),payload.provider,payload.model,self.clock()+60)
            return token
    def consume(self,token,identity,payload):
        with self.lock:
            grant=self.grants.get(token)
            if not grant:raise GatewayError('CONSENT_INVALID')
            if grant.expires<=self.clock():self.grants.pop(token,None);raise GatewayError('CONSENT_EXPIRED')
            if not identity or grant.identity!=identity:raise GatewayError('CONSENT_IDENTITY_MISMATCH')
            if grant.provider!=payload.provider or grant.model!=payload.model or not secrets.compare_digest(grant.payload_digest,digest(payload)):raise GatewayError('CONSENT_PAYLOAD_MISMATCH')
            self.grants.pop(token)
    def clear(self):
        with self.lock:self.grants.clear()
