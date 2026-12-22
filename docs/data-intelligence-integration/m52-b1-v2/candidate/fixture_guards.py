"""Test-only bounded SQL probes; no connection or migration at import."""
import re


def require_head(db,expected):
    rows=db.execute('SELECT version_num FROM public.alembic_version').fetchall()
    if rows!=([{'version_num':expected}] if expected is not None else []):raise AssertionError('unexpected_exact_head')


def move_head(db,expected,new):
    if expected not in (None,'002','003','004') or new not in (None,'002','003','004') or expected==new:raise AssertionError('unsupported_head_probe')
    try:
        require_head(db,expected)
        if expected is None:
            cursor=db.execute('INSERT INTO public.alembic_version(version_num) VALUES(%s)',(new,))
        elif new is None:
            cursor=db.execute('DELETE FROM public.alembic_version WHERE version_num=%s',(expected,))
        else:
            cursor=db.execute('UPDATE public.alembic_version SET version_num=%s WHERE version_num=%s',(new,expected))
        if cursor.rowcount!=1:raise AssertionError('head_probe_rowcount_mismatch')
        require_head(db,new);db.commit()
    except Exception:
        db.rollback();raise


def registry_rows(db):
    return db.execute('SELECT activity_id,content_revision,assessment_revision,lesson_id,release_id FROM learning.content_revisions ORDER BY activity_id,content_revision,assessment_revision').fetchall()


def sentinel_values(run_id):
    if not isinstance(run_id,str) or not re.fullmatch('[0-9a-f]{32}',run_id):raise ValueError('invalid_v2_run_id')
    return ('v2-probe-'+run_id,'1','1','v2-probe-lesson-'+run_id,'v2-test-release-'+run_id)


def remove_owned_sentinel(db,values):
    try:
        cursor=db.execute('DELETE FROM learning.content_revisions WHERE activity_id=%s AND content_revision=%s AND assessment_revision=%s AND lesson_id=%s AND release_id=%s',values)
        if cursor.rowcount!=1:raise AssertionError('registry_probe_rowcount_mismatch')
        db.commit()
    except Exception:
        db.rollback();raise
