"""Read-only inventory. No installation, service startup, credentials or student code.
Run manually inside an APPROVED dedicated guest; not an isolation certification.
"""
import argparse,json,platform,shutil,subprocess
from pathlib import Path

def collect():
    linux=platform.system()=='Linux';machine=platform.machine()
    result={'schemaVersion':1,'linux':linux,'architecture':machine,'kernel':platform.release(),
            'cgroupV2Present':Path('/sys/fs/cgroup/cgroup.controllers').exists() if linux else None,
            'dockerPresent':shutil.which('docker') is not None,'dockerReachable':False,
            'runtimeNames':[],'approvedDedicatedGuest':False,'isolationVerified':False,
            'studentExecutionAllowed':False}
    if linux and result['dockerPresent']:
        try:
            done=subprocess.run(['docker','info','--format','{{json .Runtimes}}'],capture_output=True,text=True,timeout=5,check=True)
            result['runtimeNames']=sorted(json.loads(done.stdout).keys());result['dockerReachable']=True
        except (subprocess.SubprocessError,ValueError,OSError):pass
    # Deliberately never returns an operational/security pass from mere inventory.
    return result

def main():
    p=argparse.ArgumentParser();p.add_argument('--output');args=p.parse_args();result=collect();data=json.dumps(result,indent=2)+'\n'
    if args.output:Path(args.output).write_text(data)
    print(data,end='');return 2
if __name__=='__main__':raise SystemExit(main())
