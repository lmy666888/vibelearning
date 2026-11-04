"""OIDC resource-server boundary using PyJWT, not a password or token issuer.
Trusted JWKS are injected by the operator; request headers never choose issuer, keys or URLs.
"""
import hashlib
import time
from dataclasses import dataclass
import jwt
from .service import Principal,SyncError

def subject_hash(issuer,subject):return hashlib.sha256((issuer+'\0'+subject).encode()).hexdigest()
def token_hash(jti):return hashlib.sha256(jti.encode()).hexdigest()

@dataclass(frozen=True)
class VerifiedIdentity:
    principal:Principal
    jti:str
    expires:int
    generation:int

class TokenVerifier:
    def __init__(self,issuer,audience,jwks):
        if not issuer.startswith('https://') or len(issuer)>200 or not 1<=len(audience)<=120:raise ValueError('invalid_oidc_configuration')
        keys=jwt.PyJWKSet.from_dict(jwks).keys
        if not 1<=len(keys)<=8:raise ValueError('invalid_jwks')
        self.keys={}
        for key in keys:
            if key.algorithm_name!='RS256' or key.key_type!='RSA' or key.public_key_use not in (None,'sig') or key.key.key_size<2048 or not key.key_id or key.key_id in self.keys:raise ValueError('invalid_jwks')
            self.keys[key.key_id]=key.key
        self.issuer,self.audience=issuer,audience
    def claims(self,token):
        try:
            if type(token) is not str or not 1<=len(token)<=8192:raise ValueError()
            header=jwt.get_unverified_header(token)
            if set(header)-{'alg','typ','kid'} or header.get('alg')!='RS256' or header.get('typ')!='JWT' or header.get('kid') not in self.keys:raise ValueError()
            claims=jwt.decode(token,self.keys[header['kid']],algorithms=['RS256'],issuer=self.issuer,audience=self.audience,leeway=5,
              options={'require':['iss','aud','sub','exp','iat','nbf','jti'],'strict_aud':True})
            if any(type(claims[k]) is not int for k in ('exp','iat','nbf')) or not 0<claims['exp']-claims['iat']<=900 or claims['nbf']<claims['iat']-5:raise ValueError()
            if any(type(claims[k]) is not str or not 1<=len(claims[k])<=200 for k in ('sub','jti')):raise ValueError()
            return claims
        except (jwt.PyJWTError,ValueError,TypeError,KeyError):raise SyncError('invalid_or_expired_token',401) from None

class IdentityService:
    def __init__(self,database,verifier):self.database,self.verifier=database,verifier
    def authenticate(self,authorization):
        if not authorization.startswith('Bearer ') or authorization.count(' ')!=1:raise SyncError('authentication_required',401)
        c=self.verifier.claims(authorization[7:])
        with self.database.transaction() as db:
            binding=db.execute('SELECT tenant_id,user_id FROM identity_bindings WHERE subject_hash=%s',(subject_hash(self.verifier.issuer,c['sub']),)).fetchone()
            if not binding:raise SyncError('identity_not_admitted',403)
        p=Principal(str(binding['tenant_id']),str(binding['user_id']))
        with self.database.transaction(p) as db:
            user=db.execute('SELECT status,generation FROM users WHERE tenant_id=%s AND id=%s',(p.tenant_id,p.user_id)).fetchone()
            revoked=db.execute('SELECT 1 FROM revoked_tokens WHERE tenant_id=%s AND user_id=%s AND token_hash=%s',(p.tenant_id,p.user_id,token_hash(c['jti']))).fetchone()
            if not user or user['status']!='active' or revoked:raise SyncError('session_revoked',401)
            return VerifiedIdentity(p,c['jti'],c['exp'],user['generation'])
    def signout(self,identity):
        p=identity.principal
        with self.database.transaction(p) as db:
            db.execute('DELETE FROM revoked_tokens WHERE tenant_id=%s AND user_id=%s AND expires_at<now()',(p.tenant_id,p.user_id))
            db.execute('INSERT INTO revoked_tokens VALUES(%s,%s,%s,to_timestamp(%s)) ON CONFLICT DO NOTHING',(p.tenant_id,p.user_id,token_hash(identity.jti),identity.expires))
    def delete_account(self,identity,body,learning):
        # Learning erase and suspension must commit together; nested transactions use a savepoint
        # only when explicitly supported. Separate calls would race sync, so do one locked transaction.
        p=identity.principal
        with learning.transaction(p) as (db,g):
            if body.expectedGeneration!=g:raise SyncError('generation_conflict')
            for table in ('learning_events','assessment_attempts','learning_progress','learning_sessions','user_preferences','feedback'):
                db.execute(f'DELETE FROM {table} WHERE tenant_id=%s AND user_id=%s',(p.tenant_id,p.user_id))
            db.execute("UPDATE users SET status='suspended',generation=generation+1 WHERE tenant_id=%s AND id=%s",(p.tenant_id,p.user_id))
            return {'version':1,'deleted':True,'generation':g+1,'identityProviderDeletion':'not_connected','retained':'minimal suspended ownership tombstone and operational accounting'}
