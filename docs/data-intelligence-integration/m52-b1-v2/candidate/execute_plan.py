"""PROPOSED operator. No lifecycle occurs at import. Owner approval required.

No delete operation. Failed stages leave the dedicated state for diagnosis.
Never run during B.1 readiness. No production paths/roles/configuration changed.
"""
import argparse,hashlib,json,os,re,secrets,stat,subprocess,sys
from pathlib import Path
from target import *

STAGES=('preflight','directories','init','configure','start','validate','bootstrap','migrate','grants','tests','restart','evidence','stop','preserve','failure-stop')

CURRENT_STAGE='unassigned'
INPUTS_VALID=False

def child(args,**kwargs):
    env={k:os.environ[k] for k in ('PATH','LANG','LC_ALL','TMPDIR') if k in os.environ}
    env.update(PYTHONDONTWRITEBYTECODE='1',PYTHON_DOTENV_DISABLED='1',PYTEST_DISABLE_PLUGIN_AUTOLOAD='1')
    from process_evidence import bounded_capture,persist_child,ChildFailed
    env['PYTHONPATH']=str(HERE/'candidate')
    result=bounded_capture(args,env=env,**kwargs)
    # No raw child output is persisted. All captures are bounded at read time.
    if ROOT.exists() and STATE.is_file():
        state();private(ROOT/'evidence',True)
        if CURRENT_STAGE=='tests':
            xml=ROOT/'evidence/integration.xml'
            result['junit_phase']='collection' if '--collect-only' in args else 'execution'
            result['junit_present']=xml.is_file() and not xml.is_symlink()
            if result['junit_present']:result['junit_sha256']=digest(xml)
        persist_child(ROOT/'evidence'/('process-'+str(__import__('time').monotonic_ns())+'.json'),result,program=Path(str(args[0])).name,stage=CURRENT_STAGE)
    elif result['returncode']!=0 or result['category']!='SUCCESS':raise ChildFailed(result['returncode'],result['category'])
    return subprocess.CompletedProcess([str(x) for x in args],result['returncode'],result['stdout'].decode('utf-8','replace'),result['stderr'].decode('utf-8','replace'))



def exclusive(p,text):
    for a in p.parents:
        if a.exists() and a.is_symlink():raise ValueError('test_symlink_refused')
    fd=os.open(p,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600)
    with os.fdopen(fd,'w') as f:f.write(text);f.flush();os.fsync(f.fileno())


def save(s):
    private(ROOT,True);private(STATE)
    tmp=ROOT/'state.next';exclusive(tmp,json.dumps(s,indent=2)+'\n');os.replace(tmp,STATE)


def control_id():
    text=child([BIN/'pg_controldata','-D',DATA]).stdout
    match=re.search(r'Database system identifier:\s*(\d+)',text)
    if not match:raise ValueError('test_control_identity_missing')
    return match[1]


def filesystem_identity(running=False):
    s=state();private(DATA,True);private(SOCKET,True)
    info=DATA.stat()
    if s.get('data_inode')!=info.st_ino or s.get('data_device')!=info.st_dev or control_id()!=s.get('system_id') or (DATA/'PG_VERSION').read_text().strip()!='17':raise ValueError('test_cluster_identity_mismatch')
    for name,sha in s.get('config_hashes',{}).items():
        private(DATA/name)
        if digest(DATA/name)!=sha:raise ValueError('test_configuration_changed')
    if running:
        private(DATA/'postmaster.pid');pid=(DATA/'postmaster.pid').read_text().splitlines()
        if pid[1]!=str(DATA) or pid[3]!=str(PORT) or pid[4]!=str(SOCKET) or int(pid[0])!=s.get('pid'):raise ValueError('test_postmaster_identity_mismatch')
        ps=child(['/bin/ps','-p',pid[0],'-o','uid=,command=']).stdout.strip().split(None,1)
        if len(ps)!=2 or int(ps[0])!=os.getuid() or str(BIN/'postgres') not in ps[1] or '-D '+str(DATA) not in ps[1]:raise ValueError('test_process_ownership_mismatch')
    return s


def bootstrap_connection(database='postgres'):
    import psycopg
    from psycopg.rows import dict_row
    s=filesystem_identity(True);private(PRIVATE/'bootstrap.pgpass')
    if digest(PRIVATE/'bootstrap.pgpass')!=s['credential_hashes']['bootstrap']:raise ValueError('test_credential_changed')
    db=psycopg.connect(host=str(SOCKET),hostaddr='',port=PORT,dbname=database,user=ROLES['bootstrap'],passfile=str(PRIVATE/'bootstrap.pgpass'),connect_timeout=2,row_factory=dict_row,autocommit=True)
    try:
        row=db.execute("SELECT current_database() AS database,current_user AS role,inet_server_addr() AS tcp,current_setting('port') AS port,current_setting('listen_addresses') AS listeners,current_setting('data_directory') AS directory,current_setting('server_version_num') AS version,(SELECT system_identifier::text FROM pg_control_system()) AS system_id").fetchone()
        if row!=dict(database=database,role=ROLES['bootstrap'],tcp=None,port=str(PORT),listeners='',directory=str(DATA),version='170011',system_id=s['system_id']):raise ValueError('test_bootstrap_identity_refused')
        db.execute("SET TIME ZONE 'UTC'")
        return db
    except Exception:db.close();raise


def profile_connection(profile):
    import psycopg
    from psycopg.rows import dict_row
    filesystem_identity(True)
    db=psycopg.connect(**connargs(profile),row_factory=dict_row)
    try:connection_guard(db,profile);return db
    except Exception:db.close();raise


def assert_approved_sources(plan):
    candidate=HERE/'V2_SOURCE_MANIFEST.json'
    if digest(candidate)!=plan['source_manifest_sha256']:raise ValueError('test_source_manifest_changed')
    m=json.loads(candidate.read_text())
    for item in m['files']:
        p=REPO/item['path']
        if p.is_symlink() or digest(p)!=item['sha256']:raise ValueError('test_source_changed')
    import importlib.metadata
    for name,version in m['python_distributions'].items():
        if importlib.metadata.version(name)!=version:raise ValueError('test_dependency_version_changed')
    for item in m['binaries']:
        if Path(item['resolved_path']).is_symlink() or digest(Path(item['resolved_path']))!=item['sha256']:raise ValueError('test_binary_changed')


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('stage',choices=STAGES);parser.add_argument('--approved-plan-sha256',required=True)
    args=parser.parse_args();
    global CURRENT_STAGE,INPUTS_VALID
    CURRENT_STAGE=args.stage
    planfile=HERE/'V2_EXECUTION_PLAN.json'
    if args.approved_plan_sha256!=digest(planfile):raise ValueError('test_plan_hash_not_approved')
    plan=json.loads(planfile.read_text())
    os.umask(0o077)
    if plan['plan_id']!=PLAN_ID:raise ValueError('test_plan_id_refused')
    if any(k.upper().startswith('PG') for k in os.environ):raise ValueError('test_inherited_libpq_refused')
    assert_approved_sources(plan)
    verify_preserved_references()
    INPUTS_VALID=True
    if args.stage=='preflight':
        if ROOT.exists() or ROOT.is_symlink() or SOCKET.exists() or SOCKET.is_symlink():raise ValueError('test_namespace_not_fresh')
        for p in (ROOT.parent,SOCKET.parent):safe_parent(p)
        if child([BIN/'postgres','--version']).stdout.strip()!='postgres (PostgreSQL) 17.11 (Homebrew)':raise ValueError('test_binary_version_changed')
        probe=subprocess.run(['/usr/sbin/lsof','-nP',f'-iTCP:{PORT}','-sTCP:LISTEN'],capture_output=True,text=True)
        unix=subprocess.run(['/usr/sbin/lsof','-nP','-U'],capture_output=True,text=True)
        if probe.returncode!=1 or probe.stdout.strip() or unix.returncode not in (0,1) or f'.s.PGSQL.{PORT}' in unix.stdout:raise ValueError('test_port_occupied_or_unverifiable')
        print('PREFLIGHT ONLY; no directory or database created');return
    if args.stage=='directories':
        probe=subprocess.run(['/usr/sbin/lsof','-nP',f'-iTCP:{PORT}','-sTCP:LISTEN'],capture_output=True,text=True)
        unix=subprocess.run(['/usr/sbin/lsof','-nP','-U'],capture_output=True,text=True)
        if probe.returncode!=1 or probe.stdout.strip() or unix.returncode not in (0,1) or f'.s.PGSQL.{PORT}' in unix.stdout:raise ValueError('test_port_occupied_or_unverifiable')
        if ROOT.exists() or ROOT.is_symlink() or SOCKET.exists() or SOCKET.is_symlink():raise ValueError('test_namespace_not_fresh')
        for p in (ROOT.parent,SOCKET.parent):safe_parent(p)
        ROOT.mkdir(mode=0o700);SOCKET.mkdir(mode=0o700);PRIVATE.mkdir(mode=0o700);(ROOT/'evidence').mkdir(mode=0o700)
        info=ROOT.stat();exclusive(STATE,json.dumps(dict(plan=PLAN_ID,approved_plan_sha256=args.approved_plan_sha256,uid=os.getuid(),root_inode=info.st_ino,root_device=info.st_dev,stage='directories')))
        passwords={key:secrets.token_urlsafe(36) for key in ROLES}
        for key,role in ROLES.items():
            exclusive(PRIVATE/(key+'.pgpass'),''.join(f'{SOCKET}:{PORT}:{database}:{role}:{passwords[key]}\n' for database in (('postgres',DB) if key=='bootstrap' else (DB,))))
        exclusive(PRIVATE/'init-password',passwords['bootstrap']+'\n')
        if any(p==WRONG_PASSWORD for p in passwords.values()):raise ValueError('test_wrong_password_collision')
        s=state();s['wrong_password_distinct']=True;s['run_id']=__import__('uuid').uuid4().hex
        s['credential_hashes']={key:digest(PRIVATE/(key+'.pgpass')) for key in ROLES};save(s)
        print('PRIVATE synthetic V2 target prepared');return
    s=state()
    if s['approved_plan_sha256']!=args.approved_plan_sha256:raise ValueError('test_approval_identity_changed')
    if s.get('failed_execution') and args.stage!='failure-stop':raise ValueError('test_failed_state_no_normal_continuation')
    if args.stage=='failure-stop':
        filesystem_identity(True)
        child([BIN/'pg_ctl','-D',DATA,'-m','fast','-w','stop'])
        if (DATA/'postmaster.pid').exists():raise ValueError('test_shutdown_not_confirmed')
        s.update(stage='stop',pid=None,failed_execution=True);save(s)
        exclusive(ROOT/'evidence'/'failure-shutdown.json',json.dumps(shutdown_proof(s['system_id'])))
        print('Verified dedicated cluster stopped after failure; all evidence retained');return
    previous={'init':'directories','configure':'init','start':'configure','validate':'start','bootstrap':'validate','migrate':'bootstrap','grants':'migrate','tests':'grants','restart':'tests','evidence':'restart','stop':'evidence','preserve':'stop'}
    if s['stage']!=previous[args.stage]:raise ValueError('test_stage_order_or_partial_state')
    if args.stage=='init':
        if DATA.exists() or DATA.is_symlink():raise ValueError('test_data_exists')
        child([BIN/'initdb','-D',DATA,'-U',ROLES['bootstrap'],'--auth-local=scram-sha-256','--auth-host=scram-sha-256','--pwfile='+str(PRIVATE/'init-password'),'--no-locale','-E','UTF8'])
        info=DATA.stat();system_id=control_id()
        if system_id==V1_SYSTEM_ID:raise ValueError('test_v2_identity_reuses_v1')
        s.update(system_id=system_id,data_inode=info.st_ino,data_device=info.st_dev)
    elif args.stage=='configure':
        filesystem_identity()
        exclusive(DATA/'m52-b1.conf',f"listen_addresses = ''\nport = {PORT}\nunix_socket_directories = '{SOCKET}'\nunix_socket_permissions = 0700\npassword_encryption = 'scram-sha-256'\nmax_connections = 30\nshared_buffers = '32MB'\nlog_statement = 'none'\nlog_min_error_statement = 'panic'\nlog_parameter_max_length_on_error = 0\n")
        with (DATA/'postgresql.conf').open('a') as f:f.write("\ninclude = 'm52-b1.conf'\n")
        hba=DATA/'pg_hba.conf';private(hba)
        exclusive(ROOT/'evidence'/'initial-pg_hba.conf',hba.read_text())
        hba.write_text(f"local postgres {ROLES['bootstrap']} scram-sha-256\nlocal {DB} {','.join(ROLES.values())} scram-sha-256\nlocal all all reject\nhost all all 0.0.0.0/0 reject\nhost all all ::0/0 reject\n");hba.chmod(0o600)
        s['config_hashes']={p.name:digest(p) for p in (DATA/'m52-b1.conf',DATA/'postgresql.conf',hba)}
    elif args.stage=='start':
        filesystem_identity()
        child([BIN/'pg_ctl','-D',DATA,'-l',ROOT/'postgres.log','-w','start'])
        s['pid']=int((DATA/'postmaster.pid').read_text().splitlines()[0]);save(s)
        filesystem_identity(True)
    elif args.stage=='validate':
        with bootstrap_connection() as db:pass
    elif args.stage=='bootstrap':
        from psycopg import sql
        with bootstrap_connection() as db:
            if db.execute("SELECT 1 FROM pg_roles WHERE rolname=ANY(%s)",(list(ROLES.values())[1:],)).fetchone() or db.execute('SELECT 1 FROM pg_database WHERE datname=%s',(DB,)).fetchone():raise ValueError('test_role_or_database_already_exists')
            with db.transaction():
                for key in ('migration','runtime','inviter'):
                    password=(PRIVATE/(key+'.pgpass')).read_text().strip().rsplit(':',1)[1]
                    db.execute(sql.SQL('CREATE ROLE {} LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOREPLICATION NOINHERIT PASSWORD {}').format(sql.Identifier(ROLES[key]),sql.Literal(password)))
            db.execute(sql.SQL('CREATE DATABASE {} OWNER {} TEMPLATE template0').format(sql.Identifier(DB),sql.Identifier(ROLES['migration'])))
    elif args.stage=='migrate':
        from sqlalchemy import create_engine,URL
        sys.path.insert(0,str(REPO/'backend'))
        from app.learning_sync.migrations import migrate
        with bootstrap_connection(DB) as db:
            if db.execute("SELECT 1 FROM pg_namespace WHERE nspname IN ('learning','ai_operations')").fetchone():raise ValueError('test_schema_not_fresh')
        def creator():
            from psycopg.rows import tuple_row
            db=profile_connection('migration');db.commit();db.row_factory=tuple_row;return db
        engine=create_engine(URL.create('postgresql+psycopg'),creator=creator)
        try:
            with engine.begin() as db:migrate(db,'003')
        finally:engine.dispose()
    elif args.stage=='grants':
        # Frozen production SQL with only explicit target identifiers rebound;
        # no production file, function, flags or privilege statements are altered.
        source=(REPO/'docs/M52_ACTIVATION_GRANTS.sql').read_text()
        mapping={'vibelearning_beta':DB,'vl_migrator':ROLES['migration'],'vl_beta_app':ROLES['runtime'],'vl_beta_inviter':ROLES['inviter'],'55432':str(PORT)}
        counts={old:source.count(old) for old in mapping}
        derived=source
        for old,new in mapping.items():derived=derived.replace(old,new)
        if derived!=(HERE/'candidate/disposable_grants.sql').read_text():raise ValueError('test_grant_derivation_changed')
        with profile_connection('migration') as db:
            db.commit();db.autocommit=True;db.execute(derived)
        exclusive(ROOT/'evidence'/'grant-derivation.json',json.dumps({'sourceSHA256':digest(REPO/'docs/M52_ACTIVATION_GRANTS.sql'),'derivedSHA256':hashlib.sha256(derived.encode()).hexdigest(),'replacementCounts':counts}))
    elif args.stage=='tests':
        filesystem_identity(True)
        common=[REPO/'backend/.venv/bin/python','-B','-m','pytest','-c','/dev/null','-p','no:cacheprovider','-p','test_inventory_plugin','--confcutdir='+str(HERE/'candidate'),str(HERE/'candidate/integration_tests.py'),'-q']
        child([*common,'--collect-only'],cwd=REPO)
        inventory=json.loads((HERE/'V2_TEST_INVENTORY.json').read_text())['mandatory_cases']
        collected=json.loads((ROOT/'evidence/collection.json').read_text())
        names=[x.split('::')[-1] for x in collected['nodeids']]
        if sorted(names)!=sorted(inventory) or collected['deselected']!=0:raise ValueError('test_inventory_mismatch')
        child([*common,'-x','--tb=short','--junitxml='+str(ROOT/'evidence/integration.xml')],cwd=REPO)
        counts=json.loads((ROOT/'evidence/test-counts.json').read_text())
        require_counts(counts,len(inventory))
        verify_junit(ROOT/'evidence/integration.xml',len(inventory))
    elif args.stage=='restart':
        filesystem_identity(True)
        assert_quiescent()
        with bootstrap_connection(DB) as db:before=snapshot(db)
        exclusive(ROOT/'evidence'/'restart-before.json',json.dumps(before))
        child([BIN/'pg_ctl','-D',DATA,'-m','fast','-w','stop'])
        filesystem_identity()
        child([BIN/'pg_ctl','-D',DATA,'-l',ROOT/'postgres.log','-w','start'])
        s['pid']=int((DATA/'postmaster.pid').read_text().splitlines()[0]);save(s)
        assert_quiescent()
        with bootstrap_connection(DB) as db:
            if db.execute('SELECT version_num FROM public.alembic_version').fetchall()!=[{'version_num':'003'}]:raise ValueError('test_post_restart_head_mismatch')
            after=snapshot(db)
        exclusive(ROOT/'evidence'/'restart-after.json',json.dumps(after))
        exclusive(ROOT/'evidence'/'restart.json',json.dumps({'status':'PASS' if before==after else 'FAIL','before':before,'after':after}))
        if before!=after:raise ValueError('test_restart_persistence_mismatch')
    elif args.stage=='evidence':
        filesystem_identity(True)
        with bootstrap_connection(DB) as db:
            data=snapshot(db);data['constraints']=db.execute("SELECT conname,contype,conrelid::regclass::text AS table_name,pg_get_constraintdef(oid) AS definition FROM pg_constraint WHERE connamespace IN ('learning'::regnamespace,'ai_operations'::regnamespace) OR conrelid='public.alembic_version'::regclass ORDER BY conname").fetchall()
            data['policies']=db.execute("SELECT schemaname,tablename,policyname,qual,with_check FROM pg_policies WHERE schemaname='learning' ORDER BY tablename").fetchall()
            data['indexes']=db.execute("SELECT indexname,indexdef FROM pg_indexes WHERE schemaname IN ('learning','ai_operations') OR (schemaname='public' AND tablename='alembic_version') ORDER BY indexname").fetchall()
            data['hba']=db.execute("SELECT type,database,user_name,address,auth_method,error FROM pg_hba_file_rules ORDER BY rule_number").fetchall()
            if any(row['error'] or row['auth_method'] not in ('reject','scram-sha-256') for row in data['hba']):raise ValueError('test_hba_policy_mismatch')
            data['scram_roles']=db.execute("SELECT rolname,rolpassword LIKE 'SCRAM-SHA-256$%' AS is_scram FROM pg_authid WHERE rolname=ANY(%s) ORDER BY rolname",(list(ROLES.values()),)).fetchall()
            if len(data['scram_roles'])!=4 or not all(row['is_scram'] for row in data['scram_roles']):raise ValueError('test_scram_storage_mismatch')
            data['owner_rls']=db.execute("SELECT c.relname,c.relrowsecurity,c.relforcerowsecurity FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='learning' AND c.relrowsecurity ORDER BY c.relname").fetchall()
            if len(data['owner_rls'])!=12 or not all(row['relforcerowsecurity'] for row in data['owner_rls']):raise ValueError('test_force_rls_catalog_mismatch')
            data['roles']=db.execute("SELECT rolname,rolsuper,rolbypassrls,rolcreatedb,rolcreaterole,rolreplication,rolcanlogin,EXISTS(SELECT 1 FROM pg_auth_members m WHERE m.member=r.oid) AS memberships FROM pg_roles r WHERE rolname=ANY(%s) ORDER BY rolname",(list(ROLES.values()),)).fetchall()
            for row in data['roles']:
                if row['rolname']!=ROLES['bootstrap'] and (not row['rolcanlogin'] or any(row[k] for k in ('rolsuper','rolbypassrls','rolcreatedb','rolcreaterole','rolreplication','memberships'))):raise ValueError('test_unprivileged_roles_mismatch')
            data['effective_table_privileges']=db.execute("SELECT r.rolname,n.nspname,c.relname,has_table_privilege(r.oid,c.oid,'SELECT') AS can_select,has_table_privilege(r.oid,c.oid,'INSERT') AS can_insert,has_table_privilege(r.oid,c.oid,'UPDATE') AS can_update_table,has_any_column_privilege(r.oid,c.oid,'UPDATE') AS can_update_some_column,has_table_privilege(r.oid,c.oid,'DELETE') AS can_delete,has_table_privilege(r.oid,c.oid,'TRUNCATE') AS can_truncate FROM pg_roles r CROSS JOIN pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE r.rolname=ANY(%s) AND c.relkind='r' AND (n.nspname IN ('learning','ai_operations') OR (n.nspname='public' AND c.relname='alembic_version')) ORDER BY r.rolname,n.nspname,c.relname",([ROLES['runtime'],ROLES['inviter']],)).fetchall()
            data['effective_column_privileges']=db.execute("SELECT r.rolname,n.nspname,c.relname,a.attname,has_column_privilege(r.oid,c.oid,a.attnum,'SELECT') AS can_select,has_column_privilege(r.oid,c.oid,a.attnum,'INSERT') AS can_insert,has_column_privilege(r.oid,c.oid,a.attnum,'UPDATE') AS can_update FROM pg_roles r CROSS JOIN pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace JOIN pg_attribute a ON a.attrelid=c.oid WHERE r.rolname=ANY(%s) AND c.relkind='r' AND a.attnum>0 AND NOT a.attisdropped AND (n.nspname IN ('learning','ai_operations') OR (n.nspname='public' AND c.relname='alembic_version')) ORDER BY r.rolname,n.nspname,c.relname,a.attnum",([ROLES['runtime'],ROLES['inviter']],)).fetchall()
            data['schema_database_privileges']=db.execute("SELECT rolname,has_database_privilege(oid,current_database(),'CREATE') AS can_create_db_objects,has_database_privilege(oid,current_database(),'TEMP') AS can_temp,has_schema_privilege(oid,'learning','CREATE') AS can_create_learning,has_schema_privilege(oid,'public','CREATE') AS can_create_public FROM pg_roles WHERE rolname=ANY(%s) ORDER BY rolname",([ROLES['runtime'],ROLES['inviter']],)).fetchall()
            if any(any(row[k] for k in ('can_create_db_objects','can_temp','can_create_learning','can_create_public')) for row in data['schema_database_privileges']):raise ValueError('test_runtime_creation_privileges')
        exclusive(ROOT/'evidence'/'database-summary.json',json.dumps(data))
        exclusive(ROOT/'evidence'/'execution-summary.json',json.dumps({'plan':PLAN_ID,'system_id':s['system_id'],'source_manifest':plan['source_manifest_sha256'],'config_hashes':s['config_hashes'],'privacy':'synthetic only; no passwords or raw row exports'}))
    elif args.stage=='stop':
        filesystem_identity(True)
        child([BIN/'pg_ctl','-D',DATA,'-m','fast','-w','stop'])
        if (DATA/'postmaster.pid').exists():raise ValueError('test_shutdown_not_confirmed')
        s['pid']=None
        exclusive(ROOT/'evidence'/'normal-shutdown.json',json.dumps(shutdown_proof(s['system_id'])))
    elif args.stage=='preserve':
        filesystem_identity()
        # No deletion, unlink, DROP, recursive rm or signal to arbitrary PID.
        baseline=json.loads((HERE/'PRESERVATION_BASELINE.json').read_text())
        if any(digest(REPO/path)!=sha for path,sha in baseline['files'].items()):raise ValueError('test_owner_source_changed')
        verify_preserved_references()
        if child(['/usr/bin/git','rev-parse','HEAD'],cwd=REPO).stdout.strip()!=baseline['head'] or child(['/usr/bin/git','branch','--show-current'],cwd=REPO).stdout.strip()!=baseline['branch']:raise ValueError('test_git_identity_changed')
        exclusive(ROOT/'evidence'/'preservation.json',json.dumps({'status':'PASS','checked_files':len(baseline['files']),'cleanup':'dedicated cluster stopped; all directories retained private; deletion not approved'}))
    s['stage']=args.stage;save(s);print('STAGE '+args.stage+' COMPLETE; synthetic evidence only')


def verify_preserved_references():
    from preservation import verify_metadata,verify_files
    baseline=json.loads((HERE/'PRESERVATION_BASELINE.json').read_text())
    verify_files(REPO,baseline['files'])
    verify_metadata(json.loads((HERE/'V1_FILESYSTEM_BASELINE.json').read_text()))
    for item in baseline['academic_index']:
        path=Path(item['path'])
        if not str(path).startswith(str(REPO)+'/') and digest(path)!=item['sha256']:raise ValueError('academic_asset_changed')


def shutdown_proof(expected_id):
    text=child([BIN/'pg_controldata','-D',DATA]).stdout
    if control_id()!=expected_id or not re.search(r'Database cluster state:\s*shut down\s*$',text,re.M):raise ValueError('test_shutdown_control_mismatch')
    if (DATA/'postmaster.pid').exists() or (SOCKET/('.s.PGSQL.'+str(PORT))).exists() or (SOCKET/('.s.PGSQL.'+str(PORT)+'.lock')).exists():raise ValueError('test_shutdown_files_remain')
    probe=subprocess.run(['/usr/sbin/lsof','-nP',f'-iTCP:{PORT}','-sTCP:LISTEN'],capture_output=True,text=True)
    if probe.returncode!=1 or probe.stdout.strip():raise ValueError('test_shutdown_listener_unverifiable')
    return dict(status='PASS',system_id=expected_id,control_state='shut down',pid_absent=True,socket_and_lock_absent=True,tcp_listener_absent=True,directories_retained=True)


def assert_quiescent():
    # No client process should be using this private fresh target while comparing.
    with bootstrap_connection(DB) as db:
        if db.execute("SELECT 1 FROM pg_stat_activity WHERE datname=%s AND pid<>pg_backend_pid() AND backend_type='client backend'",(DB,)).fetchone():raise ValueError('test_unrelated_active_connection')


def snapshot(db):
    from psycopg import sql
    # All21 operational tables plus framework metadata, not only learning tables.
    tables=db.execute("SELECT n.nspname,c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE c.relkind='r' AND (n.nspname IN ('learning','ai_operations') OR (n.nspname='public' AND c.relname='alembic_version')) ORDER BY n.nspname,c.relname").fetchall()
    result={}
    for item in tables:
        rows=db.execute(sql.SQL('SELECT row_to_json(t)::text AS value FROM {}.{} t').format(sql.Identifier(item['nspname']),sql.Identifier(item['relname']))).fetchall()
        # Hash in memory only; never persist/print raw rows (including credential hashes).
        hashes=sorted(hashlib.sha256(row['value'].encode()).hexdigest() for row in rows)
        result[item['nspname']+'.'+item['relname']]={'rows':len(hashes),'sha256':hashlib.sha256(json.dumps(hashes,separators=(',',':')).encode()).hexdigest()}
    return result


def require_counts(counts,expected):
    for key,value in dict(collected=expected,passed=expected,failed=0,errors=0,skipped=0,deselected=0,not_executed=0,child_pytest_exit=0).items():
        if type(counts.get(key)) is not int or counts[key]!=value:raise ValueError('test_exact_mandatory_counts_required')


def verify_junit(path,expected):
    import xml.etree.ElementTree as ET
    if not path.is_file() or path.is_symlink() or path.stat().st_size>8*1024*1024:raise ValueError('test_junit_missing_or_unsafe')
    data=path.read_bytes()
    if b'<!DOCTYPE' in data or b'<!ENTITY' in data:raise ValueError('test_junit_unsafe_xml')
    tree=ET.fromstring(data);cases=list(tree.iter('testcase'))
    if len(cases)!=expected or any(c.find(x) is not None for c in cases for x in ('failure','error','skipped')):raise ValueError('test_junit_not_all_pass')


if __name__=='__main__':
    try:main()
    except Exception as exc:
        try:
            if INPUTS_VALID and ROOT.exists() and STATE.exists():
                failed=state();failed['failed_execution']=True;failed['failed_stage']=CURRENT_STAGE;save(failed)
                private(ROOT/'evidence',True)
                exclusive(ROOT/'evidence'/('stage-failure-'+str(__import__('time').monotonic_ns())+'.json'),json.dumps(dict(stage=CURRENT_STAGE,category=type(exc).__name__,sqlstate=getattr(exc,'sqlstate',None),child_returncode=getattr(exc,'returncode',None),child_category=getattr(exc,'category',None))))
        except Exception:pass  # No write into an unverified or unsafe namespace.
        # Stage/safe SQLSTATE only, never arbitrary exception strings/parameters.
        print('Failure category: '+type(exc).__name__+' SQLSTATE: '+str(getattr(exc,'sqlstate',None)),file=sys.stderr)
        print('STOP: stage failed; preserved exact namespace, no automatic retry/cleanup. No credential details emitted.',file=sys.stderr)
        raise SystemExit(1) from None
