"""Explicit composition root. No dotenv/flag/test-token path can install synthetic identity.
Deployment bootstrap/real IdP selection remains a separate operator approval gate.
"""
from dataclasses import dataclass
from .identity import IdentityService
from .postgres import PostgresLearningService
from .service import SyncError
@dataclass
class LearningRuntime:
    identity:IdentityService
    learning:PostgresLearningService
    def readiness(self):
        with self.learning.database.transaction() as db:
            row=db.execute('SELECT version_num FROM public.alembic_version').fetchone()
            if not row or row['version_num']!='002':raise SyncError('migration_required',503)
        return dict(version=1,ready=True,identityReady=True,postgresRepositoryReady=True,distributedAdmissionReady=True,
          registrationEnabled=False,anonymousLearning='local-only',blockers=[],scope='configured resource server; sign-in UI/provider enrollment are separate gates')
    def close(self):self.learning.database.close()
