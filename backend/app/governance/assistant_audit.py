"""Bounded, process-local metadata only; no public read endpoint or prompt/digest storage."""
import secrets
import threading
import time
from collections import deque
from dataclasses import dataclass
@dataclass(frozen=True)
class AuditEvent:
    request_id:str
    timestamp:float
    provider:str
    model:str
    outcome:str
    consent_verified:bool
    latency_ms:int=0
    input_tokens:int=0
    output_tokens:int=0
    estimated_micro_usd:int=0
    synthetic:bool=False
class AuditWriter:
    def __init__(self):self.events=deque(maxlen=256);self.lock=threading.Lock()
    def write(self,outcome,verified=False,latency_ms=0,*,mock=False,request_id=None):
        allowed={'PROVIDER_DISABLED','CONSENT_ISSUED','CONSENT_INVALID','POLICY_REJECTED','INVALID_REQUEST','MOCK_SUCCESS','MOCK_TIMEOUT','MOCK_CANCELLED','MOCK_REJECTED'}
        with self.lock:
            now=time.time()
            while self.events and self.events[0].timestamp<now-86400:self.events.popleft()
            self.events.append(AuditEvent(request_id or secrets.token_hex(16),now,'local-development-mock' if mock else 'gemini','synthetic-v1' if mock else 'gemini-2.5-flash-lite',outcome if outcome in allowed else 'POLICY_REJECTED',verified,latency_ms,synthetic=mock))
    def clear(self):
        with self.lock:self.events.clear()
