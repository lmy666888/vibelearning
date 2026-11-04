"""Durable shared admission. No provider activation, network calls or environment switch.
Global control-row serialization makes limits atomic across independent processes/pools.
Unknown/cancelled usage retains reservations; expired leases release capacity, never money.
"""
import hashlib
from uuid import UUID
from datetime import datetime,timezone
from app.governance.assistant_contract import GatewayError
from app.learning_sync.service import SyncError

class PostgresBudgetLedger:
    def __init__(self,database):self.database=database
    def reserve(self,policy,user,key,model,price,input_tokens,output_tokens):
        if policy.enabled is not True:raise GatewayError('EXTERNAL_AI_DISABLED',503)
        if type(user) is not str or not 1<=len(user)<=128:raise GatewayError('IDENTITY_REQUIRED',401)
        try:UUID(key)
        except (ValueError,TypeError,AttributeError):raise GatewayError('INVALID_IDEMPOTENCY',422) from None
        limits=[policy.daily_micro_usd,policy.monthly_micro_usd,policy.requests,policy.user_minute,policy.user_daily,policy.user_concurrency,policy.global_concurrency]
        if any(type(v) is not int or v<=0 for v in limits) or policy.tools_allowed is not False or type(policy.max_input_tokens) is not int or not 1<=policy.max_input_tokens<=8192 or type(policy.max_output_tokens) is not int or not 1<=policy.max_output_tokens<=1024:raise GatewayError('INVALID_POLICY',503)
        if any(type(v) is not int or v<0 for v in (input_tokens,output_tokens)) or input_tokens>policy.max_input_tokens or output_tokens>policy.max_output_tokens:raise GatewayError('TOKEN_LIMIT',422)
        if price is None:raise GatewayError('PRICING_MISSING',503)
        cost=price.reserve_cost(model,input_tokens,output_tokens);owner=hashlib.sha256(user.encode()).hexdigest()
        try:
            with self.database.transaction() as db:
                control=db.execute('SELECT killed FROM ai_operations.control WHERE id=1 FOR UPDATE').fetchone()
                if not control or control['killed']:raise GatewayError('EXTERNAL_AI_DISABLED',503)
                # Database UTC is the authority, not each worker's clock.
                now=db.execute('SELECT now() AS t').fetchone()['t'].astimezone(timezone.utc)
                day=now.strftime('%Y-%m-%d');month=now.strftime('%Y-%m');minute=int(now.timestamp()//60)
                if db.execute('SELECT 1 FROM ai_operations.reservations WHERE user_key=%s AND request_id=%s',(owner,key)).fetchone():raise GatewayError('DUPLICATE_REQUEST',409)
                db.execute('UPDATE ai_operations.reservations SET active=false WHERE active AND lease_until<now()')
                active=db.execute('SELECT count(*) n,count(*) FILTER(WHERE user_key=%s) u FROM ai_operations.reservations WHERE active',(owner,)).fetchone()
                if active['n']>=policy.global_concurrency or active['u']>=policy.user_concurrency:raise GatewayError('CONCURRENCY_LIMIT',429)
                specs=[('cost:'+day,policy.daily_micro_usd,cost),('cost:'+month,policy.monthly_micro_usd,cost),('calls:'+day,policy.requests,1),('user:'+owner+':'+day,policy.user_daily,1),('minute:'+owner+':'+str(minute),policy.user_minute,1)]
                for bucket,limit,increment in specs:
                    used=db.execute('SELECT used FROM ai_operations.counters WHERE bucket=%s',(bucket,)).fetchone()
                    if (used['used'] if used else 0)+increment>limit:raise GatewayError('BUDGET_EXHAUSTED' if bucket.startswith('cost:') else 'RATE_LIMIT',429)
                for bucket,_,increment in specs:
                    db.execute('INSERT INTO ai_operations.counters VALUES(%s,%s) ON CONFLICT(bucket) DO UPDATE SET used=ai_operations.counters.used+excluded.used',(bucket,increment))
                db.execute("INSERT INTO ai_operations.reservations(user_key,request_id,day,month,reserved,lease_until) VALUES(%s,%s,%s,%s,%s,now()+interval '30 seconds')",(owner,key,day,month,cost))
                return {'reservedMicroUsd':cost,'requestId':key,'leaseSeconds':30}
        except SyncError:raise GatewayError('BUDGET_STORE_UNAVAILABLE',503) from None
    def reconcile(self,user,key,actual_cost=None):
        if actual_cost is not None and (type(actual_cost) is not int or actual_cost<0 or actual_cost>10**12):raise GatewayError('INVALID_USAGE',502)
        owner=hashlib.sha256(user.encode()).hexdigest()
        try:
            with self.database.transaction() as db:
                db.execute('SELECT killed FROM ai_operations.control WHERE id=1 FOR UPDATE')
                r=db.execute('SELECT * FROM ai_operations.reservations WHERE user_key=%s AND request_id=%s',(owner,key)).fetchone()
                if not r or r['settled'] is not None:return
                # Unknown usage is final at full reservation. Duplicate settlement cannot refund twice.
                actual=r['reserved'] if actual_cost is None else actual_cost
                if actual>r['reserved']:db.execute('UPDATE ai_operations.control SET killed=true WHERE id=1')
                for bucket in (r['day'],r['month']):
                    db.execute('UPDATE ai_operations.counters SET used=used+%s WHERE bucket=%s',(actual-r['reserved'],'cost:'+bucket))
                db.execute('UPDATE ai_operations.reservations SET active=false,settled=%s WHERE user_key=%s AND request_id=%s',(actual,owner,key))
        except SyncError:raise GatewayError('BUDGET_STORE_UNAVAILABLE',503) from None
