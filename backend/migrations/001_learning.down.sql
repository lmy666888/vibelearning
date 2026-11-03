-- Destructive, only after explicit data-loss/backup approval in a future deployment.
-- Local repeatability verifier uses an isolated synthetic database only.
BEGIN;
SELECT pg_advisory_xact_lock(460001);
DROP TABLE IF EXISTS learning.ai_usage_ledger, learning.feedback, learning.user_preferences,
 learning.deletion_receipts, learning.assessment_attempts, learning.learning_events,
 learning.learning_progress, learning.learning_sessions, learning.users;
DELETE FROM learning.schema_migrations WHERE version=1;
COMMIT;
