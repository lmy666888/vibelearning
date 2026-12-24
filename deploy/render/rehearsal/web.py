"""app.hosted unchanged except for the identity provider: Google is replaced by the pretend one from deploy/local.
Never part of the image; refuses any origin other than this computer."""
import os, sys
from urllib.parse import urlparse
sys.path[:0] = ['/app/backend', '/app/local']
from app.learning_sync import account_config, hosted as profile
from app import hosted
from identity import LocalIdentity, LocalProvider

origin = profile.public_origin(os.environ)
if urlparse(origin).hostname != 'localhost': raise SystemExit('The rehearsal is for this computer only.')
provider = LocalProvider(origin)
account_config.GoogleOIDC = lambda *a: provider.oidc
profile.BFFIdentity = LocalIdentity
os.environ['FRONTEND_ORIGINS'] = origin
from app.main import app
app.include_router(provider.router)
hosted.main()
