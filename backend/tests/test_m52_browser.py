"""Owns both disposable PG and local HTTP fixture. Never runs the deployed main app or real Google."""
import os,socket,subprocess,threading,time
from pathlib import Path
from urllib.parse import urlencode
import httpx,pytest,uvicorn
from fastapi import Request
from fastapi.responses import RedirectResponse
from test_m52_account import account
from test_m48_postgres import cluster

def freeport():
    with socket.socket() as s:s.bind(('127.0.0.1',0));return s.getsockname()[1]

def test_browser_vertical_slice(account,tmp_path):
    s=account;backend,frontend=freeport(),freeport();origin=f'http://127.0.0.1:{frontend}';app=s['app'];s['identity'].frontend_origin=origin
    subjects={'a':dict(sub=s['state']['sub'],email=s['state']['email']),'b':dict(sub='synthetic-browser-b',email='synthetic-browser-b@example.invalid')}
    for name in ('b','math-derivatives','uniform-electric-field','reverse-linked-list','switch-a','switch-b','restart','logout-flight'):
        subjects[name]={'sub':'synthetic-browser-'+name,'email':'synthetic-browser-'+name+'@example.invalid'}
        s['state'].update(subjects[name]);s['invite']()
    s['state'].update(subjects['a'])
    @app.get('/api/__m52_oidc')
    def mocked_authorization(request:Request):
        q=request.query_params;s['state'].update(subjects[q.get('test_subject','a')]);s['state'].update(nonce=q['nonce'],challenge=q['code_challenge'])
        return RedirectResponse(origin+'/api/auth/google/callback?'+urlencode({'state':q['state'],'code':'synthetic-only'}),302)
    stop=threading.Event();holder={};restart_count=[0]
    @app.post('/api/__m52_restart')
    def restart():
        threading.Timer(.15,lambda:setattr(holder['server'],'should_exit',True)).start()
        return {'restarting':True}
    @app.get('/api/__m52_restart')
    def restarted():return {'count':restart_count[0]}
    def serve():
        while not stop.is_set():
            server=uvicorn.Server(uvicorn.Config(app,host='127.0.0.1',port=backend,log_level='error',access_log=False));holder['server']=server
            server.run()
            if stop.is_set():break
            from app.learning_sync.postgres import PostgresDatabase
            s['identity'].database.close()
            fresh=PostgresDatabase(f"host={s['cluster']['host']} dbname=postgres user=m48_app")
            s['identity'].database=fresh;s['service'].database=fresh;restart_count[0]+=1
    thread=threading.Thread(target=serve,daemon=True);thread.start()
    root=Path(__file__).resolve().parents[2];env={**os.environ,'LOCAL_MVP_BACKEND_URL':f'http://127.0.0.1:{backend}','M52_BROWSER_BASE_URL':origin,'M52_BROWSER_OUTPUT':str(tmp_path/'browser-output')}
    with (tmp_path/'vite.log').open('w') as log:
        vite=subprocess.Popen(['./node_modules/.bin/vite','--host','127.0.0.1','--port',str(frontend)],cwd=root/'frontend',env=env,stdout=log,stderr=log)
        try:
            for _ in range(100):
                try:
                    if httpx.get(origin,timeout=.2).status_code==200:break
                except httpx.HTTPError:pass
                time.sleep(.1)
            result=subprocess.run(['./node_modules/.bin/playwright','test','-c','playwright.m52.config.ts'],cwd=root/'frontend',env=env,capture_output=True,text=True,timeout=180)
            assert result.returncode==0,result.stdout+'\n'+result.stderr
            print(result.stdout)
        finally:
            vite.terminate();vite.wait(timeout=10);stop.set();holder['server'].should_exit=True;thread.join(timeout=10)
