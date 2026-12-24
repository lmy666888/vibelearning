"""Backup and restore drill, including forced row-level security. All data is synthetic."""
import json, subprocess
from uuid import uuid4
import psycopg, pytest
from hosted_cluster import APP_PASSWORD, ETL_PASSWORD, OWNER_PASSWORD, hosted
from test_hosted_runtime import TENANT, clean_env, settings
from app import hosted_backup, hosted_db
from app.hosted_admin import owner_kwargs
from app.learning_sync import hosted as profile

@pytest.fixture(scope='module')
def filled(hosted):
    owner = owner_kwargs(hosted['url']); hosted_db.apply_migrations(lambda: psycopg.connect(**owner))
    with psycopg.connect(**owner) as db: hosted_db.apply_roles(db, APP_PASSWORD, ETL_PASSWORD)
    users = [str(uuid4()) for _ in range(3)]
    with hosted['platform']() as db:
        for u in users:
            db.execute('INSERT INTO learning.users(tenant_id,id) VALUES(%s,%s)', (TENANT, u)); db.execute("INSERT INTO learning.user_preferences(tenant_id,user_id,language) VALUES(%s,%s,'zh-CN')", (TENANT, u))
    return {**hosted, 'owner': owner, 'users': users}

def test_backup_sees_every_learner_and_restores_identically(filled, tmp_path, clean_env):
    dump = hosted_backup.backup(filled['owner'], tmp_path / 'b')
    manifest = json.loads(dump.with_suffix('.json').read_text())
    # The owner itself is held back by row security; the backup role must not be.
    with psycopg.connect(**filled['owner']) as db: assert db.execute('SELECT count(*) FROM learning.users').fetchone()[0] == 0
    assert manifest['schema'] == '005' and manifest['tables']['learning.users'][0] == 3
    assert dump.stat().st_mode & 0o77 == 0 and OWNER_PASSWORD not in dump.with_suffix('.json').read_text()
    tables, rows = hosted_backup.drill(dump); assert tables == len(manifest['tables']) and rows >= 6
    # Disaster path: a new database owned by the non-superuser, then setup, compare, and the app's own readiness.
    with filled['platform']() as db: db.execute('CREATE DATABASE recovered OWNER vl_owner')
    target = {**filled['owner'], 'dbname': 'recovered'}; hosted_backup.restore(target, dump)
    with psycopg.connect(**target) as db: hosted_db.apply_roles(db, APP_PASSWORD, ETL_PASSWORD)
    assert hosted_backup.compare(target, dump, 'vl_backup') == (tables, rows)
    with psycopg.connect(**{**profile.database_kwargs(settings(filled)), 'dbname': 'recovered'}) as app:
        assert app.execute('SELECT count(*) FROM learning.users').fetchone()[0] == 0  # isolation survives the restore
        app.execute("SELECT set_config('app.tenant_id',%s,true),set_config('app.user_id',%s,true)", (TENANT, filled['users'][0])); assert app.execute('SELECT count(*) FROM learning.users').fetchone()[0] == 1
    with pytest.raises(hosted_db.SetupError, match='not_empty'): hosted_backup.restore(target, dump)
    with filled['platform']() as db: db.execute('DROP DATABASE recovered')

def test_damage_and_lost_rows_are_detected(filled, tmp_path, clean_env):
    dump = hosted_backup.backup(filled['owner'], tmp_path / 'b'); path = dump.with_suffix('.json'); good = path.read_text(); m = json.loads(good)
    m['tables']['learning.users'][0] += 1; path.write_text(json.dumps(m))
    with pytest.raises(hosted_db.SetupError, match='differs: learning.users$'): hosted_backup.drill(dump)
    path.write_text(good); dump.write_bytes(dump.read_bytes()[:-20])
    with pytest.raises(hosted_db.SetupError, match='damaged'): hosted_backup.drill(dump)

def test_an_older_pg_dump_is_refused(monkeypatch):
    monkeypatch.setattr(hosted_backup, 'client_version', lambda path: '17.11')
    hosted_backup.check_client('pg_dump', 170011); hosted_backup.check_client('pg_dump', 170009)
    with pytest.raises(hosted_db.SetupError, match='17.11_is_older_than_the_server_17.12'): hosted_backup.check_client('pg_dump', 170012)

def test_backups_stay_out_of_git(tmp_path):
    subprocess.run(['git', 'init', '-q', str(tmp_path)], check=True)
    with pytest.raises(hosted_db.SetupError, match='git_checkout'): hosted_backup.private_folder(tmp_path / 'x' / 'y')
