"""Scheduled job: run the ETL, then check that sign-in works. A non-zero exit makes the host email the owner."""
import json, os, sys, urllib.request
import psycopg
from app.learning_loop import etl
from app.learning_sync.hosted import database_kwargs

def main():
    failed = []
    try:
        with psycopg.connect(**database_kwargs(os.environ, 'vl_etl', 'VL_ETL_PASSWORD'), connect_timeout=10) as conn: print(json.dumps({'event': 'etl', **etl.run(conn, predictor=None)}))
    except Exception as e: failed.append('etl:' + (getattr(e, 'sqlstate', None) or type(e).__name__))
    try:
        with urllib.request.urlopen(f"http://{os.environ['WEB_HOSTPORT']}/api/v1/learning/readiness", timeout=10) as r:
            if json.load(r).get('ready') is not True: raise ValueError
    except Exception as e: failed.append('accounts:' + type(e).__name__)
    if failed: print(json.dumps({'event': 'job_failed', 'checks': failed}), file=sys.stderr); return 1
    return 0

if __name__ == '__main__': sys.exit(main())
