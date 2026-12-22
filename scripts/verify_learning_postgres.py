"""Owns a temporary Unix-socket-only synthetic PostgreSQL cluster, never an existing DB.
No environment database URLs, credentials or host services are read or modified.
"""
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]

def main():
    for command in ('initdb','pg_ctl','psql'):
        if not shutil.which(command):
            print(json.dumps({'status':'not-executed','reason':'postgres_cli_unavailable'}))
            return 78
    env={'PATH':os.environ['PATH'],'LC_ALL':'C'}
    with tempfile.TemporaryDirectory(prefix='m46-pg-') as directory:
        base=Path(directory); data=base/'data'; sock=base/'socket';sock.mkdir(mode=0o700)
        def run(args, text=None, check=True):
            return subprocess.run(args,input=text,text=True,env=env,capture_output=True,check=check,timeout=60)
        run(['initdb','-D',str(data),'-U','m46_owner','-A','trust','--no-locale','-E','UTF8'])
        started=False
        try:
            run(['pg_ctl','-D',str(data),'-l',str(base/'server.log'),'-o',f"-k {sock} -c listen_addresses='' -c unix_socket_permissions=0700 -c max_connections=24 -c shared_buffers=32MB",'start']);started=True
            cli=['psql','-X','-v','ON_ERROR_STOP=1','-h',str(sock),'-U','m46_owner','-d','postgres','-At']
            def sql(text): return run(cli,text).stdout.strip()
            up=(ROOT/'backend/migrations/001_learning.up.sql').read_text()
            down=(ROOT/'backend/migrations/001_learning.down.sql').read_text()
            sql(up);sql(up)
            assert sql('SELECT count(*) FROM learning.schema_migrations')=='1'
            tenant='00000000-0000-4000-8000-000000000001'; a='00000000-0000-4000-8000-000000000002';b='00000000-0000-4000-8000-000000000003'
            sql(f"INSERT INTO learning.users(tenant_id,id) VALUES('{tenant}','{a}'),('{tenant}','{b}');CREATE ROLE m46_client NOLOGIN NOSUPERUSER NOBYPASSRLS;GRANT USAGE ON SCHEMA learning TO m46_client;GRANT SELECT,INSERT,UPDATE,DELETE ON learning.users,learning.learning_sessions,learning.learning_events,learning.learning_progress TO m46_client;")
            prefix=f"BEGIN;SET LOCAL ROLE m46_client;SET LOCAL app.tenant_id='{tenant}';SET LOCAL app.user_id='{a}';"
            assert sql(prefix+"SELECT count(*) FROM learning.users;ROLLBACK;").splitlines()[-2]=='1'
            assert sql(prefix+f"DELETE FROM learning.users WHERE id='{b}' RETURNING id;ROLLBACK;").splitlines()==['BEGIN','SET','SET','SET','DELETE 0','ROLLBACK']
            forged=run(cli,prefix+f"INSERT INTO learning.learning_sessions(tenant_id,user_id,id,concept_id,activity_id,topic_id,schema_version,generation) VALUES('{tenant}','{b}','{a}','secant-derivative','mathDerivatives','math-derivatives',1,0);COMMIT;",check=False)
            assert forged.returncode!=0 and 'row-level security' in forged.stderr
            no_context=sql('BEGIN;SET LOCAL ROLE m46_client;SELECT count(*) FROM learning.users;ROLLBACK;')
            assert no_context.splitlines()[-2]=='0'
            denied=run(cli,prefix+'DELETE FROM learning.schema_migrations;ROLLBACK;',check=False)
            assert denied.returncode!=0
            sql(down);sql(up);sql(up)
            assert sql('SELECT count(*) FROM learning.users')=='0'
            print(json.dumps({'status':'passed','postgres':run(['psql','--version']).stdout.strip(),'checks':['up','repeat-up','RLS-own-read','RLS-cross-delete','RLS-cross-insert','RLS-no-context','admin-denied','down-up','repeat-after-down'],'upSha256':hashlib.sha256(up.encode()).hexdigest(),'network':'Unix socket only; private 0700 directory; no TCP'}))
        finally:
            if started:run(['pg_ctl','-D',str(data),'-m','fast','stop'])
    return 0

if __name__=='__main__':raise SystemExit(main())
