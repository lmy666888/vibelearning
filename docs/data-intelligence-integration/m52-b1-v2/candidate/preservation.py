"""Read-only source/reference hashes and V1 filesystem metadata. No DB API."""
import hashlib,stat
from pathlib import Path

def sha256(path):
    out=hashlib.sha256()
    with Path(path).open('rb') as f:
        for part in iter(lambda:f.read(1024*1024),b''):out.update(part)
    return out.hexdigest()

def verify_metadata(entries):
    for name,expected in entries.items():
        s=Path(name).lstat()
        if stat.S_ISLNK(s.st_mode):raise ValueError('v1_preservation_symlink')
        observed=dict(inode=s.st_ino,device=s.st_dev,uid=s.st_uid,mode=stat.S_IMODE(s.st_mode),size=s.st_size,mtime_ns=s.st_mtime_ns)
        if observed!=expected:raise ValueError('v1_preservation_metadata_changed')


def verify_files(root,entries):
    for name,expected in entries.items():
        p=Path(name) if Path(name).is_absolute() else Path(root)/name
        if p.is_symlink() or sha256(p)!=expected:raise ValueError('preservation_hash_changed')
