"""Test-only exact target, never imported by the application. Inert at import."""
import hashlib,json,os,stat
from pathlib import Path

REPO=Path('/Users/mingyi/Projects/vibelearning-ai')
HERE=REPO/'docs/data-intelligence-integration/m52-b1-v2'
ROOT=Path('/Users/mingyi/Documents/Codex/tmp-vl-m52b1-v2-20261208-v1')
DATA=ROOT/'data'
SOCKET=Path('/Users/mingyi/.local/run/vl-m52b1-v2-20261208-v1')
PRIVATE=ROOT/'private'
STATE=ROOT/'state.json'
DB='vl_m52_b1_v2'
PORT=55435
BIN=Path('/opt/homebrew/Cellar/postgresql@17/17.11/bin')
ROLES={'bootstrap':'vl_m52b1v2_bootstrap','migration':'vl_m52b1v2_migrator','runtime':'vl_m52b1v2_app','inviter':'vl_m52b1v2_inviter'}
PLAN_ID='m52-b1-v2-cleanroom-20261208-v1'


def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def private(p,directory=False):
    p=Path(p)
    for n in (*reversed(p.parents),p):
        if n.is_symlink():raise ValueError('test_symlink_refused')
        if n.exists():
            s=n.lstat()
            if s.st_uid not in (0,os.getuid()) or stat.S_IMODE(s.st_mode)&0o022:raise ValueError('test_unsafe_ancestor')
    s=p.lstat()
    if s.st_uid!=os.getuid() or stat.S_IMODE(s.st_mode)!=(0o700 if directory else 0o600):raise ValueError('test_private_mode_required')
    if not directory and (not stat.S_ISREG(s.st_mode) or s.st_nlink!=1):raise ValueError('test_regular_file_required')
    if directory and not stat.S_ISDIR(s.st_mode):raise ValueError('test_directory_required')


def state():
    private(ROOT,True);private(STATE)
    s=json.loads(STATE.read_text());info=ROOT.stat()
    if (s['plan']!=PLAN_ID or s['uid']!=os.getuid() or s['root_inode']!=info.st_ino or s['root_device']!=info.st_dev):raise ValueError('test_root_identity_mismatch')
    return s


def connargs(profile):
    if any(k.upper().startswith('PG') for k in os.environ):raise ValueError('test_inherited_libpq_refused')
    if profile not in ROLES:raise ValueError('test_profile_refused')
    s=state()
    if not s.get('system_id') or s['system_id']==V1_SYSTEM_ID:raise ValueError('test_system_identity_missing')
    private(DATA,True);private(SOCKET,True);private(PRIVATE,True)
    private(PRIVATE/(profile+'.pgpass'))
    if digest(PRIVATE/(profile+'.pgpass'))!=s['credential_hashes'][profile]:raise ValueError('test_credential_changed')
    return dict(host=str(SOCKET),hostaddr='',port=PORT,dbname=DB,user=ROLES[profile],passfile=str(PRIVATE/(profile+'.pgpass')),connect_timeout=2,application_name='m52-b1-v2-'+profile)


def connection_guard(db,profile):
    """Distinct disposable guard; does not alter/impersonate local_gate v2."""
    s=state();private(DATA/'postmaster.pid');pid=(DATA/'postmaster.pid').read_text().splitlines()
    if pid[1]!=str(DATA) or pid[3]!=str(PORT) or pid[4]!=str(SOCKET) or int(pid[0])!=s['pid']:raise ValueError('test_pid_identity_mismatch')
    lock=SOCKET/f'.s.PGSQL.{PORT}.lock';private(lock)
    if lock.read_text().splitlines()[:5]!=pid[:5]:raise ValueError('test_socket_lock_mismatch')
    sock=(SOCKET/f'.s.PGSQL.{PORT}').lstat()
    if not stat.S_ISSOCK(sock.st_mode) or sock.st_uid!=os.getuid() or stat.S_IMODE(sock.st_mode)!=0o700:raise ValueError('test_socket_refused')
    row=db.execute("SELECT current_database() AS database,current_user AS role,inet_server_addr() AS tcp,current_setting('port') AS port,current_setting('listen_addresses') AS listeners,current_setting('server_version_num') AS version,floor(extract(epoch FROM pg_postmaster_start_time()))::bigint AS started").fetchone()
    if (row['database']!=DB or row['role']!=ROLES[profile] or row['tcp'] is not None or row['port']!=str(PORT) or row['listeners']!='' or row['version']!='170011' or row['started']!=int(pid[2])):raise ValueError('test_connected_identity_refused')


def safe_parent(p):
    p=Path(p)
    if not p.is_dir() or p.is_symlink():raise ValueError('test_parent_required')
    for n in (*reversed(p.parents),p):
        info=n.lstat()
        if n.is_symlink() or info.st_uid not in (0,os.getuid()) or stat.S_IMODE(info.st_mode)&0o022:raise ValueError('test_unsafe_parent')

WRONG_PASSWORD='synthetic-deliberately-incorrect-v2'
V1_SYSTEM_ID='7716719885741437435'
