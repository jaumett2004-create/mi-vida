# mano izquierda de MakeHuman (CC0) -> marco propio en mm: dedos -Y, palma +X, pulgar -Z
import json,numpy as np
V=[];VT=[];F=[];g=None
for l in open('mh/base.obj'):
    p=l.split()
    if not p:continue
    if p[0]=='v':V.append([float(x) for x in p[1:4]])
    elif p[0]=='vt':VT.append([float(x) for x in p[1:3]])
    elif p[0]=='g':g=p[1]
    elif p[0]=='f' and g=='body':F.append([tuple(int(x)-1 for x in q.split('/')[:2]) for q in p[1:]])
V=np.array(V);VT=np.array(VT);sk=json.load(open('mh/default.mhskel'));J=sk['joints'];B=sk['bones'];jt=lambda n:V[J[n]].mean(0);h=lambda b:jt(B[b]['head']);t=lambda b:jt(B[b]['tail'])
n=lambda v:v/np.linalg.norm(v)
w=h('metacarpal1.L')*.5+h('metacarpal4.L')*.5;mid=h('finger3-1.L');ac=h('finger5-1.L')-h('finger2-1.L')
y=-n(mid-w);z=n(ac-y*ac.dot(y));x=np.cross(y,z)
R=np.array([x,y,z]);T=lambda p:(R@(p-h('wrist.L')))*100
# la palma debe mirar a +X: el pulgar cae hacia la palma
print('pulgar',T(t('finger1-3.L')).round(),'medio',T(t('finger3-3.L')).round(),'indice',T(h('finger2-1.L')).round())
JJ={'wrist':T(h('wrist.L')).tolist(),'thumb':[T(h('finger1-1.L')).tolist()]+[T(t(f'finger1-{k}.L')).tolist() for k in(1,2,3)]}
for k,nm in((2,'index'),(3,'middle'),(4,'ring'),(5,'pinky')):JJ[nm]=[T(h(f'metacarpal{k-1}.L')).tolist()]+[T(h(f'finger{k}-{i}.L')).tolist() for i in(1,2,3)]+[T(t(f'finger{k}-3.L')).tolist()]
json.dump(JJ,open('J.json','w'));print({k:np.round(v).tolist() for k,v in JJ.items()})
W=json.load(open('mh/default_weights.mhw'))['weights'];M={}
for k,nm in((2,'index'),(3,'middle'),(4,'ring'),(5,'pinky')):
    M[f'metacarpal{k-1}.L']=(nm,0)
    for i in(1,2,3):M[f'finger{k}-{i}.L']=(nm,i)
for i in(1,2,3):M[f'finger1-{i}.L']=('thumb',i-1)
ks=sorted(set(M.values()));A=np.zeros((len(V),len(ks)+1))
for b,q in W.items():
    for i,v in q:
        if b in M:A[i,ks.index(M[b])]+=v
        elif b in('wrist.L','lowerarm02.L','lowerarm01.L'):A[i,-1]+=v
s=A.sum(1);keep=s>.6
fs=[f for f in F if all(keep[a] for a,_ in f) and len(f)==4]
A/=np.maximum(s,1e-9)[:,None]
us=sorted({a for f in fs for a,_ in f});ix={a:i for i,a in enumerate(us)}
np.savez('malla.npz',V=np.array([T(V[a]) for a in us]),A=A[us],F=np.array([[ix[a] for a,_ in f] for f in fs]),U=np.array([[VT[b] for _,b in f] for f in fs]))
json.dump([list(k) for k in ks],open('ks.json','w'));print(len(us),len(fs))
# dirección de la uña del pulgar
from PIL import Image
d=np.load('malla.npz');im=np.asarray(Image.open('relieve.jpg').convert('L'),float);k=ks.index(('thumb',2));v=d['V'];f=d['F'];u=d['U'];nr=np.cross(v[f[:,2]]-v[f[:,0]],v[f[:,3]]-v[f[:,1]]);nr/=np.linalg.norm(nr,axis=1)[:,None]
on=d['A'][f][:,:,k].mean(1)>.9;c=u.mean(1);b=im[((1-c[:,1])*4095).astype(int),(c[:,0]*4095).astype(int)];i=np.where(on)[0];best=i[np.argsort(-b[i])[:14]];D=nr[best].mean(0);tip=np.array(JJ['thumb'][3]);ce=v[f[best]].mean((0,1));ds=(np.array(JJ['thumb'][3])-np.array(JJ['thumb'][2]));ds/=np.linalg.norm(ds);o=ce-np.array(JJ['thumb'][2]);o-=ds*o.dot(ds)
print('uña brillo',b[best].round(),'normal',n(D).round(2),'centro-eje',n(o).round(2));JJ['dorso']=n(n(D)-ds*n(D).dot(ds)).tolist();json.dump(JJ,open('J.json','w'))
cc=c[i];q=i[np.argsort(np.hypot(cc[:,0]-.586,cc[:,1]-.057))[:6]];D=nr[q].mean(0);JJ['dorso']=n(n(D)-ds*n(D).dot(ds)).tolist();print('uv',c[q].round(3).tolist(),'dorso',np.round(JJ['dorso'],2),'dist eje',(v[f[q]].mean((0,1))-tip).round(1));json.dump(JJ,open('J.json','w'))
print('caras de la punta',len(i));
for p in np.unique(cc.round(2),axis=0):print(p,nr[i][(np.abs(cc-p)<.006).all(1)].mean(0).round(1),end=' ')
