"""Read nonsecret local FastAPI Judge readiness. Never accepts or submits student code."""
import argparse,asyncio,json
from pathlib import Path
from urllib.parse import urlsplit
import httpx

async def check(base,probe=False):
    parsed=urlsplit(base)
    if parsed.scheme!='http' or parsed.hostname not in {'127.0.0.1','::1','localhost'} or parsed.username or parsed.password or parsed.query or parsed.fragment or parsed.path not in {'','/'}:
        raise ValueError('Use the local FastAPI HTTP URL, not the private execution-service URL')
    try:
        async with httpx.AsyncClient(base_url=base.rstrip('/'),timeout=15,trust_env=False,follow_redirects=False) as client:
            response=await client.post('/api/v2/cs/readiness',json={}) if probe else await client.get('/api/v2/cs/capabilities')
            if response.status_code!=200:return {'operational':False,'status':'backend_http_error','httpStatus':response.status_code}
            # Never print raw server messages, endpoint settings, headers or credentials.
            if len(response.content)>4096:raise ValueError('Oversized readiness result')
            value=response.json();state=value.get('readiness',{})
            fields=['configured','reachable','smokePassed','isolationAttested','ready']
            if value.get('schemaVersion')!=1 or any(type(state.get(k)) is not bool for k in fields):raise ValueError('Invalid readiness schema')
            status=state.get('status')
            if status not in {'disabled','configured','invalid_configuration','verification_required','checking','unreachable','incompatible','smoke_failed','result_unverified','ready','stale'}:raise ValueError('Invalid readiness state')
            return {'operational':value.get('executionEnabled') is True and state['ready'],'status':status,**{k:state[k] for k in fields},'securityCertification':False}
    except (httpx.HTTPError,ValueError,TypeError,KeyError):return {'operational':False,'status':'backend_unavailable_or_invalid'}

def main():
    parser=argparse.ArgumentParser();parser.add_argument('--base-url',default='http://127.0.0.1:8000');parser.add_argument('--probe',action='store_true',help='Request one rate-bounded server-controlled Python smoke probe, only if isolation was reviewed');parser.add_argument('--output');args=parser.parse_args()
    result=asyncio.run(check(args.base_url,args.probe));text=json.dumps(result,indent=2)
    if args.output:Path(args.output).write_text(text+'\n')
    print(text);return 0 if result['operational'] else 2
if __name__=='__main__':raise SystemExit(main())
