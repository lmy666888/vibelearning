import pytest
from app.governance.exercises import original_catalog,check,source_url,discover
from app.governance.learning_context import LearningContext
from test_m471_gemini_dev import payload

def test_original_answer_authority():
    for r in original_catalog():
        assert check(r['id'],str(r['expected']))['outcome']=='correct'
        assert not check(r['id'],str(r['expected']))['masteryAuthority']
    assert check('secant-variant-3-2','2')['outcome']=='incorrect'
    assert check('secant-variant-3-2','201/100')['outcome']=='correct'
@pytest.mark.parametrize('s',['nan','1/0','1e999','1+1','<script>','1'*81])
def test_bad_answers(s):
    with pytest.raises(Exception):check('secant-variant-3-2',s)
def test_candidates_not_grading_references():
    c=payload().context;r=discover(c,'introductory',[],False);assert r['sources']==[];r=discover(c,'introductory',[],True);assert r['sources'][0]['answerVerified'] is False;assert r['external']=='disabled'
    with pytest.raises(Exception):check('openstax-derivative-section','2')
    with pytest.raises(Exception):source_url('https://openstax.org.evil.invalid/')
