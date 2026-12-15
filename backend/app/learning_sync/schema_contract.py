"""Current schema admission only; adding a migration never grants admission.

Legacy bearer repositories support 002/003. Account BFF requires exact 003 and
the exact revision-1 registry. Future capabilities need an explicit review.
No database, environment, credential or filesystem access occurs here.
"""
LEGACY_SCHEMA_HEADS = frozenset(('002', '003'))
ACCOUNT_SCHEMA_HEAD = '003'
REGISTRY_COLUMNS = ('activity_id', 'content_revision', 'assessment_revision',
                    'lesson_id', 'release_id')


def admits_head(head, *, account):
    return head == ACCOUNT_SCHEMA_HEAD if account else head in LEGACY_SCHEMA_HEADS


def expected_registry_rows(catalog):
    # Literal revision 1 intentionally preserves current runtime admission.
    # Editing a catalog revision alone must not silently admit a new release.
    return {(activity, '1', '1', meta['lessonId'], catalog['releaseId'])
            for activity, meta in catalog['activities'].items()}
