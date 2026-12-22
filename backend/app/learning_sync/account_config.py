"""Explicit M5.2 composition. Never runs migrations or falls back to SQLite/memory."""
import os
from urllib.parse import urlparse
from uuid import UUID
from psycopg.conninfo import conninfo_to_dict
from .postgres import PostgresDatabase
from .account_repository import AccountLearningService
from .bff import BFFIdentity
from .oidc import GoogleOIDC
from .runtime import LearningRuntime
from .local_gate import (GateError, connection_parameters, credential_path,
                         validate_live_files, verify_connection, reject_libpq_environment)

def configured_runtime(env=None):
    env=os.environ if env is None else env
    if env.get('M52_ENABLED')!='true':return None
    if env.get('M52_PROFILE')=='hosted':
        from .hosted import hosted_runtime
        return hosted_runtime(env,GoogleOIDC)
    names=['M52_DATABASE_DSN','M52_GOOGLE_CLIENT_ID','M52_GOOGLE_CLIENT_SECRET','M52_GOOGLE_REDIRECT_URI','M52_FRONTEND_ORIGIN','M52_BACKEND_ORIGIN','M52_SESSION_ENCRYPTION_KEY','M52_BETA_TENANT_ID']
    if any(not env.get(k) for k in names):raise ValueError('m52_configuration_incomplete')
    # Both process environment and injected configuration are checked before a pool
    # can open. Never surface parser exceptions containing a supplied DSN.
    reject_libpq_environment(os.environ)
    try:
        conn=connection_parameters(conninfo_to_dict(env['M52_DATABASE_DSN']),'runtime',env)
    except Exception:
        raise GateError('gate_exact_connection_profile_required') from None
    passfile=credential_path('runtime')
    validate_live_files()
    front,back=(env['M52_'+k+'_ORIGIN'] for k in ('FRONTEND','BACKEND'))
    for origin in (front,back):
        u=urlparse(origin)
        if u.username or u.password or u.path or u.query or u.fragment or not u.hostname or (u.scheme!='https' and not (u.scheme=='http' and u.hostname in ('localhost','127.0.0.1'))):raise ValueError('unsafe_origin')
    if urlparse(front).hostname!=urlparse(back).hostname:raise ValueError('same_host_bff_proxy_required')
    if env['M52_GOOGLE_REDIRECT_URI']!=back+'/api/auth/google/callback':raise ValueError('callback_origin_mismatch')
    tenant=str(UUID(env['M52_BETA_TENANT_ID']))
    db=PostgresDatabase('',connection_kwargs={**conn,'passfile':passfile},
      connection_guard=lambda connection:verify_connection(connection,'runtime'))
    provider=None
    try:
        # Reject an unverified live connection before contacting the IdP.
        with db.transaction():pass
        provider=GoogleOIDC(env['M52_GOOGLE_CLIENT_ID'],env['M52_GOOGLE_CLIENT_SECRET'],env['M52_GOOGLE_REDIRECT_URI'])
        provider.refresh()
        identity=BFFIdentity(db,provider,tenant=tenant,frontend_origin=front,backend_origin=back,encryption_key=env['M52_SESSION_ENCRYPTION_KEY'])
        runtime=LearningRuntime(identity,AccountLearningService(db));runtime.readiness();return runtime
    except Exception:
        if provider is not None:provider.close()
        db.close();raise
