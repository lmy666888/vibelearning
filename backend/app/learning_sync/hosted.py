"""Account runtime on a managed PostgreSQL. Selected by M52_PROFILE=hosted; the local profile is unchanged.

TLS is required. Provider-internal hosts commonly use self-signed certificates, so the certificate is not
verified: the connection stays inside the provider's private network (docs/m7/02_RUNBOOK.md).
"""
import base64, binascii, os
from urllib.parse import urlparse
from uuid import UUID
from .account_repository import AccountLearningService
from .bff import BFFIdentity
from .local_gate import GateError, reject_libpq_environment
from .postgres import PostgresDatabase
from .runtime import LearningRuntime

REQUIRED = ('M52_DB_HOST', 'M52_DB_PORT', 'M52_DB_NAME', 'VL_APP_PASSWORD', 'M52_GOOGLE_CLIENT_ID', 'M52_GOOGLE_CLIENT_SECRET', 'M52_SESSION_ENCRYPTION_KEY', 'M52_BETA_TENANT_ID')
ROLE = 'vl_app'

def public_origin(env):
    value = env.get('PUBLIC_ORIGIN') or env.get('RENDER_EXTERNAL_URL') or ''
    u = urlparse(value)
    if u.scheme != 'https' or not u.hostname or u.username or u.password or u.path or u.query or u.fragment: raise GateError('hosted_https_origin_required')
    return value

def session_key(value):
    """Accepts 32 random bytes in standard or URL-safe base64 and returns the form Fernet expects."""
    try: raw = base64.b64decode(value.replace('-', '+').replace('_', '/'), validate=True)
    except (binascii.Error, ValueError): raise GateError('hosted_session_key_invalid') from None
    if len(raw) != 32: raise GateError('hosted_session_key_invalid')
    return base64.urlsafe_b64encode(raw)

def database_kwargs(env, role=ROLE, password='VL_APP_PASSWORD'):
    reject_libpq_environment(os.environ)
    host, port = env['M52_DB_HOST'], env['M52_DB_PORT']
    if not host or any(c in host for c in ',/ ') or not port.isdigit(): raise GateError('hosted_database_address_invalid')
    return dict(host=host, port=port, dbname=env['M52_DB_NAME'], user=role, password=env[password], sslmode='require', application_name='vibelearning-' + role)

def verify_role(db):
    row = db.execute('''SELECT current_user AS role, current_setting('server_version_num')::int/10000 AS major,
      COALESCE((SELECT ssl FROM pg_stat_ssl WHERE pid=pg_backend_pid()),false) AS tls,
      r.rolsuper OR r.rolbypassrls OR r.rolcreatedb OR r.rolcreaterole OR r.rolreplication AS privileged,
      EXISTS(SELECT 1 FROM pg_auth_members m WHERE m.member=r.oid) AS memberships FROM pg_roles r WHERE r.rolname=current_user''').fetchone()
    if not row or row['role'] != ROLE or row['major'] != 17 or not row['tls'] or row['privileged'] or row['memberships']: raise GateError('hosted_connection_rejected')

def hosted_runtime(env, provider_factory):
    if any(not env.get(k) for k in REQUIRED): raise GateError('hosted_configuration_incomplete')
    origin = public_origin(env); tenant = str(UUID(env['M52_BETA_TENANT_ID'])); key = session_key(env['M52_SESSION_ENCRYPTION_KEY'])
    db = PostgresDatabase('', size=5, connection_kwargs=database_kwargs(env), connection_guard=verify_role); provider = None
    try:
        with db.transaction(): pass
        provider = provider_factory(env['M52_GOOGLE_CLIENT_ID'], env['M52_GOOGLE_CLIENT_SECRET'], origin + '/api/auth/google/callback'); provider.refresh()
        runtime = LearningRuntime(BFFIdentity(db, provider, tenant=tenant, frontend_origin=origin, backend_origin=origin, encryption_key=key), AccountLearningService(db))
        runtime.readiness(); return runtime
    except Exception:
        if provider is not None: provider.close()
        db.close(); raise
