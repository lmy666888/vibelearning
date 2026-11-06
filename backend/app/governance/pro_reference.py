"""Independent scalar Python reference, never trusts client result/aux as ground truth.
Token text and RAG queries deliberately omitted from snapshots: cannot reconstruct them.
No grading, execution, network or mastery authority.
"""
import math

def softmax(xs):
    z=[math.exp(x-max(xs)) for x in xs];return [x/sum(z) for x in z]
def norm(v):
    m=sum(v)/len(v);d=math.sqrt(sum((x-m)**2 for x in v)/len(v)+1e-5);return [(x-m)/d for x in v]
def attention(q,k,v,mask=False):
    weights=[softmax([sum(a*b for a,b in zip(row,key))/math.sqrt(2) if not mask or j<=i else -1e100 for j,key in enumerate(k)]) for i,row in enumerate(q)]
    return weights,[[sum(w[j]*v[j][c] for j in range(2)) for c in range(2)] for w in weights]
def reference(activity,f):
    if activity.startswith('math-'):
        a,b,c,x,y=[f[k] for k in ['a','b','c','x','y']]
        if activity=='math-curvature':return dict(jacobian=[[2*x,1],[y,x]],hessian=[[2*a,b],[b,2*c]],gradient=[2*a*x+b*y,b*x+2*c*y])
        if activity=='math-eigensystem':d=math.hypot(a-c,2*b);return dict(eigenvalues=[(a+c+d)/2,(a+c-d)/2],determinant=a*c-b*b)
        if activity=='math-bayes':l,r=(b,c) if f['variant']==0 else (1-b,1-c);return dict(evidence=a*l+(1-a)*r,posterior=a*l/(a*l+(1-a)*r))
        xx=(a-b+c)/2;yy=c-xx;return dict(optimum=[xx,yy],multiplier=a+b-c,minimum=(xx-a)**2+(yy-b)**2,feasibility=xx+yy-c)
    if activity in ['ml-tokenization','ml-rag']:return dict(status='not-reconstructable-without-private-text',clientOutputsUnverified=True)
    A,B,C=f['inputA'],f['inputB'],f['inputC'];row=int(f['selected'])%2;matrix=lambda v:[list(v[:2]),list(v[2:4])]
    if activity=='ml-embeddings':
        target=[[1,0],[.9,.1],[0,1],[.5,.5],[-.5,1]][int(f['selected'])%5];u=list(A[:2]);dot=sum(x*y for x,y in zip(u,target));n=math.hypot(*u)*math.hypot(*target);return dict(dot=dot,distance=math.dist(u,target),cosine=dot/n if n else None)
    if activity=='ml-attention':w,out=attention(matrix(A),matrix(B),matrix(C),f['variant']==1);return dict(weights=w,output=out)
    if activity=='ml-transformers':
        X=matrix(A);P=[[X[0][0],X[0][1]+1],[X[1][0]+math.sin(1),X[1][1]+math.cos(1)]];w,out=attention(P,P,P);N=[norm([x+y for x,y in zip(a,b)]) for a,b in zip(P,out)];result=[]
        for x,y in N:
            h=[max(0,x+y),max(0,x-y),max(0,y)];ff=[.5*h[0]+.25*h[1],.5*h[2]-.25*h[1]];result.append(norm([x+ff[0],y+ff[1]]))
        return dict(positioned=P,normalized=N,output=result)
    if activity=='ml-inference':return dict(firstProbabilities=softmax([x/f['p1'] for x in A]),training=False)
    if activity=='ml-cnn':
        stride=2 if f['p1']>=1.5 else 1;pad=int(f['p2'])%2;channels=2 if f['variant']==1 else 1;kernel=list(reversed(B)) if f['variant']==2 else B;n=(3+2*pad-2)//stride+1;out=[]
        for i in range(n):
            line=[]
            for j in range(n):
                value=0
                for u in range(2):
                    for v in range(2):
                        r=i*stride+u-pad;c=j*stride+v-pad
                        if 0<=r<3 and 0<=c<3:value+=A[r*3+c]*kernel[u*2+v]*channels
                line.append(value)
            out.append(line)
        return dict(output=out,globalMax=max(map(max,out)),channels=channels)
    labels=[1,0,1,0,1,1,0,1];ps=[.9,.1,.8,.2,.7,.8,min(1,f['p1']/2),.3];split=int(f['selected'])%3;indices=[[0,1,2],[3,4],[5,6,7]][split];threshold=f['p2']/100
    if f['variant']==2:labels=[y if i<5 else 1-y for i,y in enumerate(labels)]
    tp=sum(labels[i]==1 and ps[i]>=threshold for i in indices);fp=sum(labels[i]==0 and ps[i]>=threshold for i in indices);fn=sum(labels[i]==1 and ps[i]<threshold for i in indices);tn=len(indices)-tp-fp-fn
    return dict(tp=tp,fp=fp,fn=fn,tn=tn,brier=sum((ps[i]-labels[i])**2 for i in indices)/len(indices),leaked=f['variant']==1,syntheticShift=f['variant']==2)
