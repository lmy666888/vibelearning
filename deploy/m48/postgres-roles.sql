-- Operator-reviewed preparation only. Run after migrations using a separate owner, never app startup.
-- Passwords/TLS/network allowlists belong to the deployment secret manager, not this file.
-- Roles start NOLOGIN. Activation needs separate approval and real provider/network verification.
CREATE ROLE vibelearning_app NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
CREATE ROLE vibelearning_budget NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
GRANT USAGE ON SCHEMA learning TO vibelearning_app,vibelearning_budget;
GRANT SELECT ON public.alembic_version TO vibelearning_app;
GRANT SELECT ON learning.identity_bindings TO vibelearning_app;
GRANT SELECT,INSERT,UPDATE,DELETE ON learning.users,learning.learning_sessions,
 learning.learning_events,learning.learning_progress,learning.assessment_attempts,
 learning.user_preferences,learning.feedback,learning.deletion_receipts,
 learning.revoked_tokens,learning.rate_counters TO vibelearning_app;
GRANT USAGE ON SCHEMA ai_operations TO vibelearning_budget;
GRANT SELECT,UPDATE ON ai_operations.control TO vibelearning_budget;
GRANT SELECT,INSERT,UPDATE ON ai_operations.counters,ai_operations.reservations TO vibelearning_budget;
-- After 002 downgrade/upgrade these grants must be re-applied to recreated tables/schema.
-- For existing roles, review and run GRANT lines; do not drop/recreate roles or grant admin membership.
