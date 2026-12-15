"""Pure diagnostic classification; never opens a connection or changes auth."""
import re
from psycopg import OperationalError

_SOCKET=re.compile(r'\bon socket "([^"\r\n]+)"')
_ROLE=re.compile(r'\bfor user "([^"\r\n]+)"')
_REJECTION=re.compile(r'connection failed: connection to server on socket "([^"\r\n]+)" failed: FATAL:[ \t]+password authentication failed for user "([^"\r\n]+)"\n?')


def is_password_rejection(error, *, role, socket_path, target_attested):
    if target_attested is not True or not isinstance(error,OperationalError):return False
    if not isinstance(role,str) or not role or not isinstance(socket_path,str) or not socket_path.startswith('/'):return False
    code=error.sqlstate
    if code not in (None,'28P01'):return False
    text=str(error)
    if len(text)>4096:return False
    sockets=_SOCKET.findall(text);roles=_ROLE.findall(text)
    if any(p!=socket_path for p in sockets) or any(r!=role for r in roles):return False
    if code=='28P01':return True  # authoritative code, only after independent target attestation
    match=_REJECTION.fullmatch(text)
    return bool(match and match.groups()==(socket_path,role))
