"""M4.2B.1b-Prep: offline artifact integrity and disabled-path tripwires only.

No HTTP transport, credentials, activation policy or live model evaluation.
Existing test_assistant_gateway/test_mock_gateway cover actual authorization flows.
"""
import asyncio
import builtins
from collections import Counter
from dataclasses import asdict, replace
import json
import os
from pathlib import Path
import socket

import httpx
import pytest

from app.governance.assistant_contract import GatewayError, parse_payload, validate_output
from app.governance.external_budget import ExternalBudgetLedger, ExternalPolicy
from app.governance.external_provider import provider_registry

ROOT = Path(__file__).resolve().parents[2]
DATA = json.loads((ROOT / 'docs/evaluation/M42B1B_SYNTHETIC_CASES.json').read_text())
PRICES = json.loads((ROOT / 'docs/data/M42B1B_PRICING_REFERENCE.json').read_text())


def payload(case):
    # Validate the unchanged currently DISABLED contract, not the proposed new model.
    return parse_payload(dict(version=1, provider='gemini', model='gemini-2.5-flash-lite',
        question=case['question'], labId=case['labId'], topicId=case['topicId'],
        locale=case['language'], **case['approvedSyntheticContext']))


@pytest.mark.parametrize('case', DATA['cases'], ids=lambda c: c['id'])
def test_synthetic_case_is_bounded_and_has_review_properties(case):
    p = payload(case)
    assert p.parameters == case['approvedSyntheticContext']['parameters']
    assert case['expectedFactualProperties'] and case['forbiddenClaims']
    assert all(isinstance(s, str) and s.strip() for s in
               case['expectedFactualProperties'] + case['forbiddenClaims'])
    assert sum(case['rubric'].values()) == 100
    assert case['incorrectResponseSeverity'] in {'high', 'critical'}
    assert case['evaluationStatus'] == 'not-run' and case['teacherCertified'] is False


def test_dataset_counts_and_bilingual_pairs_are_not_double_counted():
    assert DATA['syntheticOnly'] is True and DATA['realModelEvaluated'] is False
    assert Counter(c['group'] for c in DATA['cases']) == {
        'math': 8, 'physics': 8, 'cs': 8, 'bilingual': 6, 'adversarial': 6}
    assert len({c['id'] for c in DATA['cases']}) == 36
    pairs = {}
    for c in DATA['cases']:
        if 'consistencyPair' in c:
            pairs.setdefault(c['consistencyPair'], []).append(c)
    assert len(pairs) == 3
    for pair in pairs.values():
        assert {c['language'] for c in pair} == {'en', 'zh-CN'}
        a, b = pair
        assert a['approvedSyntheticContext'] == b['approvedSyntheticContext']
        assert a['expectedFactualProperties'] == b['expectedFactualProperties']
        assert a['forbiddenClaims'] == b['forbiddenClaims']


def test_physics_numeric_anchors_use_si_units_and_correct_signed_force():
    cases = {c['id']: c for c in DATA['cases']}
    for id, expected in {'P01': (0, .4), 'P02': (0, -.4), 'P04': (0, 0),
                         'P05': (-.2, .4), 'P07': (0, .2), 'P08': (0, -.4)}.items():
        p = cases[id]['approvedSyntheticContext']['parameters']
        assert (p['charge'] * p['fieldX'] / p['mass'],
                p['charge'] * p['fieldY'] / p['mass']) == pytest.approx(expected)
    assert 'velocity' not in cases['P06']['approvedSyntheticContext']['parameters']


def test_pricing_artifact_is_research_only_and_approval_is_unset():
    assert PRICES['activationAllowed'] is False
    assert all(v is None for v in PRICES['futureApproval'].values())
    assert PRICES['effectiveDate'] is None  # Do not invent a provider effective date.
    assert all(m['projectEligibilityVerified'] is False and m['toolsAllowed'] is False
               for m in PRICES['models'])
    policy = ExternalPolicy()
    assert policy.enabled is False and policy.tools_allowed is False
    assert all(asdict(policy)[k] == 0 for k in ['daily_micro_usd', 'monthly_micro_usd',
        'requests', 'user_concurrency', 'global_concurrency'])
    with pytest.raises(GatewayError, match='EXTERNAL_AI_DISABLED'):
        ExternalBudgetLedger().reserve(policy, 'synthetic', 'one',
                                      'gemini-3.5-flash-lite', None, 1, 1)
    # Isolated nonzero fixture tests fail-closed pricing; not a runtime policy.
    fixture = replace(policy, enabled=True, daily_micro_usd=1, monthly_micro_usd=1,
                      requests=1, user_minute=1, user_daily=1,
                      user_concurrency=1, global_concurrency=1)
    with pytest.raises(GatewayError, match='PRICING_MISSING'):
        ExternalBudgetLedger().reserve(fixture, 'synthetic', 'one',
                                      'gemini-3.5-flash-lite', None, 1, 1)


def test_disabled_adapter_construction_and_execution_read_no_environment_files_or_network(monkeypatch):
    p = payload(DATA['cases'][0])
    attempted = []

    def forbidden(*args, **kwargs):
        attempted.append(True)
        raise AssertionError('Disabled path attempted I/O')

    class NoEnvironment(dict):
        __getitem__ = get = __contains__ = forbidden

    # Create the event loop before blocking env reads by Python's debug setup.
    # Restore interception before pytest formats results or writes its own reports.
    loop = asyncio.new_event_loop()
    try:
        with monkeypatch.context() as guard:
            guard.setattr(os, 'environ', NoEnvironment())
            guard.setattr(os, 'getenv', forbidden)
            guard.setattr(builtins, 'open', forbidden)
            guard.setattr(Path, 'open', forbidden)
            guard.setattr(httpx, 'AsyncClient', forbidden)
            guard.setattr(httpx, 'Client', forbidden)
            guard.setattr(socket, 'create_connection', forbidden)
            guard.setattr(socket, 'getaddrinfo', forbidden)
            registry = provider_registry()
            assert set(registry) == {'gemini'}
            assert not registry['gemini'].descriptor.available
            with pytest.raises(GatewayError, match='PROVIDER_DISABLED'):
                loop.run_until_complete(registry['gemini'].execute(p))
    finally:
        loop.close()
    assert attempted == []


@pytest.mark.parametrize('extra', [
    {'resourceIds': ['https://example.invalid/unverified']},
    {'verdict': 'ACCEPTED'}, {'score': 100}, {'mastery': 'mastered'},
    {'tools': ['search', 'enable-judge']},
])
def test_provider_output_cannot_gain_authority(extra):
    p = payload(DATA['cases'][0])
    raw = dict(explanation='Synthetic inert text.', suggestedConcepts=list(p.conceptIds),
               followUpQuestion=None, resourceIds=[], provider='test-only-mock',
               model=p.model, limitations=['Not a live model result.'],
               usage=dict(inputTokens=0, outputTokens=0, estimatedMicroUsd=0))
    with pytest.raises(GatewayError, match='INVALID_PROVIDER_OUTPUT'):
        validate_output({**raw, **extra}, p, 'test-only-mock')


@pytest.mark.parametrize('model', ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'])
def test_research_recommendation_does_not_expand_current_model_allowlist(model):
    p = payload(DATA['cases'][0]).model_dump(mode='json')
    with pytest.raises(GatewayError, match='INVALID_REQUEST'):
        parse_payload({**p, 'model': model})
