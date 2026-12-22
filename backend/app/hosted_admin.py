"""Owner commands for the hosted database. Run them in the hosting provider's shell:

  python -m app.hosted_admin status | setup | invite | revoke

The database owner's connection URL is typed at a hidden prompt each time. It is never stored, printed or
read from the environment, so the running web service does not hold it.
"""
import argparse, getpass, os, sys
from uuid import UUID
import psycopg
from psycopg.conninfo import conninfo_to_dict
from psycopg.rows import dict_row
from .hosted_db import HEAD, SetupError, apply_migrations, apply_roles, inspect
from .learning_sync.bff import email_hash
from .learning_sync.invite_admin import apply as apply_invitation

def owner_kwargs(url):
    try: c = conninfo_to_dict(url.strip())
    except psycopg.Error: raise SetupError('connection_url_not_valid') from None
    if not all(c.get(k) for k in ('host', 'user', 'password', 'dbname')): raise SetupError('connection_url_not_valid')
    return {**{k: c[k] for k in ('host', 'port', 'user', 'password', 'dbname') if c.get(k)}, 'sslmode': 'require', 'connect_timeout': 10, 'application_name': 'vibelearning-admin'}

def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('action', choices=('status', 'setup', 'invite', 'revoke')); parser.add_argument('--days', type=int, default=30, help='how long an invitation can be accepted (1-90)')
    args = parser.parse_args(argv)
    if not 1 <= args.days <= 90: parser.error('days must be 1..90')
    if not sys.stdin.isatty(): raise SetupError('interactive_terminal_required')
    kwargs = owner_kwargs(getpass.getpass('Database owner connection URL (hidden): '))
    with psycopg.connect(**kwargs) as db:
        facts = inspect(db)
        print(f"Database {facts['database']}, PostgreSQL {facts['major']}, schema {facts['head'] or 'empty'} (this version needs {HEAD}).")
        if args.action == 'status': return
        if args.action == 'setup':
            print(f"This will {'leave the schema at' if facts['head'] == HEAD else 'migrate the schema to'} {HEAD}, then create or update the four job roles.")
            if input(f"Type the database name ({facts['database']}) to continue: ").strip() != facts['database']: raise SetupError('not_confirmed')
            app_password = os.environ.get('VL_APP_PASSWORD', ''); etl_password = getpass.getpass('VL_ETL_PASSWORD from the scheduled job (hidden): ').strip()
            if facts['head'] != HEAD: apply_migrations(lambda: psycopg.connect(**kwargs))
            apply_roles(db, app_password, etl_password)
            print('Database ready. Restart the web service or wait 30 seconds for sign-in to start.'); return
        tenant = UUID(os.environ['M52_BETA_TENANT_ID']); address = email_hash(getpass.getpass('Learner email (hidden): '))
        db.row_factory = dict_row
        with db.transaction():
            db.execute('SET LOCAL ROLE vl_inviter'); found = apply_invitation(db, args.action.replace('invite', 'create'), tenant, address, args.days)
        if not found: raise SetupError('no_invitation_for_this_email')
        print('Invitation saved. No email was sent: tell the learner yourself.' if args.action == 'invite' else 'Access revoked and sessions ended.')

if __name__ == '__main__':
    try: main()
    except SetupError as e: raise SystemExit(f'Stopped: {e}') from None
    except psycopg.errors.UniqueViolation: raise SystemExit('Stopped: this email already has an invitation') from None
    except psycopg.Error as e: raise SystemExit(f'Stopped: database error {e.sqlstate or type(e).__name__}; nothing was committed') from None
