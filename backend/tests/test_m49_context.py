"""New scientific profiles keep the existing gateway closed and numeric-only."""
import json
import pytest
from app.governance.learning_context import LearningContext, POLICY


def scientific(activity):
    owner=POLICY['activities'][activity]
    return dict(version=1,modelVersion=1,lab='physics',activityId=activity,conceptId=owner['concept'],locale='en',revision=1,snapshotId=activity+':1',stepIndex=0,selectedComponent=None,selectedConnection=None,facts={k:1 for k in owner['facts']},recentActions=[],evidenceIds=[],resourceIds=[],capabilities=['explain'])


@pytest.mark.parametrize('activity',POLICY['physicsActivities'])
def test_scientific_context_requires_exact_numeric_profile(activity):
    payload=scientific(activity)
    assert LearningContext.model_validate_json(json.dumps(payload)).activityId==activity
    for facts in [{},dict(payload['facts'],editorCode='forbidden'),{k:'1' for k in payload['facts']}]:
        with pytest.raises(ValueError):LearningContext.model_validate_json(json.dumps(dict(payload,facts=facts)))
    for patch in [dict(selectedComponent='ram'),dict(resourceIds=['invented']),dict(lab='cs'),dict(capabilities=['execute'])]:
        with pytest.raises(ValueError):LearningContext.model_validate_json(json.dumps(dict(payload,**patch)))


def test_new_profiles_do_not_expand_old_five_topic_or_algorithm_fact_owners():
    old=POLICY['activities']['quick-sort']
    assert 'massMG' not in old['facts']
    assert 'systemOperation' not in old['facts']
    assert POLICY['activities']['uniform-electric-field']['concept']=='charge-direction'


def system_payload(activity='virtual-memory'):
    owner=POLICY['activities'][activity]
    facts=dict(systemOperation='split-address',source='user',destination='mmu',layer='hardware',mode='user',variant=0,value=42,result=-1,virtualAddress=8234,physicalAddress=-1,offset=42,roots=-1,eligible=-1,bytesCopied=-1,storageReads=-1)
    return dict(version=1,modelVersion=1,lab='cs',activityId=activity,conceptId=owner['concept'],locale='zh-CN',revision=0,snapshotId=activity+':0',stepIndex=0,selectedComponent='ram',selectedConnection='user>mmu',facts=facts,recentActions=[],evidenceIds=[],resourceIds=[],capabilities=['explain'])


@pytest.mark.parametrize('activity',POLICY['systemActivities'])
def test_system_profiles_and_mock_output_reject_expansion(activity):
    from app.governance.learning_context import parse_context,explain,validate_answer
    c=system_payload(activity)
    assert LearningContext.model_validate_json(json.dumps(c)).activityId==activity
    payload=dict(version=1,provider='local-development-mock',model='learning-context-v1',question='为什么发生这一步？',context=c)
    out=explain(parse_context(payload))
    assert out['mode']=='mock' and out['inspectionTargets']==['ram']
    assert out['snapshotId']==c['snapshotId'] and 'MOCK' in out['explanation']
    for patch in [{},dict(c['facts'],code='print(1)'),dict(c['facts'],systemOperation='execute-shell'),dict(c['facts'],value=256),dict(c['facts'],physicalAddress=999999),dict(c['facts'],variant=True)]:
        with pytest.raises(ValueError):LearningContext.model_validate_json(json.dumps(dict(c,facts=patch)))
    for patch in [dict(selectedComponent='shell'),dict(selectedConnection='user>internet'),dict(capabilities=['execute']),dict(resourceIds=['invented'])]:
        with pytest.raises(ValueError):LearningContext.model_validate_json(json.dumps(dict(c,**patch)))
    with pytest.raises(Exception):validate_answer(dict(out,inspectionTargets=['shell']),parse_context(payload).context)


def test_system_nodes_do_not_expand_original_twin_fact_and_component_owners():
    c=system_payload('quick-sort');c.update(conceptId=POLICY['activities']['quick-sort']['concept'])
    with pytest.raises(ValueError):LearningContext.model_validate_json(json.dumps(c))
    assert 'enter-kernel' not in POLICY['operations']
    assert 'kernel' not in POLICY['components']
