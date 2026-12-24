"""Owner-run invitation CLI. Exact local profile; interactive password only."""
import argparse
import os
import sys
from uuid import UUID,uuid4
import psycopg
from psycopg.conninfo import conninfo_to_dict
from psycopg.rows import dict_row
from .bff import email_hash
from .local_gate import connection_parameters, validate_live_files, verify_connection

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action',choices=['create','revoke']);parser.add_argument('--tenant',required=True,type=UUID)
    parser.add_argument('--days',type=int,default=30);args=parser.parse_args()
    if not 1<=args.days<=90:parser.error('days must be 1..90')
    dsn=os.environ.get('M52_ADMIN_DSN','')
    try:
        conn=connection_parameters(conninfo_to_dict(dsn),'inviter',os.environ)
        validate_live_files()
    except Exception:
        parser.error('gate_inviter_profile_or_identity_rejected')
    import getpass
    if not sys.stdin.isatty():parser.error('interactive_terminal_required')
    password=getpass.getpass('Invitation role database password (local only): ')
    if not password:parser.error('interactive_password_required')
    eh=email_hash(getpass.getpass('Invitee email (hidden): '))
    with psycopg.connect(**conn,password=password,row_factory=dict_row) as db:
        password=None
        verify_connection(db,'inviter')
        apply(db,args.action,args.tenant,eh,args.days)
    print('Invitation operation committed; no identity details logged.')

def apply(db,action,tenant,eh,days):
    """One create or revoke, on an open connection of the inviter role. Shared with app/hosted_admin.py."""
    db.execute('SET search_path=learning,pg_catalog');db.execute('SELECT pg_advisory_xact_lock(520052)')
    if action=='create':
        db.execute("INSERT INTO invitations(id,tenant_id,email_hash,expires_at,created_by) VALUES(%s,%s,%s,now()+%s*interval '1 day','local-owner-cli')",(uuid4(),tenant,eh,days))
    else:
        # User lock first matches ingestion; admission advisory lock serializes callback.
        row=db.execute('SELECT id,user_id FROM invitations WHERE tenant_id=%s AND email_hash=%s',(tenant,eh)).fetchone()
        if row:
            if row['user_id']:db.execute("SELECT set_config('app.tenant_id',%s,true),set_config('app.user_id',%s,true)",(str(tenant),str(row['user_id'])))
            db.execute('SELECT id FROM users WHERE tenant_id=%s AND id=%s FOR UPDATE',(tenant,row['user_id']))
            db.execute('UPDATE invitations SET revoked_at=now() WHERE id=%s',(row['id'],))
            db.execute('DELETE FROM app_sessions WHERE invitation_id=%s',(row['id'],))
        return row is not None
    return True

if __name__=='__main__':
    try:main()
    except Exception:
        raise SystemExit('Invitation operation stopped; details and credentials omitted. Do not retry on another target.') from None
