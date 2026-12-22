"""M5.2 additive account learning; downgrade intentionally requires a reviewed data plan."""
from pathlib import Path
from alembic import op
revision='003'
down_revision='002'
branch_labels=None
depends_on=None
def upgrade():
    op.get_bind().connection.driver_connection.execute((Path(__file__).resolve().parents[2]/'migrations/003_account_learning.up.sql').read_text())
def downgrade():
    raise RuntimeError('M52 destructive schema rollback is not automatic; disable runtime and review backup/retention plan')
