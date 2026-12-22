"""Offline safety gate, never an infrastructure or provider activator."""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def main():
    v=json.loads((ROOT/'deploy/m48/release-gates.json').read_text())
    flags=['publicRegistration','externalAI','externalSearch','externalAnalytics','formalJudge','deploymentApproved']
    if v.get('version')!=1 or v.get('mode')!='preparation-only' or any(v.get(k) is not False for k in flags):raise SystemExit('unsafe_release_manifest')
    required=v.get('requiredBeforeLaunch')
    if not isinstance(required,list) or len(required)<9 or not all(isinstance(x,str) and x for x in required):raise SystemExit('missing_release_gates')
    print(json.dumps({'staticSafety':'passed','publicBetaReady':False,'launchBlockers':required}))
if __name__=='__main__':main()
