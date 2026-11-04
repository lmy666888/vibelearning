import copy,math,pytest
from app.governance.learning_context import LearningContext
from app.governance.model_reference import references
from test_m471_gemini_dev import payload

def network():
 c=payload().context.model_dump(mode='json');c.update(lab='ml',activityId='ml-neural-network',conceptId='ml-network',selectedComponent='hidden-0',selectedConnection='w00',facts=dict(x=.7,y=-.4,target=1,weights=[.4,-.3,.2,.5,.1,-.2,.7,-.6,.05],learningRate=.1,phase='backward',iteration=0));return c

def test_independent_backprop_all_nine_gradients():
 c=LearningContext.model_validate_json(__import__('json').dumps(network()));r=references(c.activityId,c.facts)
 for i,expected in enumerate(r['gradients']):
  p=copy.deepcopy(c.facts);q=copy.deepcopy(c.facts);p['weights']=list(p['weights']);q['weights']=list(q['weights']);p['weights'][i]+=1e-6;q['weights'][i]-=1e-6
  numerical=(references(c.activityId,p)['loss']-references(c.activityId,q)['loss'])/2e-6
  assert numerical==pytest.approx(expected,abs=1e-8)
@pytest.mark.parametrize('patch',[{'selectedComponent':'ram'},{'selectedConnection':'ram>core'},{'facts':{}},{'facts':{**network()['facts'],'weights':[0]*10}},{'facts':{**network()['facts'],'weights':[21]*9}},{'facts':{**network()['facts'],'phase':'execute'}},{'facts':{**network()['facts'],'iteration':257}}])
def test_rejects_forged_network_context(patch):
 c=network();c.update(patch)
 with pytest.raises(ValueError):LearningContext.model_validate_json(__import__('json').dumps(c))
@pytest.mark.parametrize('kind',['bowl','saddle','wave','regression'])
def test_partials_independent_central_difference(kind):
 f=dict(x=.3,y=-.7,scale=2,surface=kind);r=references('math-surfaces',f)
 for i,k in enumerate(['x','y']):
  p={**f,k:f[k]+1e-5};q={**f,k:f[k]-1e-5};assert r['gradient'][i]==pytest.approx((references('math-surfaces',p)['value']-references('math-surfaces',q)['value'])/2e-5,abs=1e-8)
