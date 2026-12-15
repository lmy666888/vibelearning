"""Trusted Google metadata only. No caller-chosen URL, token persistence or refresh scope."""
import base64
import hashlib
import time
import httpx
import jwt
from .identity import TokenVerifier
from .service import SyncError
ISSUER='https://accounts.google.com'
DISCOVERY=ISSUER+'/.well-known/openid-configuration'
AUTHORIZATION=ISSUER+'/o/oauth2/v2/auth'
TOKEN='https://oauth2.googleapis.com/token'
JWKS='https://www.googleapis.com/oauth2/v3/certs'
def sha(value):return hashlib.sha256(value.encode()).hexdigest()
def challenge(value):return base64.urlsafe_b64encode(hashlib.sha256(value.encode()).digest()).rstrip(b'=').decode()

class GoogleOIDC:
    def __init__(self,client_id,client_secret,redirect_uri,transport=None):
        self.client_id,self.client_secret,self.redirect_uri=client_id,client_secret,redirect_uri
        self.http=httpx.Client(timeout=8,follow_redirects=False,trust_env=False,transport=transport)
        self.verifier=None;self.valid_until=0;self.last_refresh=0
    def request(self,method,url,**kwargs):
        try:
            with self.http.stream(method,url,**kwargs) as r:
                if url==TOKEN and r.status_code in (400,401,403):raise SyncError('invalid_authorization_code',401)
                r.raise_for_status();parts=bytearray()
                for chunk in r.iter_bytes():
                    parts.extend(chunk)
                    if len(parts)>65536:raise ValueError()
                import json
                result=json.loads(parts,parse_constant=lambda _:(_ for _ in ()).throw(ValueError()))
                if type(result) is not dict:raise ValueError()
                return result
        except (httpx.HTTPError,ValueError):raise SyncError('identity_provider_unavailable',503) from None
    def refresh(self,force=False):
        now=time.monotonic()
        if self.verifier and now<self.valid_until and not force:return
        if force and now-self.last_refresh<2:raise SyncError('invalid_identity',401)
        meta=self.request('GET',DISCOVERY)
        if any(meta.get(k)!=v for k,v in [('issuer',ISSUER),('authorization_endpoint',AUTHORIZATION),('token_endpoint',TOKEN),('jwks_uri',JWKS)]):raise SyncError('untrusted_oidc_metadata',503)
        try:self.verifier=TokenVerifier(ISSUER,self.client_id,self.request('GET',JWKS))
        except (ValueError,jwt.PyJWTError,TypeError,KeyError):raise SyncError('invalid_provider_keys',503) from None
        self.valid_until=now+300;self.last_refresh=now
    def exchange(self,code,verifier,nonce_hash):
        data=self.request('POST',TOKEN,data={'grant_type':'authorization_code','code':code,'client_id':self.client_id,'client_secret':self.client_secret,'redirect_uri':self.redirect_uri,'code_verifier':verifier})
        token=data.get('id_token')
        self.refresh()
        try:
            if not isinstance(token,str) or len(token)>16384:raise ValueError()
            header=jwt.get_unverified_header(token)
            if header.get('kid') not in self.verifier.keys:self.refresh(force=True)
            if set(header)-{'alg','kid','typ'} or header.get('alg')!='RS256' or header.get('typ','JWT')!='JWT':raise ValueError()
            c=jwt.decode(token,self.verifier.keys[header['kid']],algorithms=['RS256'],issuer=ISSUER,audience=self.client_id,
              options={'require':['iss','aud','sub','exp','iat','nonce','email','email_verified'],'strict_aud':True},leeway=5)
            if any(type(c[k]) is not int for k in ('exp','iat')) or not 0<c['exp']-c['iat']<=7200:raise ValueError()
            if type(c['sub']) is not str or not 1<=len(c['sub'])<=200 or type(c['nonce']) is not str or sha(c['nonce'])!=nonce_hash or c['email_verified'] is not True:raise ValueError()
            return c
        except (jwt.PyJWTError,ValueError,KeyError,TypeError):raise SyncError('invalid_identity',401) from None
    def close(self):self.http.close()
