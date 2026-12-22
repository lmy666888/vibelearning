"""Adopt existing version 1 SQL without rewriting its history."""
from pathlib import Path
from alembic import op
revision='001'
down_revision=None
branch_labels=None
depends_on=None
def upgrade():
    source=(Path(__file__).resolve().parents[2]/'migrations/001_learning.up.sql').read_text()
    # Original file owns BEGIN/COMMIT for psql. Alembic owns the transaction here.
    source=source.replace('BEGIN;\nSELECT pg_advisory_xact_lock', 'SELECT pg_advisory_xact_lock',1)
    assert source.rstrip().endswith('COMMIT;')
    # No parameters: preserve PostgreSQL format('%I') literals in the original SQL.
    op.get_bind().connection.driver_connection.execute(source.rstrip()[:-7])
def downgrade():
    # Destructive full-schema rollback is never an automatic application action.
    raise RuntimeError('foundation_rollback_requires_backup_restore_approval')
