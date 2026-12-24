"""Starts the API and nginx. If either one stops, so does the container, and the host restarts it."""
import os, signal, subprocess, sys, time, urllib.request

def main(command=(sys.executable, '-m', 'app.hosted')):
    api = subprocess.Popen(command, cwd='/app/backend'); children = [api]
    stop = lambda *_: [c.terminate() for c in children]
    signal.signal(signal.SIGTERM, stop); signal.signal(signal.SIGINT, stop)
    for _ in range(300):  # nginx opens the public port only once the API answers
        if api.poll() is not None: return 1
        try: urllib.request.urlopen('http://127.0.0.1:8000/api/live', timeout=1).close(); break
        except OSError: time.sleep(.1)
    # nginx only needs its own settings, never the application's secrets.
    children.append(subprocess.Popen(['nginx'], env={'PATH': os.environ['PATH']}))
    while all(c.poll() is None for c in children): time.sleep(.5)
    stop()
    for c in children:
        try: c.wait(timeout=20)
        except subprocess.TimeoutExpired: c.kill()
    return 1

if __name__ == '__main__': sys.exit(main())
