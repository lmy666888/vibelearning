-- M7.1 job access without BYPASSRLS, which managed PostgreSQL services often do not offer. Additive only.
-- Row-level security stays forced on every learner table. These policies apply only to a session whose current
-- role has exactly this name; the API role never matches. Table privileges are still needed on top (app/hosted_db.py).
--   vl_etl    : reads learner facts, marks outbox rows, writes gold.
--   vl_backup : reads everything for pg_dump. Every table with RLS needs its policy, or a dump would miss rows.
DO $policy$
DECLARE t record;
BEGIN
 FOR t IN SELECT n.nspname,c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
   WHERE c.relkind='r' AND c.relrowsecurity AND n.nspname IN ('learning','gold') LOOP
  EXECUTE format('CREATE POLICY backup_read ON %I.%I FOR SELECT USING (current_user=''vl_backup'')',t.nspname,t.relname);
  IF t.nspname='gold' THEN
   EXECUTE format('CREATE POLICY etl_job ON gold.%I USING (current_user=''vl_etl'') WITH CHECK (current_user=''vl_etl'')',t.relname);
  END IF;
 END LOOP;
END $policy$;
CREATE POLICY etl_read ON learning.users FOR SELECT USING (current_user='vl_etl');
CREATE POLICY etl_read ON learning.learning_sessions FOR SELECT USING (current_user='vl_etl');
CREATE POLICY etl_read ON learning.learning_events FOR SELECT USING (current_user='vl_etl');
CREATE POLICY etl_read ON learning.event_outbox FOR SELECT USING (current_user='vl_etl');
CREATE POLICY etl_mark ON learning.event_outbox FOR UPDATE USING (current_user='vl_etl') WITH CHECK (current_user='vl_etl');
INSERT INTO learning.schema_migrations(version,name) VALUES(5,'job-roles');
