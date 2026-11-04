"""Metadata-only discovery. No scraping or network transport; grading uses original formulas only."""
import json,re,math
from pathlib import Path
from urllib.parse import urlsplit
from app.governance.assistant_contract import GatewayError
POLICY=json.loads((Path(__file__).resolve().parents[3]/'shared/exercise-policy.json').read_text())
class DisabledExerciseSearch:
    enabled=False
    async def search(self,concept,locale,limit=4):
        if not 1<=limit<=4:raise GatewayError('INVALID_EXERCISE_QUERY',422)
        return {'state':'disabled','candidates':[]}

def source_url(value):
    if not isinstance(value,str) or len(value)>400:raise GatewayError('INVALID_EXERCISE_SOURCE',422)
    u=urlsplit(value)
    if u.scheme!='https' or u.netloc!='openstax.org' or u.query or u.fragment or not any(s['url']==value for s in POLICY['sources']):raise GatewayError('INVALID_EXERCISE_SOURCE',422)
    return value

def original_catalog():
    return [dict(id=f'secant-variant-{i}-{j}',conceptId='secant-derivative',difficulty='foundation' if j==0 else 'introductory',a=a,h=h,expected=2*a+h,provenance='original-automated-checked',humanReview='pending',tolerance=1e-6) for i,a in enumerate([-2,-1,0,1,2]) for j,h in enumerate([.5,.1,.01])]

def discover(context,level,recent,cross=False):
    if not isinstance(level,str) or level not in {'foundation','introductory'} or type(cross) is not bool or not isinstance(recent,list) or len(recent)>12 or any(not isinstance(s,str) or s not in {e['id'] for e in original_catalog()} for s in recent):raise GatewayError('INVALID_EXERCISE_QUERY',422)
    rows=[r for r in original_catalog() if r['conceptId']==context.conceptId]
    rows.sort(key=lambda r:(r['id'] in recent,r['difficulty']!=level,r['id']))
    return dict(exercises=[{k:v for k,v in r.items() if k!='expected'} for r in rows[:4]],sources=[dict(s,url=source_url(s['url'])) for s in POLICY['sources'] if s['conceptId']==context.conceptId and (s['language']==context.locale or cross)],external='disabled',masteryAuthority=False)

def check(item_id,raw):
    item=next((r for r in original_catalog() if r['id']==item_id),None)
    if item is None:raise GatewayError('UNKNOWN_EXERCISE',422)
    if not isinstance(raw,str) or len(raw)>80 or not re.fullmatch(r'\s*[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d{1,2})?(?:\s*/\s*[+-]?\d+(?:\.\d*)?)?\s*',raw):raise GatewayError('INVALID_EXERCISE_ANSWER',422)
    try:
        parts=raw.split('/');value=float(parts[0])/(float(parts[1]) if len(parts)>1 else 1)
        if not math.isfinite(value) or abs(value)>1e6:raise ValueError()
    except (ValueError,ZeroDivisionError):raise GatewayError('INVALID_EXERCISE_ANSWER',422) from None
    return dict(exerciseId=item_id,outcome='correct' if abs(value-item['expected'])<=1e-6 else 'incorrect',authority='local-practice-only',masteryAuthority=False,rule='difference-of-squares-v1')
