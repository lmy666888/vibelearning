"""Logical backups of the hosted database, run on the owner's computer (docs/m7/02_RUNBOOK.md):

  python -m app.hosted_backup backup --folder ~/vibelearning-backups   dump, plus a manifest of row counts and checksums
  python -m app.hosted_backup drill FILE.dump     restore into a temporary PostgreSQL on this computer and compare
  python -m app.hosted_backup restore FILE.dump   restore into an EMPTY hosted database; then run `hosted_admin setup`
  python -m app.hosted_backup compare FILE.dump   after that setup, compare the hosted database with the manifest

Files hold learner records. They stay private to this user account and may never be placed in a Git checkout.
"""
import argparse, getpass, hashlib, json, os, shutil, subprocess, sys, tempfile
from datetime import datetime, timezone
from pathlib import Path
import psycopg
from psycopg import sql
from .hosted_admin import owner_kwargs
from .hosted_db import SCHEMAS, SetupError
ALL = ('public',) + SCHEMAS

def tool(name):
    path = shutil.which(name)
    if not path or ' 17.' not in subprocess.run([path, '--version'], capture_output=True, text=True).stdout: raise SetupError(f'{name}_17_required')
    return path

def client_version(path): return subprocess.run([path, '--version'], capture_output=True, text=True, check=True).stdout.split()[2]

def check_client(path, server_version):
    """17.12 added an internal column option that only pg_dump 17.12 or later leaves out. An older pg_dump exits
    successfully but writes a file that cannot be restored, so the tool may never be older than the server."""
    client = client_version(path)
    if int(client.split('.')[1]) < server_version % 10000: raise SetupError(f'pg_dump_{client}_is_older_than_the_server_17.{server_version % 10000}: update the PostgreSQL 17 tools on this computer first')

def run(args, kwargs=None):
    """The password goes through the environment of the child, never its arguments."""
    env = {'PATH': os.environ['PATH'], 'LC_ALL': 'C'}
    if kwargs:
        for option, name in (('host', 'PGHOST'), ('port', 'PGPORT'), ('user', 'PGUSER'), ('password', 'PGPASSWORD'), ('dbname', 'PGDATABASE'), ('sslmode', 'PGSSLMODE')):
            if kwargs.get(option): env[name] = str(kwargs[option])
    done = subprocess.run(args, env=env, capture_output=True, text=True, timeout=1800)
    # Server messages can quote row values, so only the tool's name is reported.
    if done.returncode: raise SetupError(Path(args[0]).name + '_failed')

def fingerprint(db):
    """Row count and content checksum of every table, as the current role sees them."""
    db.execute("SET LOCAL timezone='UTC'"); db.execute("SET LOCAL extra_float_digits=1"); out = {}
    for schema, table in db.execute("SELECT n.nspname,c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE c.relkind='r' AND n.nspname=ANY(%s) ORDER BY 1,2", (list(ALL),)).fetchall():
        name = sql.Identifier(schema, table)
        count, digest = db.execute(sql.SQL("SELECT count(*),md5(coalesce(string_agg(md5(t::text),'' ORDER BY md5(t::text)),'')) FROM {} t").format(name)).fetchone()
        out[f'{schema}.{table}'] = [count, digest]
    return out

def manifest_path(dump): return dump.with_suffix('.json')

def sha256(path):
    with path.open('rb') as f: return hashlib.file_digest(f, 'sha256').hexdigest()

def load(dump):
    m = json.loads(manifest_path(dump).read_text())
    if m['sha256'] != sha256(dump): raise SetupError('backup_file_damaged')
    return m

def private_folder(folder):
    folder = folder.expanduser().resolve()
    if any((p / '.git').exists() for p in (folder, *folder.parents)): raise SetupError('folder_is_inside_a_git_checkout')
    folder.mkdir(parents=True, exist_ok=True, mode=0o700); folder.chmod(0o700); return folder

def backup(kwargs, folder):
    folder = private_folder(folder); dump = folder / f"vibelearning-{datetime.now(timezone.utc):%Y%m%dT%H%M%SZ}.dump"; pg_dump = tool('pg_dump')
    old = os.umask(0o077)
    try:
        with psycopg.connect(**kwargs) as db, db.transaction():
            check_client(pg_dump, db.info.server_version)
            # One snapshot for both, so learners may keep working while the dump runs.
            db.execute('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY'); snapshot = db.execute('SELECT pg_export_snapshot()').fetchone()[0]
            db.execute('SET LOCAL ROLE vl_backup')
            head = db.execute('SELECT version_num FROM public.alembic_version').fetchone()[0]; tables = fingerprint(db)
            # Row security is forced on learner tables. vl_backup has a read-everything policy (migration 005), hence --enable-row-security.
            run([pg_dump, '--format=custom', '--no-owner', '--no-acl', '--enable-row-security', '--role=vl_backup', '--snapshot=' + snapshot, *('--schema=' + s for s in ALL), '--file=' + str(dump)], kwargs)
        manifest_path(dump).write_text(json.dumps(dict(version=1, schema=head, sha256=sha256(dump), tables=tables), indent=1))
    except BaseException:
        dump.unlink(missing_ok=True); raise
    finally: os.umask(old)
    return dump

def restore(kwargs, dump):
    load(dump)
    with psycopg.connect(**kwargs) as db:
        if db.execute("SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE c.relkind IN ('r','v','S') AND n.nspname=ANY(%s)", (list(ALL),)).fetchone()[0]: raise SetupError('target_is_not_empty')
    # `public` already exists in a new database; everything else is created in one transaction or not at all.
    pg_restore = tool('pg_restore')
    with tempfile.TemporaryDirectory() as d:
        listing = subprocess.run([pg_restore, '--list', str(dump)], capture_output=True, text=True, check=True).stdout
        chosen = Path(d) / 'list'; chosen.write_text('\n'.join(l for l in listing.splitlines() if ' SCHEMA - public ' not in l and ' COMMENT - SCHEMA public ' not in l))
        run([pg_restore, '--no-owner', '--no-acl', '--exit-on-error', '--single-transaction', '--use-list=' + str(chosen), '--dbname=' + kwargs['dbname'], str(dump)], kwargs)

def compare(kwargs, dump, role=None):
    expected = load(dump)['tables']
    with psycopg.connect(**kwargs) as db, db.transaction():
        if role: db.execute(sql.SQL('SET LOCAL ROLE {}').format(sql.Identifier(role)))
        actual = fingerprint(db)
    different = sorted(k for k in expected.keys() | actual.keys() if expected.get(k) != actual.get(k))
    if different: raise SetupError('restored_data_differs: ' + ', '.join(different))
    return len(actual), sum(v[0] for v in actual.values())

def drill(dump):
    """The temporary server listens only on a private Unix socket and is deleted afterwards."""
    initdb, pg_ctl = tool('initdb'), shutil.which('pg_ctl')
    with tempfile.TemporaryDirectory(prefix='vld-') as d:
        data = Path(d) / 'data'
        run([initdb, '-D', str(data), '-U', 'vl_owner', '-A', 'trust', '--no-locale', '-E', 'UTF8'])
        run([pg_ctl, '-D', str(data), '-w', '-l', str(Path(d) / 'log'), '-o', f"-k {d} -c listen_addresses=''", 'start'])
        try:
            target = dict(host=d, user='vl_owner', dbname='postgres'); restore(target, dump); return compare(target, dump)
        finally: run([pg_ctl, '-D', str(data), '-m', 'fast', 'stop'])

def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); sub = parser.add_subparsers(dest='action', required=True)
    sub.add_parser('backup').add_argument('--folder', type=Path, required=True)
    for name in ('drill', 'restore', 'compare'): sub.add_parser(name).add_argument('file', type=Path)
    args = parser.parse_args(argv)
    if args.action == 'drill': print('Restore drill passed: %d tables, %d rows, identical to the backup.' % drill(args.file)); return
    if not sys.stdin.isatty(): raise SetupError('interactive_terminal_required')
    kwargs = owner_kwargs(getpass.getpass('Database owner EXTERNAL connection URL (hidden): '))
    if args.action == 'backup':
        dump = backup(kwargs, args.folder); print(f'Backup written: {dump}'); print('Restore drill passed: %d tables, %d rows, identical to the backup.' % drill(dump))
    elif args.action == 'restore':
        if input('Type RESTORE to load this backup into the empty database: ').strip() != 'RESTORE': raise SetupError('not_confirmed')
        restore(kwargs, args.file); print(f"Restored (schema {load(args.file)['schema']}). Now run: python -m app.hosted_admin setup, then compare.")
    else: print('Compared: %d tables, %d rows, identical to the backup.' % compare(kwargs, args.file, 'vl_backup'))

if __name__ == '__main__':
    try: main()
    except SetupError as e: raise SystemExit(f'Stopped: {e}') from None
    except (FileNotFoundError, KeyError, json.JSONDecodeError): raise SystemExit('Stopped: backup file or its .json manifest is missing or unreadable') from None
    except psycopg.Error as e: raise SystemExit(f'Stopped: database error {e.sqlstate or type(e).__name__}') from None
