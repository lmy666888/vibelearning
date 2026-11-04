"""No implicit environment/credential lookup. Operator supplies a connection explicitly."""
from alembic import context
connection = context.config.attributes.get('connection')
if connection is None:
    raise RuntimeError('explicit_migration_connection_required')
context.configure(connection=connection, transactional_ddl=True)
with context.begin_transaction():
    context.run_migrations()
