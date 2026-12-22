"""Synthetic loopback HTTP benchmark. Never imports app.main or real environment files.
Test-only identity + SQLite are explicit substitutes, not production capacity evidence.
"""
import concurrent.futures
import json
from pathlib import Path
import platform
import resource
import socket
import sys
import tempfile
import threading
import time
from uuid import uuid4

ROOT=Path(__file__).resolve().parents[1]
sys.path[:0]=[str(ROOT/'backend'),str(ROOT/'backend/tests')]
import httpx
import uvicorn
from support.learning import make_test_app,TENANT
from app.learning_sync.service import Principal

def percentile(xs,p):
    xs=sorted(xs)
    return xs[min(len(xs)-1,int(len(xs)*p))] if xs else None

def main():
    results=[]
    with tempfile.TemporaryDirectory(prefix='m46-load-') as directory:
        for clients in [10,50,100]:
            principals={'Bearer synthetic-load-'+str(i):Principal(TENANT,str(uuid4())) for i in range(clients)}
            app,db,service=make_test_app(Path(directory)/f'{clients}.sqlite',principals)
            sock=socket.socket();sock.bind(('127.0.0.1',0));sock.listen(128)
            server=uvicorn.Server(uvicorn.Config(app,host='127.0.0.1',port=sock.getsockname()[1],access_log=False,log_level='error',timeout_graceful_shutdown=2))
            thread=threading.Thread(target=server.run,kwargs={'sockets':[sock]},daemon=True);thread.start()
            deadline=time.monotonic()+5
            while not server.started:
                if time.monotonic()>deadline:raise RuntimeError('local_server_start_failed')
                time.sleep(.01)
            latencies=[];statuses=[];lock=threading.Lock();start=time.perf_counter();rss0=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
            def client(index):
                h={'Authorization':'Bearer synthetic-load-'+str(index)}
                session=str(uuid4());e={'id':str(uuid4()),'idempotencyKey':str(uuid4()),'eventVersion':1,'eventType':'activity_opened','occurredAt':int(time.time()*1000),'payload':{}}
                with httpx.Client(base_url=f'http://127.0.0.1:{sock.getsockname()[1]}',timeout=5,trust_env=False) as c:
                    def request(method,path,body=None):
                        for attempt in range(4):
                            t=time.perf_counter();r=c.request(method,path,headers=h,json=body)
                            with lock:latencies.append((time.perf_counter()-t)*1000);statuses.append(r.status_code)
                            if r.status_code not in (429,503):return r
                            time.sleep(.02*(attempt+1))
                        return r
                    r=request('POST','/api/v1/learning/sessions',{'version':1,'sessionId':session,'generation':0,'topicId':'math-derivatives','conceptId':'secant-derivative','activityId':'mathDerivatives'})
                    if r.status_code!=200:return False
                    body={'version':1,'sessionId':session,'generation':0,'expectedRevision':0,'events':[e]}
                    first=request('POST','/api/v1/learning/events',body);second=request('POST','/api/v1/learning/events',body)
                    read=request('GET','/api/v1/learning/sessions/'+session)
                    if read.status_code==200:
                        assert read.json()['session']['user_id']==principals[h['Authorization']].user_id
                        assert len(read.json()['events'])<=1
                    return first.status_code==second.status_code==read.status_code==200
            try:
                with concurrent.futures.ThreadPoolExecutor(max_workers=clients) as pool:completed=list(pool.map(client,range(clients)))
                elapsed=time.perf_counter()-start
                with db.transaction() as connection:
                    duplicates=connection.execute('SELECT count(*) FROM (SELECT tenant_id,user_id,idempotency_key,count(*) n FROM learning_events GROUP BY tenant_id,user_id,idempotency_key HAVING n>1)').fetchone()[0]
                    events=connection.execute('SELECT count(*) FROM learning_events').fetchone()[0]
                errors=sum(s>=400 for s in statuses)
                results.append({'clients':clients,'requests':len(statuses),'durationSeconds':elapsed,'rps':len(statuses)/elapsed,'p50Ms':percentile(latencies,.5),'p95Ms':percentile(latencies,.95),'p99Ms':percentile(latencies,.99) if len(latencies)>=100 else None,'non2xx':errors,'errorRate':errors/len(statuses),'statusCounts':{str(s):statuses.count(s) for s in set(statuses)},'completedClients':sum(completed),'storedEvents':events,'duplicateKeys':duplicates,'peakSqliteConnections':db.peak,'rssHighWaterBefore':rss0,'rssHighWaterAfter':resource.getrusage(resource.RUSAGE_SELF).ru_maxrss})
            finally:
                server.should_exit=True;thread.join(5);sock.close()
                if thread.is_alive():raise RuntimeError('test_server_shutdown_failed')
    print(json.dumps({'scope':'loopback HTTP, synthetic fixed test identity, SQLite WAL local substitute; 4 operations/client plus bounded overload retries; not PostgreSQL, IdP, distributed admission, 100-real-learner or public capacity proof','machine':{'system':platform.system(),'machine':platform.machine(),'python':platform.python_version(),'rssUnit':'bytes on macOS, KiB on Linux'},'results':results},indent=2))
if __name__=='__main__':main()
