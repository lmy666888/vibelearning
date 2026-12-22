"""Independent bounded reference calculations for the new teaching models, not a grade issuer."""
import math

def references(activity,f):
    if activity in {'math-curvature','math-eigensystem','math-bayes','math-constrained-optimization','ml-tokenization','ml-embeddings','ml-attention','ml-transformers','ml-inference','ml-rag','ml-cnn','ml-evaluation'}:
        from app.governance.pro_reference import reference
        return reference(activity,f)
    if activity in {'math-surfaces','ml-gradient-descent'}:
        x,y,s=f['x'],f['y'],f['scale'];kind=f['surface']
        if kind=='bowl':z,g=x*x+y*y,[2*x,2*y]
        elif kind=='saddle':z,g=x*x-y*y,[2*x,-2*y]
        elif kind=='wave':z,g=math.sin(x)*math.cos(y),[math.cos(x)*math.cos(y),-math.sin(x)*math.sin(y)]
        else:z,g=2/3*(x-1)**2+y*y,[4/3*(x-1),2*y]
        return {'value':s*z,'gradient':[s*n for n in g]}
    if activity=='ml-neural-network':
        a,b,c,d,b0,b1,v0,v1,bo=f['weights'];x,y,t=f['x'],f['y'],f['target'];z=[a*x+b*y+b0,c*x+d*y+b1];h=[math.tanh(n) for n in z];logit=v0*h[0]+v1*h[1]+bo
        p=1/(1+math.exp(-logit)) if logit>=0 else math.exp(logit)/(1+math.exp(logit));delta=p-t;dz=[delta*v*(1-n*n) for v,n in zip([v0,v1],h)]
        gradients=[dz[0]*x,dz[0]*y,dz[1]*x,dz[1]*y,dz[0],dz[1],delta*h[0],delta*h[1],delta]
        return {'z':z,'hidden':h,'probability':p,'loss':max(logit,0)-logit*t+math.log1p(math.exp(-abs(logit))),'gradients':gradients}
    if activity=='math-vectors':return {'dot':f['x']*f['u']+f['y']*f['v'],'transformed':[f['a']*f['x']+f['b']*f['y'],f['c']*f['x']+f['d']*f['y']]}
    if activity=='math-probability':
        xs=f['samples'];mean=sum(xs)/len(xs);return {'mean':mean,'populationVariance':sum((x-mean)**2 for x in xs)/len(xs),'probabilityTwoSuccesses':f['p']**2}
    if activity=='uniform-electric-field' and all(k in f for k in ['charge','mass','fieldY']) and f['mass']>0:return {'forceY':f['charge']*f['fieldY'],'accelerationY':f['charge']*f['fieldY']/f['mass']}
    if activity=='math-derivatives' and f.get('family')=='quadratic' and all(k in f for k in ['amplitude','scale','shift','offset','a','h']):
        A,k,b,a,h=f['amplitude'],f['scale'],f['shift'],f['a'],f['h'];return {'tangentSlope':2*A*k*k*(a-b),'secantSlope':A*k*k*(2*(a-b)+h) if abs(h)>=1e-7 else None}
    return {}
