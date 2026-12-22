from pathlib import Path
from alembic import op
revision='002'
down_revision='001'
branch_labels=None
depends_on=None
def upgrade():
    op.get_bind().connection.driver_connection.execute((Path(__file__).resolve().parents[2]/'migrations/002_operations.up.sql').read_text())
def downgrade():
    # Keep v1 learning data; disable application traffic before rollback.
    op.get_bind().exec_driver_sql('''DROP SCHEMA ai_operations CASCADE;
      DROP TABLE learning.revoked_tokens,learning.rate_counters,learning.identity_bindings;
      DELETE FROM learning.schema_migrations WHERE version=2;''')
