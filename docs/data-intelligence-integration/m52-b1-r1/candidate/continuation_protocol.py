"""Offline protocol/evidence candidate. No process, database or lifecycle API.

An actual operator adapter and any fixture-isolation changes require separate
review/approval. These functions cannot start or connect to a cluster.
"""
import hashlib,json,re,xml.etree.ElementTree as ET
from pathlib import Path

STEPS=('verify-inputs','attest-stopped','start-existing','attest-live-head','verify-security','run27','require27','snapshot-before','restart-existing','compare-after','collect-safe-evidence','stop-existing','preserve','acceptance')


def require_target(actual,expected,*,running):
    keys=('system_id','root','data','socket','port','database','uid','root_inode','root_device','data_inode','data_device','config_hashes','binary_hashes')
    if any(actual.get(k)!=expected.get(k) or k not in expected for k in keys):raise ValueError('continuation_identity_mismatch')
    if actual.get('tcp_enabled') is not False or actual.get('running') is not running:raise ValueError('continuation_transport_or_state_mismatch')
    if running and (type(actual.get('pid')) is not int or actual['pid']<=0 or actual.get('process_owned') is not True):raise ValueError('continuation_process_identity_mismatch')


def initial_attempt(*,original_plan_sha,original_failure_sha,continuation_plan_sha,attempt_id):
    for sha in (original_plan_sha,original_failure_sha,continuation_plan_sha):
        if not re.fullmatch('[0-9a-f]{64}',sha):raise ValueError('continuation_reference_required')
    if not re.fullmatch('r1-[a-z0-9-]{1,60}',attempt_id):raise ValueError('continuation_attempt_id_required')
    return dict(attempt_id=attempt_id,original_plan_sha=original_plan_sha,original_failure_sha=original_failure_sha,continuation_plan_sha=continuation_plan_sha,next_step=0,status='PENDING',history=[])


def advance(attempt,step,*,passed,execution_approved,blocking_decisions):
    if execution_approved is not True or blocking_decisions:raise ValueError('continuation_approval_or_fixture_review_required')
    if attempt['status']=='FAIL' or attempt['next_step']>=len(STEPS) or STEPS[attempt['next_step']]!=step:raise ValueError('continuation_failed_or_out_of_order')
    result={**attempt,'history':[*attempt['history'],{'step':step,'status':'PASS' if passed else 'FAIL'}]}
    result['status']='PASS' if passed and result['next_step']==len(STEPS)-1 else 'IN_PROGRESS' if passed else 'FAIL'
    if passed:result['next_step']+=1
    return result


def require_all27(counts):
    expected=dict(collected=27,passed=27,failed=0,errors=0,skipped=0,deselected=0)
    if counts!=expected:raise ValueError('continuation_all27_required')


def sanitize_output(raw,limit=32768):
    if not isinstance(raw,(str,bytes)):raise TypeError('child_output_type')
    raw=raw.encode() if isinstance(raw,str) else raw
    clipped=raw[:limit].decode('utf-8','replace');safe=[];omitted=0
    for line in clipped.splitlines():
        # Summaries only; no arbitrary traceback/message/DSN/row/token content.
        if re.fullmatch(r'collected [0-9]+ items?',line.strip()):safe.append(line.strip())
        elif re.fullmatch(r'(?:[0-9]+ (?:passed|failed|errors?|skipped|deselected)(?:, )?)+(?: in [0-9.]+s)?',line.strip()):safe.append(line.strip())
        elif re.fullmatch(r'[.FEs]+(?:[ \t]+\[[ \t]*[0-9]{1,3}%\])?',line.strip()) and line.strip():safe.append(line.strip())
        else:omitted+=1
    return dict(text='\n'.join(safe)[:limit],omitted_lines=omitted,truncated=len(raw)>limit,input_bytes=len(raw))


class ChildStageFailed(RuntimeError):
    def __init__(self,code):self.returncode=code;super().__init__('continuation_child_failed')


def record_child_result(directory,*,returncode,stdout,stderr,junit_source):
    """Persist numeric failure before propagating. Future private destination only.

    Caller must independently validate exact target/source/parent/modes. The
    original JUnit stays in its original private location; only its hash, safe
    case names and statuses are exported. No historical log reconstruction.
    """
    if type(returncode) is not int:raise ValueError('numeric_child_returncode_required')
    directory=Path(directory)
    receipt=dict(returncode=returncode,stdout=sanitize_output(stdout),stderr=sanitize_output(stderr),stage='run27',category='SUCCESS' if returncode==0 else 'CHILD_NONZERO',junit_status='MISSING',junit_cases=[])
    if junit_source is not None:
        p=Path(junit_source)
        try:
            if not p.exists():receipt['junit_status']='MISSING'
            elif p.is_symlink() or p.stat().st_size>8*1024*1024:receipt['junit_status']='UNSAFE_OR_OVERSIZE'
            else:
                data=p.read_bytes();receipt['junit_sha256']=hashlib.sha256(data).hexdigest();receipt['junit_status']='PRESENT'
                try:
                    root=ET.fromstring(data)
                    for case in root.iter('testcase'):
                        name=case.get('name','')
                        receipt['junit_cases'].append({'name':name if re.fullmatch(r'test_[A-Za-z0-9_\[\]-]{1,160}',name) else 'REDACTED_CASE_NAME','status':'FAIL' if case.find('failure') is not None or case.find('error') is not None else 'SKIPPED' if case.find('skipped') is not None else 'PASS'})
                except ET.ParseError:receipt['junit_status']='INVALID_XML'
        except OSError:receipt['junit_status']='UNREADABLE'
    # Exclusive write; no overwrite of earlier attempts. No actual raw output saved.
    with (directory/'child-result.json').open('x') as f:json.dump(receipt,f,indent=2);f.write('\n')
    if returncode!=0:raise ChildStageFailed(returncode)
    return receipt
