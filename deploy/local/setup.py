"""Local demo database: migrations, a least-privilege app role and one invited demo learner. Safe to repeat.
Local only. Connects as the owner of the private Compose database (or a throwaway one)."""
import os, sys
from uuid import uuid4
from pathlib import Path
sys.path.insert(0, os.getenv('VIBELEARNING_BACKEND', '/app/backend'))
import psycopg
from psycopg.conninfo import conninfo_to_dict
from sqlalchemy import URL, create_engine
from app.learning_sync.bff import email_hash
from app.learning_sync.migrations import migrate
sys.path.insert(0, str(Path(__file__).parent))
from identity import DEMO_EMAIL, TENANT

def main():
    dsn = os.environ['LOCAL_OWNER_DSN']; c = conninfo_to_dict(dsn)
    query = {k: str(c[k]) for k in ('host', 'port') if c.get(k)}
    engine = create_engine(URL.create('postgresql+psycopg', username=c['user'], database=c['dbname'], query=query))
    with engine.begin() as connection: migrate(connection)
    engine.dispose()
    with psycopg.connect(dsn) as db:
        db.execute("""DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='vl_app') THEN
          CREATE ROLE vl_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS; END IF; END $$""")
        db.execute('GRANT USAGE ON SCHEMA learning,gold TO vl_app')
        db.execute('GRANT SELECT ON public.alembic_version TO vl_app')
        db.execute('GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA learning TO vl_app')
        db.execute('GRANT SELECT ON ALL TABLES IN SCHEMA gold TO vl_app')
        known = db.execute('SELECT 1 FROM learning.invitations WHERE tenant_id=%s AND email_hash=%s', (TENANT, email_hash(DEMO_EMAIL))).fetchone()
        if not known:
            db.execute("INSERT INTO learning.invitations(id,tenant_id,email_hash,expires_at,created_by) VALUES(%s,%s,%s,now()+interval '10 years','local-demo')", (uuid4(), TENANT, email_hash(DEMO_EMAIL)))
    print('Local database ready.')

if __name__ == '__main__': main()
