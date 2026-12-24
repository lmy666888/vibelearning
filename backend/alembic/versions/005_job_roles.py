"""M7.1 additive row-level policies for the ETL and backup roles. No table or data changes."""
from pathlib import Path
from alembic import op
revision='005'
down_revision='004'
branch_labels=None
depends_on=None
def upgrade():
    op.get_bind().connection.driver_connection.execute((Path(__file__).resolve().parents[2]/'migrations/005_job_roles.up.sql').read_text())
def downgrade():
    op.get_bind().connection.driver_connection.execute('''DO $$ DECLARE p record; BEGIN
      FOR p IN SELECT schemaname,tablename,policyname FROM pg_policies WHERE policyname IN ('backup_read','etl_job','etl_read','etl_mark') LOOP
       EXECUTE format('DROP POLICY %I ON %I.%I',p.policyname,p.schemaname,p.tablename); END LOOP; END $$;
      DELETE FROM learning.schema_migrations WHERE version=5;''')
