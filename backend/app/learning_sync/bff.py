"""Opaque sessions adapt the existing Principal/identity binding; no parallel identity source."""
import hmac
import secrets
from dataclasses import dataclass
from urllib.parse import urlencode
from uuid import uuid4
from cryptography.fernet import Fernet, InvalidToken
from fastapi import APIRouter, Request, HTTPException
from fastapi.responses import JSONResponse, RedirectResponse
from .identity import VerifiedIdentity, subject_hash
from .service import Principal, SyncError
from .oidc import ISSUER, AUTHORIZATION, sha, challenge
from .account_contracts import ACTIVITIES

@dataclass(frozen=True)
class SessionPrincipal(Principal):
    session_hash:str

def email_hash(email):
    if type(email) is not str or len(email)>254 or email.count('@')!=1 or not email.isascii():raise SyncError('admission_denied',403)
    return sha(email.strip().casefold())

class BFFIdentity:
    cookie='vl_session';login_cookie='vl_login'
    def __init__(self,database,provider,*,tenant,frontend_origin,backend_origin,encryption_key):
        self.database,self.provider,self.tenant=database,provider,tenant
        self.frontend_origin,self.backend_origin=frontend_origin,backend_origin
        self.cipher=Fernet(encryption_key);self.csrf_key=sha(encryption_key.decode() if isinstance(encryption_key,bytes) else encryption_key).encode()
        self.secure=backend_origin.startswith('https://') or frontend_origin.startswith('https://')
        if self.secure:self.cookie='__Host-vl_session';self.login_cookie='__Host-vl_login'
    def csrf(self,raw):return hmac.new(self.csrf_key,raw.encode(),'sha256').hexdigest()
    def cookie_set(self,response,name,value,max_age):
        response.set_cookie(name,value,max_age=max_age,httponly=True,secure=self.secure,samesite='lax',path='/',domain=None)
    def cookie_delete(self,response,name):
        response.delete_cookie(name,path='/',secure=self.secure,httponly=True,samesite='lax')
    def start(self,return_path):
        if return_path not in ('/','/?view=my-learning'):raise SyncError('invalid_return_target',400)
        self.provider.refresh()
        state,nonce,verifier,browser=(secrets.token_urlsafe(32) for _ in range(4))
        with self.database.transaction() as db:
            db.execute('DELETE FROM login_transactions WHERE expires_at<now()')
            if db.execute('SELECT count(*) n FROM login_transactions').fetchone()['n']>=1000:raise SyncError('login_capacity',429)
            db.execute('''INSERT INTO login_transactions(state_hash,browser_hash,nonce_hash,verifier_encrypted,return_path,expires_at)
             VALUES(%s,%s,%s,%s,%s,now()+interval '5 minutes')''',(sha(state),sha(browser),sha(nonce),self.cipher.encrypt(verifier.encode()).decode(),return_path))
        response=RedirectResponse(AUTHORIZATION+'?'+urlencode(dict(client_id=self.provider.client_id,redirect_uri=self.provider.redirect_uri,response_type='code',scope='openid email profile',state=state,nonce=nonce,code_challenge=challenge(verifier),code_challenge_method='S256')),302)
        self.cookie_set(response,self.login_cookie,browser,300);return response
    def callback(self,state,code,browser,old_session):
        if not state or len(state)>200 or not code or len(code)>4096 or not browser:raise SyncError('invalid_login_transaction',401)
        with self.database.transaction() as db:
            row=db.execute('DELETE FROM login_transactions WHERE state_hash=%s AND browser_hash=%s AND expires_at>now() RETURNING nonce_hash,verifier_encrypted,return_path',(sha(state),sha(browser))).fetchone()
        if not row:raise SyncError('invalid_login_transaction',401)
        try:verifier=self.cipher.decrypt(row['verifier_encrypted'].encode()).decode()
        except InvalidToken:raise SyncError('invalid_login_transaction',401) from None
        claims=self.provider.exchange(code,verifier,row['nonce_hash'])
        eh=email_hash(claims['email']);sub=subject_hash(ISSUER,claims['sub']);raw=secrets.token_urlsafe(32)
        with self.database.transaction() as db:
            # Serializes all admissions, including repeated callbacks, in the single beta tenant.
            db.execute('SELECT pg_advisory_xact_lock(520052)')
            invite=db.execute('SELECT id,tenant_id,user_id,subject_hash FROM invitations WHERE email_hash=%s AND tenant_id=%s AND revoked_at IS NULL AND expires_at>now()',(eh,self.tenant)).fetchone()
            if not invite or invite['subject_hash'] not in (None,sub):raise SyncError('admission_denied',403)
            binding=db.execute('SELECT tenant_id,user_id FROM identity_bindings WHERE subject_hash=%s',(sub,)).fetchone()
            if binding and str(binding['tenant_id'])!=self.tenant:raise SyncError('admission_denied',403)
            user_id=str(binding['user_id']) if binding else str(invite['user_id'] or uuid4())
            p=Principal(self.tenant,user_id)
            db.execute("SELECT set_config('app.tenant_id',%s,true),set_config('app.user_id',%s,true)",(p.tenant_id,p.user_id))
            if not binding:
                db.execute('INSERT INTO users(tenant_id,id) VALUES(%s,%s)',(p.tenant_id,p.user_id))
                db.execute('INSERT INTO identity_bindings(subject_hash,tenant_id,user_id) VALUES(%s,%s,%s)',(sub,p.tenant_id,p.user_id))
            user=db.execute('SELECT generation,status FROM users WHERE tenant_id=%s AND id=%s FOR UPDATE',(p.tenant_id,p.user_id)).fetchone()
            if not user or user['status']!='active':raise SyncError('admission_denied',403)
            admitted=db.execute('SELECT id FROM invitations WHERE id=%s AND revoked_at IS NULL AND expires_at>now() FOR UPDATE',(invite['id'],)).fetchone()
            if not admitted:raise SyncError('admission_denied',403)
            db.execute('UPDATE invitations SET accepted_at=coalesce(accepted_at,now()),user_id=%s,subject_hash=%s WHERE id=%s',(p.user_id,sub,invite['id']))
            if old_session:db.execute('DELETE FROM app_sessions WHERE token_hash=%s',(sha(old_session),))
            db.execute('DELETE FROM app_sessions WHERE expires_at<now()')
            db.execute('''INSERT INTO app_sessions(token_hash,tenant_id,user_id,invitation_id,generation,expires_at)
              VALUES(%s,%s,%s,%s,%s,now()+interval '8 hours')''',(sha(raw),p.tenant_id,p.user_id,invite['id'],user['generation']))
        response=RedirectResponse(self.frontend_origin+row['return_path'],303)
        self.cookie_set(response,self.cookie,raw,28800);self.cookie_delete(response,self.login_cookie);return response
    def authenticate_request(self,request):
        raw=request.cookies.get(self.cookie,'')
        if not 20<=len(raw)<=100:raise SyncError('authentication_required',401)
        if request.method not in ('GET','HEAD','OPTIONS'):
            if request.headers.get('origin')!=self.frontend_origin or not hmac.compare_digest(request.headers.get('x-csrf-token',''),self.csrf(raw)):raise SyncError('csrf_rejected',403)
        with self.database.transaction() as db:
            row=db.execute('''SELECT s.tenant_id,s.user_id,s.generation,extract(epoch FROM s.expires_at)::bigint expires FROM app_sessions s JOIN invitations i ON i.id=s.invitation_id
             WHERE s.token_hash=%s AND s.expires_at>now() AND i.revoked_at IS NULL AND i.expires_at>now()''',(sha(raw),)).fetchone()
        if not row:raise SyncError('session_expired',401)
        p=SessionPrincipal(str(row['tenant_id']),str(row['user_id']),sha(raw))
        with self.database.transaction(p) as db:
            user=db.execute('SELECT generation,status FROM users WHERE tenant_id=%s AND id=%s',(p.tenant_id,p.user_id)).fetchone()
            if not user or user['status']!='active' or user['generation']!=row['generation']:raise SyncError('session_expired',401)
        return VerifiedIdentity(p,sha(raw),row['expires'],row['generation'])
    def signout(self,identity):
        with self.database.transaction(identity.principal) as db:db.execute('DELETE FROM app_sessions WHERE token_hash=%s',(identity.jti,))
    def delete_account(self,identity,body,learning):
        from .identity import IdentityService
        return IdentityService.delete_account(self,identity,body,learning)
    def close(self):self.provider.close()

router=APIRouter(prefix='/auth',tags=['account'])
def identity(request):
    runtime=getattr(request.app.state,'learning_runtime',None)
    if not runtime or not isinstance(runtime.identity,BFFIdentity):raise SyncError('authentication_unavailable',503)
    return runtime.identity

def safe(call):
    try:return call()
    except SyncError as e:raise HTTPException(e.status,detail={'code':e.code}) from None

@router.get('/google/start')
def start(request:Request,return_to:str='/'):
    return safe(lambda:identity(request).start(return_to))
@router.get('/google/callback')
def callback(request:Request,state:str='',code:str=''):
    # Generic redirected outcome contains no Google error/token/email/code.
    try:
        i=identity(request);return i.callback(state,code,request.cookies.get(i.login_cookie,''),request.cookies.get(i.cookie,''))
    except SyncError as exc:
        i=getattr(getattr(request.app.state,'learning_runtime',None),'identity',None)
        if not isinstance(i,BFFIdentity):raise HTTPException(503,detail={'code':'authentication_unavailable'}) from None
        response=RedirectResponse(i.frontend_origin+('/?auth=unavailable' if exc.status in (429,503) else '/?auth=denied'),303);i.cookie_delete(response,i.login_cookie);return response
@router.get('/me')
@router.get('/csrf')
def me(request:Request):
    def run():
        i=identity(request);who=i.authenticate_request(request)
        return dict(state='authenticated',accountId=who.principal.tenant_id+'/'+who.principal.user_id,generation=who.generation,expiresAt=who.expires,csrfToken=i.csrf(request.cookies[i.cookie]),supportedActivities=list(ACTIVITIES))
    response=JSONResponse(safe(run));response.headers['Cache-Control']='no-store';return response
@router.post('/logout')
def logout(request:Request):
    def run():
        i=identity(request);i.signout(i.authenticate_request(request));response=JSONResponse({'signedOut':True});i.cookie_delete(response,i.cookie);return response
    return safe(run)
