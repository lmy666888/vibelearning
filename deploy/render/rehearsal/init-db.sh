#!/bin/sh
# Shapes the container like a managed service: TLS only, and an owner that can create roles but is not a superuser.
set -eu
cp /rehearsal/server.crt /rehearsal/server.key "$PGDATA/"; chmod 600 "$PGDATA/server.key"
printf 'local all platform trust\nhostssl all all all scram-sha-256\n' > "$PGDATA/pg_hba.conf"
psql -v ON_ERROR_STOP=1 -U platform -d postgres -v password="$(cat /rehearsal/owner-password)" <<'SQL'
ALTER SYSTEM SET ssl = on;
CREATE ROLE vl_owner LOGIN CREATEROLE CREATEDB PASSWORD :'password';
CREATE DATABASE vibelearning OWNER vl_owner;
SQL
