"""Explicit local pytest plugin: actual inventory/count receipts, no connection."""
import json,os
from target import ROOT
_reports={};_deselected=0

def pytest_deselected(items):
    global _deselected
    _deselected+=len(items)

def pytest_runtest_logreport(report):
    key=report.nodeid
    if report.failed:status='ERROR' if report.when!='call' else 'FAIL'
    elif report.skipped:status='SKIPPED'
    elif report.when=='call':status='PASS'
    else:return
    priority={'PASS':0,'SKIPPED':1,'FAIL':2,'ERROR':3}
    if key not in _reports or priority[status]>priority[_reports[key]]:_reports[key]=status

def pytest_sessionfinish(session,exitstatus):
    collect=session.config.option.collectonly
    receipt=dict(collected=session.testscollected,deselected=_deselected,child_pytest_exit=int(exitstatus),nodeids=[item.nodeid for item in session.items])
    if not collect:
        receipt.update(passed=sum(v=='PASS' for v in _reports.values()),failed=sum(v=='FAIL' for v in _reports.values()),errors=sum(v=='ERROR' for v in _reports.values()),skipped=sum(v=='SKIPPED' for v in _reports.values()),not_executed=session.testscollected-len(_reports),cases=_reports)
    path=ROOT/'evidence'/('collection.json' if collect else 'test-counts.json')
    fd=os.open(path,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600)
    with os.fdopen(fd,'w') as f:json.dump(receipt,f,indent=2);f.write('\n')
