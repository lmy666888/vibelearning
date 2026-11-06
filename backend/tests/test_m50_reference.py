import math
import pytest
from app.governance.pro_reference import reference,softmax

def facts(**patch):return dict(inputA=[1,0,0,1],inputB=[1,0,0,1],inputC=[1,2,3,4],p1=1,p2=0,variant=0,selected=0,**patch)
def test_scalar_attention_reference_and_mask():
    f=facts();r=reference('ml-attention',f);a=math.exp(1/math.sqrt(2));assert r['weights'][0][0]==pytest.approx(a/(a+1));assert r['output'][0][0]==pytest.approx((a+3)/(a+1));f['variant']=1;assert reference('ml-attention',f)['output'][0]==[1,2]
def test_reference_ignores_forged_client_derived_values():
    f=facts();a=reference('ml-transformers',f);f.update(result=999,aux=-999);assert reference('ml-transformers',f)==a;assert all(abs(sum(row))<1e-12 for row in a['output'])
def test_reference_cnn_patch_flip_padding_and_channels():
    f=facts();f.update(inputA=list(range(1,10)),inputB=[1,1,1,1]);r=reference('ml-cnn',f);assert r['output']==[[12,16],[24,28]];f['variant']=1;assert reference('ml-cnn',f)['globalMax']==56;f.update(p1=2,p2=1);assert len(reference('ml-cnn',f)['output'])==2
@pytest.mark.parametrize('id',['ml-tokenization','ml-rag'])
def test_private_text_not_reconstructed_or_claimed_verified(id):assert reference(id,facts())['clientOutputsUnverified'] is True
def test_math_closed_form_references():
    f=dict(a=.1,b=.8,c=.2,x=1,y=1,variant=0);assert reference('math-bayes',f)['posterior']==pytest.approx(4/13);f.update(a=2,b=0,c=0);assert reference('math-constrained-optimization',f)['optimum']==[1,-1];f.update(a=2,b=1,c=2);assert reference('math-eigensystem',f)['eigenvalues']==[3,1]
def test_stable_logits_embedding_and_evaluation():
    assert softmax([1000,1000])==[.5,.5];f=facts();assert reference('ml-embeddings',f)['distance']==0;f.update(p1=1.2,p2=50,selected=2);r=reference('ml-evaluation',f);assert [r[k] for k in ['tp','fp','fn','tn']]==[1,1,1,0];assert r['brier']==pytest.approx((.04+.36+.49)/3)
