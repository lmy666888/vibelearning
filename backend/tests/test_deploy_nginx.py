"""Static checks of the web server config, plus a real nginx run when nginx is installed."""
import os, re, shutil, socket, subprocess, time
from pathlib import Path
import httpx, pytest

ROOT = Path(__file__).resolve().parents[2]
ACCOUNT, STATIC = ((ROOT / 'deploy' / n).read_text() for n in ('nginx.conf', 'nginx.static.conf'))

def test_both_configs_share_headers_caching_and_fallback():
    headers = lambda s: re.findall(r'^    add_header .*$', s, re.M)
    assert len(headers(ACCOUNT)) == 5 and headers(ACCOUNT) == headers(STATIC)
    for s in (ACCOUNT, STATIC):
        assert 'immutable' in s and 'default "no-cache";' in s
        assert 'location /assets/ { try_files $uri =404; }' in s and 'location / { try_files $uri $uri/ /index.html; }' in s
        # add_header inside a location would silently drop the server-level security headers there.
        assert not re.search(r'^        add_header', s, re.M)

def test_accountless_config_never_proxies():
    assert 'proxy_pass' not in STATIC and re.search(r'location /api/ \{[^\n]*return 404', STATIC)
    assert 'proxy_pass http://backend:8000;' in ACCOUNT

@pytest.mark.skipif(not shutil.which('nginx'), reason='nginx not installed; npm run test:local checks it in Docker')
def test_static_config_in_a_real_nginx(tmp_path):
    with socket.socket() as s: s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]
    html = tmp_path / 'html'; (html / 'assets').mkdir(parents=True); (html / 'index.html').write_text('<!doctype html>shell'); (html / 'assets/a-1234.js').write_text('1')
    site = STATIC.replace('listen 8080', f'listen 127.0.0.1:{port}').replace('/usr/share/nginx/html', str(html))
    conf = tmp_path / 'nginx.conf'; conf.write_text(f'daemon off; pid {tmp_path}/pid; error_log {tmp_path}/err; events {{}} http {{ types {{ text/html html; text/javascript js; }}\n{site}\n}}')
    p = subprocess.Popen(['nginx', '-p', str(tmp_path), '-c', str(conf)], env={'PATH': os.environ['PATH']})
    try:
        c = httpx.Client(base_url=f'http://127.0.0.1:{port}')
        for _ in range(50):
            try: c.get('/'); break
            except httpx.HTTPError: time.sleep(.1)
        deep, asset, gone, api = (c.get(x) for x in ('/interactive/pl-stack-heap', '/assets/a-1234.js', '/assets/old.js', '/api/auth/me'))
        assert 'shell' in deep.text and deep.headers['cache-control'] == 'no-cache' and "default-src 'self'" in deep.headers['content-security-policy']
        assert 'immutable' in asset.headers['cache-control'] and gone.status_code == 404 and 'cache-control' not in gone.headers
        assert api.status_code == 404 and api.json() == {'detail': {'code': 'no_backend'}}
    finally: p.terminate(); p.wait(timeout=10)
