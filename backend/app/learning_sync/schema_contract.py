"""Current schema admission only; adding a migration never grants admission.

Legacy bearer repositories support 002-005. Account BFF admits 003 and the additive
heads 004 (M6.5 learning loop) and 005 (M7.1 job policies, no table changes), with the
exact revision-1 registry. The learning-loop endpoints (events v3, review) need 004 or
005. Future heads need an explicit review.
No database, environment, credential or filesystem access occurs here.
"""
LEGACY_SCHEMA_HEADS = frozenset(('002', '003', '004', '005'))
ACCOUNT_SCHEMA_HEADS = frozenset(('003', '004', '005'))
LOOP_SCHEMA_HEADS = frozenset(('004', '005'))
REGISTRY_COLUMNS = ('activity_id', 'content_revision', 'assessment_revision',
                    'lesson_id', 'release_id')


def admits_head(head, *, account):
    return head in (ACCOUNT_SCHEMA_HEADS if account else LEGACY_SCHEMA_HEADS)


def admits_loop(head):
    return head in LOOP_SCHEMA_HEADS


def expected_registry_rows(catalog):
    # Literal revision 1 intentionally preserves current runtime admission.
    # Editing a catalog revision alone must not silently admit a new release.
    return {(activity, '1', '1', meta['lessonId'], catalog['releaseId'])
            for activity, meta in catalog['activities'].items()}
