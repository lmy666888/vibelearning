"""Local Gate DB v2 boundaries. No connection, process launch or filesystem write.

This module deliberately uses only the standard library. Errors contain stable
codes, never connection strings, paths supplied by a caller, or credentials.
"""
import json
import os
from pathlib import Path
import stat

DATA = Path('/Users/mingyi/.local/share/vibelearning-ai/postgres17')
SOCKET = Path('/Users/mingyi/.local/run/vibelearning-ai')
LOG = DATA.parent / 'postgresql17.log'
PRIVATE = Path('/Users/mingyi/.config/vibelearning-ai/m52')
RECEIPT = PRIVATE / 'cluster-identity.json'
PASSFILES = {name: PRIVATE / (name + '.pgpass') for name in
             ('runtime', 'inviter', 'migration', 'bootstrap')}
PROFILES = {
    'bootstrap': ('postgres', 'vl_bootstrap'),
    'migration': ('vibelearning_beta', 'vl_migrator'),
    'runtime': ('vibelearning_beta', 'vl_beta_app'),
    'inviter': ('vibelearning_beta', 'vl_beta_inviter'),
}


class GateError(ValueError):
    pass


def reject_libpq_environment(env):
    # Also reject PGPASSWORD, PGOPTIONS, PGPASSFILE, PGSYSCONFDIR, etc.
    if any(str(key).upper().startswith('PG') for key in env):
        raise GateError('gate_inherited_libpq_environment')


def connection_parameters(parsed, profile, env):
    """Validate parsed conninfo BEFORE constructing a pool/driver connection.

    Passwords, service, hostaddr, options, multi-host and URI extras are forbidden.
    Authentication is supplied separately, never by implicit libpq defaults.
    """
    reject_libpq_environment(env)
    if profile not in PROFILES:
        raise GateError('gate_unknown_profile')
    database, role = PROFILES[profile]
    expected = dict(host=str(SOCKET), port='55432', dbname=database, user=role)
    if dict(parsed) != expected:
        raise GateError('gate_exact_connection_profile_required')
    return {**expected, 'hostaddr': '', 'connect_timeout': 2,
            'application_name': 'vibelearning-m52-' + profile}


def checked_path(path, *, directory=False, absent=False, uid=None):
    """lstat every existing component; do not chmod or follow secret symlinks.

    Ancestors may be root-owned, but cannot be group/world writable. The target
    is owned by this UID and exactly 0700 (directory) or 0600 (regular file).
    """
    uid = os.getuid() if uid is None else uid
    path = Path(path)
    if not path.is_absolute() or '..' in path.parts:
        raise GateError('gate_absolute_path_required')
    for node in (*reversed(path.parents), path):
        try:
            info = node.lstat()
        except FileNotFoundError:
            continue
        if stat.S_ISLNK(info.st_mode):
            raise GateError('gate_symlink_forbidden')
        if info.st_uid not in (0, uid) or info.st_mode & 0o022:
            raise GateError('gate_unsafe_owner_or_permissions')
        if node != path and not stat.S_ISDIR(info.st_mode):
            raise GateError('gate_ancestor_not_directory')
    try:
        info = path.lstat()
    except FileNotFoundError:
        if absent:
            return None
        raise GateError('gate_required_path_absent') from None
    if absent:
        raise GateError('gate_existing_path_refused')
    kind = stat.S_ISDIR if directory else stat.S_ISREG
    mode = 0o700 if directory else 0o600
    if not kind(info.st_mode) or info.st_uid != uid or stat.S_IMODE(info.st_mode) != mode:
        raise GateError('gate_private_path_required')
    if not directory and info.st_nlink != 1:
        raise GateError('gate_hardlink_forbidden')
    return info


def credential_path(profile):
    if profile not in PASSFILES:
        raise GateError('gate_unknown_profile')
    # Only runtime uses stored credentials. Operators use separate TTY prompts.
    if profile != 'runtime':
        raise GateError('gate_operator_interactive_only')
    checked_path(PRIVATE, directory=True)
    checked_path(PASSFILES[profile])
    lines = PASSFILES[profile].read_text().splitlines()
    prefix = f'{SOCKET}:55432:vibelearning_beta:vl_beta_app:'
    if len(lines) != 1 or not lines[0].startswith(prefix) or not lines[0][len(prefix):]:
        raise GateError('gate_runtime_credential_scope')
    return str(PASSFILES[profile])


def classify_state(present, *, verified_restart=False, unexpected=False):
    """Metadata classification only; never claims catalog emptiness/role absence."""
    if unexpected:
        return 'UNKNOWN'
    if not any(present):
        return 'FRESH'
    if all(present) and verified_restart:
        return 'RESTART'
    return 'PARTIAL'


def validate_binary_evidence(evidence):
    """Evidence must come from a later approved version/hash probe, not a guess.

    Homebrew's opt symlink is resolved by that probe. It is NOT a permitted
    symlink in data/socket/credential paths.
    """
    if set(evidence) != {'major', 'resolved_bin', 'sha256'}:
        raise GateError('gate_binary_evidence_required')
    binary = Path(evidence['resolved_bin'])
    if (evidence['major'] != 17 or
        binary.parent.parent != Path('/opt/homebrew/Cellar/postgresql@17') or
        binary.name != 'bin' or len(evidence['sha256']) != 64 or
        any(c not in '0123456789abcdef' for c in evidence['sha256'])):
        raise GateError('gate_postgresql_17_binary_required')


def filesystem_preflight(binary_evidence):
    """Read-only inventory, not an activation executor. No receipt auto-minting.

    RESTART requires a separate owner-reviewed catalog/config/identity attestation
    and validate_live_files; this inventory alone deliberately returns PARTIAL.
    """
    validate_binary_evidence(binary_evidence)
    resources = (DATA.parent, DATA, SOCKET, LOG, PRIVATE, RECEIPT,
                 *PASSFILES.values(), PRIVATE / 'runtime.env')
    present = []
    try:
        for path in resources:
            try:
                path.lstat()
            except FileNotFoundError:
                checked_path(path, absent=True)
                present.append(False)
            else:
                checked_path(path, directory=path in (DATA.parent, DATA, SOCKET, PRIVATE))
                present.append(True)
        if SOCKET.exists() and any(SOCKET.iterdir()):
            # Never infer ownership from a socket filename or PID alone.
            return 'UNKNOWN'
    except (OSError, GateError):
        return 'UNKNOWN'
    return classify_state(present)


def validate_live_files():
    """Bind the SQL check to a private, previously owner-attested local cluster.

    The receipt is produced ONLY after future bootstrap verification of
    pg_control_system(), canonical data_directory, binary version and ACLs.
    It does not defend against replacement by malicious code running as owner.
    No server version/identity verification has been executed in the v2 task.
    """
    for directory in (DATA.parent, DATA, SOCKET, PRIVATE):
        checked_path(directory, directory=True)
    checked_path(RECEIPT)
    checked_path(DATA / 'postmaster.pid')
    try:
        receipt = json.loads(RECEIPT.read_text())
        pid = (DATA / 'postmaster.pid').read_text().splitlines()
        info = DATA.stat()
        if (receipt['plan'] != 'm52-local-activation-v2' or
            receipt['data_directory'] != str(DATA) or
            receipt['socket'] != str(SOCKET) or receipt['port'] != 55432 or
            receipt['major'] != 17 or
            not str(receipt['system_identifier']).isdigit() or
            receipt['device'] != info.st_dev or receipt['inode'] != info.st_ino or
            len(pid) < 6 or int(pid[0]) <= 0 or pid[1] != str(DATA) or
            pid[3] != '55432' or pid[4] != str(SOCKET)):
            raise GateError('gate_cluster_identity_unverified')
        if (DATA / 'PG_VERSION').is_symlink() or (DATA / 'PG_VERSION').read_text().strip() != '17':
            raise GateError('gate_cluster_identity_unverified')
        entries = {p.name for p in SOCKET.iterdir()}
        if entries != {'.s.PGSQL.55432', '.s.PGSQL.55432.lock'}:
            raise GateError('gate_unexpected_socket')
        lock = SOCKET / '.s.PGSQL.55432.lock'
        checked_path(lock)
        if lock.read_text().splitlines()[:5] != pid[:5]:
            raise GateError('gate_cluster_identity_unverified')
        socket_info = (SOCKET / '.s.PGSQL.55432').lstat()
        if (not stat.S_ISSOCK(socket_info.st_mode) or socket_info.st_uid != os.getuid()
                or stat.S_IMODE(socket_info.st_mode) != 0o700):
            raise GateError('gate_unexpected_socket')
        return int(pid[2])
    except (OSError, ValueError, KeyError, TypeError, IndexError):
        raise GateError('gate_cluster_identity_unverified') from None


def verify_connection(db, profile):
    """Read-only first statements, before any business write; driver dict rows.

    No broad pg_read_all_settings role is granted. Bootstrap alone performs the
    stronger system identifier + data_directory SQL attestation after approval.
    """
    started = validate_live_files()
    database, role = PROFILES[profile]
    row = db.execute("""SELECT current_database() AS database, current_user AS role,
      inet_server_addr() AS tcp, current_setting('port') AS port,
      current_setting('listen_addresses') AS listeners,
      current_setting('server_version_num')::int / 10000 AS major,
      floor(extract(epoch FROM pg_postmaster_start_time()))::bigint AS started,
      r.rolsuper, r.rolbypassrls, r.rolcreatedb, r.rolcreaterole, r.rolreplication,
      EXISTS(SELECT 1 FROM pg_auth_members m WHERE m.member=r.oid) AS memberships,
      EXISTS(SELECT 1 FROM pg_shdepend d WHERE d.refclassid='pg_authid'::regclass
        AND d.refobjid=r.oid AND d.deptype='o') AS owns_objects
      FROM pg_roles r WHERE r.rolname=current_user""").fetchone()
    if not row or any((row['database'] != database, row['role'] != role,
        row['tcp'] is not None, row['port'] != '55432', row['listeners'] != '',
        row['major'] != 17, row['started'] != started,
        profile in ('runtime','inviter') and row['owns_objects'],
        *(row[k] for k in ('rolsuper','rolbypassrls','rolcreatedb','rolcreaterole',
                           'rolreplication','memberships')))):
        raise GateError('gate_connected_target_rejected')
