-- Read-only proposed fresh-database inspection. NOT EXECUTED.
-- Run only AFTER Gate DB approval + verified bootstrap identity on the new
-- cluster + explicit migration-role connection. Never a cluster discovery tool.
-- psql must use -X -v ON_ERROR_STOP=1 -f, not interactive paste-and-continue.
BEGIN READ ONLY;
DO $fresh$
DECLARE db_oid oid := (SELECT oid FROM pg_database WHERE datname=current_database());
BEGIN
 IF current_database()<>'vibelearning_beta' OR current_user<>'vl_migrator'
    OR inet_server_addr() IS NOT NULL OR current_setting('port')<>'55432'
    OR current_setting('listen_addresses')<>''
    OR current_setting('server_version_num')::integer/10000<>17 THEN
  RAISE EXCEPTION 'exact_private_migration_target_required';
 END IF;
 IF (SELECT datdba FROM pg_database WHERE oid=db_oid)<>(SELECT oid FROM pg_roles WHERE rolname=current_user) THEN
  RAISE EXCEPTION 'migration_database_owner_required';
 END IF;
 -- Template0 baseline: only built-in namespaces and public; plpgsql is the
 -- sole allowed default extension. A changed local template is NOT trusted.
 IF EXISTS(SELECT FROM pg_namespace WHERE nspname NOT IN
     ('pg_catalog','pg_toast','information_schema','public'))
 OR EXISTS(SELECT FROM pg_extension WHERE extname<>'plpgsql')
 OR (SELECT count(*) FROM pg_extension WHERE extname='plpgsql'
     AND extnamespace='pg_catalog'::regnamespace AND extversion='1.0')<>1 THEN
  RAISE EXCEPTION 'unexpected_schema_or_extension';
 END IF;
 -- Ownership dependency inventory catches tables/views/matviews/sequences,
 -- functions/procedures, types/domains, operators, collations, conversions,
 -- foreign servers/wrappers, publications, event triggers, statistics, etc.
 -- Do not limit the check to pg_tables or only three planned schemas.
 -- Only the stock public namespace + stock plpgsql extension are allowed.
 IF EXISTS(SELECT FROM pg_shdepend d
    WHERE d.dbid=db_oid AND d.deptype='o'
      AND NOT (d.classid='pg_namespace'::regclass AND d.objid='public'::regnamespace)
      AND NOT (d.classid='pg_extension'::regclass AND d.objid=
        (SELECT oid FROM pg_extension WHERE extname='plpgsql'))
      AND NOT EXISTS(SELECT FROM pg_depend e WHERE e.classid=d.classid AND e.objid=d.objid
        AND e.objsubid=d.objsubid AND e.deptype='e' AND e.refclassid='pg_extension'::regclass
        AND e.refobjid=(SELECT oid FROM pg_extension WHERE extname='plpgsql'))) THEN
  RAISE EXCEPTION 'unexpected_owned_database_object';
 END IF;
 -- The stock extension has one language and three handler/validator routines.
 -- Do not exempt arbitrary objects merely because someone attached them to it.
 IF (SELECT count(*) FROM pg_depend e WHERE e.refclassid='pg_extension'::regclass
    AND e.refobjid=(SELECT oid FROM pg_extension WHERE extname='plpgsql') AND e.deptype='e')<>4
 OR EXISTS(SELECT FROM pg_depend e WHERE e.refclassid='pg_extension'::regclass
    AND e.refobjid=(SELECT oid FROM pg_extension WHERE extname='plpgsql') AND e.deptype='e'
    AND NOT (e.classid='pg_language'::regclass AND e.objid=
        (SELECT oid FROM pg_language WHERE lanname='plpgsql'))
    AND NOT (e.classid='pg_proc'::regclass AND e.objid IN
        (SELECT oid FROM pg_proc WHERE pronamespace='pg_catalog'::regnamespace
         AND proname IN ('plpgsql_call_handler','plpgsql_inline_handler','plpgsql_validator')))) THEN
  RAISE EXCEPTION 'unexpected_plpgsql_extension_member';
 END IF;
 -- Additional namespace scans cover objects whose owner is implicit in their
 -- parent and any altered extension-created/default objects in user schemas.
 IF EXISTS(SELECT FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname NOT IN ('pg_catalog','pg_toast','information_schema'))
 OR EXISTS(SELECT FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
    WHERE n.nspname NOT IN ('pg_catalog','information_schema'))
 OR EXISTS(SELECT FROM pg_type t JOIN pg_namespace n ON n.oid=t.typnamespace
    WHERE n.nspname NOT IN ('pg_catalog','pg_toast','information_schema'))
 OR EXISTS(SELECT FROM pg_default_acl)
 OR EXISTS(SELECT FROM pg_event_trigger)
 OR EXISTS(SELECT FROM pg_foreign_data_wrapper)
 OR EXISTS(SELECT FROM pg_foreign_server)
 OR EXISTS(SELECT FROM pg_publication)
 OR EXISTS(SELECT FROM pg_subscription WHERE subdbid=db_oid)
 OR EXISTS(SELECT FROM pg_largeobject_metadata)
 OR EXISTS(SELECT FROM pg_seclabel)
 OR EXISTS(SELECT FROM pg_db_role_setting WHERE setdatabase=db_oid) THEN
  RAISE EXCEPTION 'fresh_database_inventory_failed';
 END IF;
 -- These names are not exceptions: any migration history means NOT FRESH.
 IF to_regclass('public.alembic_version') IS NOT NULL
    OR to_regnamespace('learning') IS NOT NULL
    OR to_regnamespace('ai_operations') IS NOT NULL THEN
  RAISE EXCEPTION 'migration_history_is_not_fresh';
 END IF;
END $fresh$;
-- Inventory for an operator receipt; emits identifiers only, no secret fields.
SELECT d.classid::regclass AS catalog,d.objid,d.objsubid,
       pg_describe_object(d.classid,d.objid,d.objsubid) AS object
FROM pg_shdepend d WHERE d.dbid=(SELECT oid FROM pg_database WHERE datname=current_database())
  AND d.deptype='o' ORDER BY 1,2,3;
COMMIT;
