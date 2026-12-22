"""Bounded child capture and safe receipts. Inert at import; no auth/lifecycle API."""
import hashlib,json,os,re,selectors,subprocess,time
from pathlib import Path

class ChildFailed(RuntimeError):
    def __init__(self,returncode,category):self.returncode=returncode;self.category=category;super().__init__('v2_child_failed')

def safe_output(raw):
    if isinstance(raw,bytes):raw=raw.decode('utf-8','replace')
    kept=[];omitted=0
    for line in raw.splitlines():
        s=line.strip()
        if re.fullmatch(r'collected [0-9]+ items?',s) or re.fullmatch(r'[0-9]+ tests? collected in [0-9.]+s',s):kept.append(s)
        elif re.fullmatch(r'(?:[0-9]+ (?:passed|failed|errors?|skipped|deselected)(?:, )?)+(?: in [0-9.]+s)?',s):kept.append(s)
        elif re.fullmatch(r'[.FEs]+(?:[ \t]+\[[ \t]*[0-9]{1,3}%\])?',s):kept.append(s)
        else:omitted+=1
    return dict(text='\n'.join(kept)[:32768],omitted_lines=omitted)

def bounded_capture(args,*,env,cwd=None,timeout=180,limit=32768,popen=subprocess.Popen,clock=time.monotonic):
    """Drain both pipes; retain only limit bytes/stream. Signal only owned child.

    No process runs until this function is explicitly called after plan approval.
    PostgreSQL daemon stop is separately identity-guarded by the operator.
    """
    p=popen([str(a) for a in args],env=env,cwd=cwd,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
    captures={'stdout':bytearray(),'stderr':bytearray()};sizes={'stdout':0,'stderr':0};deadline=clock()+timeout;timed_out=False
    with selectors.DefaultSelector() as select:
        for key,pipe in [('stdout',p.stdout),('stderr',p.stderr)]:select.register(pipe,selectors.EVENT_READ,key)
        while select.get_map():
            if clock()>deadline and p.poll() is None:
                timed_out=True;p.terminate()
                try:p.wait(timeout=2)
                except subprocess.TimeoutExpired:p.kill();p.wait(timeout=2)
                deadline=clock()+2
            events=select.select(.1)
            for event,_ in events:
                part=os.read(event.fileobj.fileno(),65536);key=event.data
                if not part:select.unregister(event.fileobj);event.fileobj.close();continue
                sizes[key]+=len(part);remaining=limit-len(captures[key]);captures[key].extend(part[:max(0,remaining)])
            if p.poll() is not None and not events and clock()>deadline:
                # No hanging on pipe holders; receipt records timeout/truncation.
                timed_out=True;break
    code=p.wait(timeout=2)
    return dict(returncode=code,category='TIMEOUT' if timed_out else 'SUCCESS' if code==0 else 'CHILD_NONZERO',stdout=bytes(captures['stdout']),stderr=bytes(captures['stderr']),stdout_bytes=sizes['stdout'],stderr_bytes=sizes['stderr'],stdout_truncated=sizes['stdout']>limit,stderr_truncated=sizes['stderr']>limit)

def persist_child(path,result,*,program,stage):
    if type(result['returncode']) is not int:raise ValueError('v2_numeric_child_code_required')
    receipt={k:v for k,v in result.items() if k not in ('stdout','stderr')}
    receipt.update(program=program,stage=stage,stdout=safe_output(result['stdout']),stderr=safe_output(result['stderr']))
    fd=os.open(path,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600)
    with os.fdopen(fd,'w') as f:json.dump(receipt,f,indent=2);f.write('\n');f.flush();os.fsync(f.fileno())
    # Callers may inspect raw bounded outputs only for fixed metadata parsing,
    # never publish them or arbitrary exceptions. Failed codes always propagate.
    if result['returncode']!=0 or result['category']!='SUCCESS':raise ChildFailed(result['returncode'],result['category'])
    return receipt
