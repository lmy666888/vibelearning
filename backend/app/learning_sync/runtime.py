"""Explicit PostgreSQL composition shared by legacy bearer and Google BFF adapters.
No synthetic identity flags or implicit migrations are provided.
"""
from dataclasses import dataclass
from .identity import IdentityService
from .postgres import PostgresLearningService
from .service import SyncError
from .schema_contract import admits_head, expected_registry_rows, REGISTRY_COLUMNS
@dataclass
class LearningRuntime:
    identity:IdentityService
    learning:PostgresLearningService
    def readiness(self):
        with self.learning.database.transaction() as db:
            row=db.execute('SELECT version_num FROM public.alembic_version').fetchone()
            account=hasattr(self.identity,'authenticate_request')
            if not row or not admits_head(row['version_num'],account=account):raise SyncError('migration_required',503)
            if account:
                from .account_contracts import CATALOG
                rows=db.execute('SELECT activity_id,content_revision,assessment_revision,lesson_id,release_id FROM learning.content_revisions').fetchall()
                if {tuple(r[c] for c in REGISTRY_COLUMNS) for r in rows}!=expected_registry_rows(CATALOG):raise SyncError('content_registry_unavailable',503)
        return dict(version=1,ready=True,identityReady=True,postgresRepositoryReady=True,distributedAdmissionReady=True,
          registrationEnabled=False,anonymousLearning='local-only',blockers=[],scope='configured resource server; sign-in UI/provider enrollment are separate gates')
    def close(self):
        if hasattr(self.identity,'close'):self.identity.close()
        self.learning.database.close()
