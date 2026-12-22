"""A throwaway PostgreSQL 17 shaped like a managed service: TCP with a self-signed certificate, and an owner
who can create roles but is neither superuser nor BYPASSRLS."""
import datetime, os, shutil, socket, subprocess, tempfile
from pathlib import Path
import psycopg, pytest
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.x509.oid import NameOID

OWNER_PASSWORD, APP_PASSWORD, ETL_PASSWORD = 'synthetic-owner-password-0000', 'synthetic+app/password=000000', 'synthetic+etl/password=000000'

def self_signed(directory):
    key = ec.generate_private_key(ec.SECP256R1()); name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, 'localhost')]); now = datetime.datetime.now(datetime.timezone.utc)
    cert = x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(key.public_key()).serial_number(1).not_valid_before(now).not_valid_after(now + datetime.timedelta(days=2)).sign(key, hashes.SHA256())
    (directory / 'server.crt').write_bytes(cert.public_bytes(serialization.Encoding.PEM)); k = directory / 'server.key'
    k.write_bytes(key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption())); k.chmod(0o600)

@pytest.fixture(scope='module')
def hosted():
    if any(not shutil.which(x) for x in ('initdb', 'pg_ctl', 'pg_dump', 'pg_restore')): pytest.skip('PostgreSQL command-line tools not installed')
    if ' 17.' not in subprocess.run(['initdb', '--version'], capture_output=True, text=True).stdout: pytest.skip('needs PostgreSQL 17 tools')
    with tempfile.TemporaryDirectory(prefix='vlh-') as d:
        base = Path(d); data = base / 'data'; env = {'PATH': os.environ['PATH'], 'LC_ALL': 'C'}
        run = lambda *a: subprocess.run(a, env=env, check=True, capture_output=True, text=True, timeout=45)
        with socket.socket() as s: s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]
        run('initdb', '-D', str(data), '-U', 'platform', '-A', 'trust', '--no-locale', '-E', 'UTF8'); self_signed(data)
        (data / 'pg_hba.conf').write_text('local all platform trust\nhostssl all all 127.0.0.1/32 scram-sha-256\n')
        run('pg_ctl', '-D', str(data), '-w', '-l', str(base / 'log'), '-o', f"-p {port} -k {base} -c listen_addresses=127.0.0.1 -c ssl=on -c log_statement=all -c shared_buffers=32MB", 'start')
        try:
            with psycopg.connect(host=str(base), port=port, user='platform', dbname='postgres', autocommit=True) as db:
                db.execute(f"CREATE ROLE vl_owner LOGIN CREATEROLE CREATEDB PASSWORD '{OWNER_PASSWORD}'"); db.execute('CREATE DATABASE vibelearning OWNER vl_owner')
            yield dict(host='127.0.0.1', port=str(port), log=base / 'log', url=f'postgresql://vl_owner:{OWNER_PASSWORD}@127.0.0.1:{port}/vibelearning',
                       platform=lambda: psycopg.connect(host=str(base), port=port, user='platform', dbname='vibelearning', autocommit=True))
        finally: run('pg_ctl', '-D', str(data), '-m', 'fast', 'stop')
