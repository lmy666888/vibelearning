"""The image's own start.py, with web.py in place of app.hosted."""
import sys
sys.path.insert(0, '/app')
import start
sys.exit(start.main([sys.executable, '/rehearsal-code/web.py']))
