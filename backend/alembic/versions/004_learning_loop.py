"""M6.5 additive learning loop (events v3 outbox, bronze/silver/gold). Downgrade needs a reviewed data plan."""
from pathlib import Path
from alembic import op
revision='004'
down_revision='003'
branch_labels=None
depends_on=None
def upgrade():
    op.get_bind().connection.driver_connection.execute((Path(__file__).resolve().parents[2]/'migrations/004_learning_loop.up.sql').read_text())
def downgrade():
    raise RuntimeError('M6.5 learning-loop rollback is not automatic: the outbox holds learner events; review export/erase first')
