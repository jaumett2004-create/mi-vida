# posa, suaviza (Catmull-Clark x2) y guarda binario
import json,numpy as np
d=np.load('malla.npz');V,A,F,U=d['V'],d['A'],d['F'],d['U'];ks=json.load(open('ks.json'));P=json.load(open('pose.json'))
m=lambda a:np.array(a).reshape(4,4).T
R=[m(P['f'][f][k]) for f,k in ks]+[np.eye(4)]
H=np.c_[V,np.ones(len(V))]
def posa(H):return sum(A[:,[i]]*(H@R[i].T) for i in range(len(R)))[:,:3]
Q=(np.c_[posa(H),np.ones(len(V))]@m(P['M']).T)[:,:3]
def cc(V,F,U):
    n=len(V);f=V[F].mean(1);E={};ef=[];fe=np.zeros_like(F)
    for i,q in enumerate(F.tolist()):
        for k in range(4):
            a,b=q[k],q[(k+1)%4];key=(a,b) if a<b else(b,a)
            e=E.get(key)
            if e is None:e=E[key]=len(ef);ef.append([])
            ef[e].append(i);fe[i,k]=e
    K=np.array(list(E));nf=np.array([len(x) for x in ef]);f0=np.array([x[0] for x in ef]);f1=np.array([x[-1] for x in ef]);mid=V[K].mean(1);bd=nf<2
    ep=np.where(bd[:,None],mid,(mid*2+f[f0]+f[f1])/4)
    nv=np.zeros(n);Fs=np.zeros((n,3));np.add.at(nv,F.ravel(),1);np.add.at(Fs,F.ravel(),np.repeat(f,4,0))
    ne=np.zeros(n);Es=np.zeros((n,3))
    for c in(0,1):np.add.at(ne,K[:,c],1);np.add.at(Es,K[:,c],mid)
    N=nv[:,None];vp=(Fs/N+2*Es/ne[:,None]+(N-3)*V)/N
    b=np.zeros(n,bool);b[K[bd].ravel()]=1;Bs=np.zeros((n,3))
    for c in(0,1):np.add.at(Bs,K[bd][:,c],mid[bd])
    vp[b]=(Bs[b]/2+V[b])/2
    W=np.r_[vp,ep,f];nF=[];nU=[];uf=U.mean(1);ue=(U+np.roll(U,-1,1))/2
    for k in range(4):
        nF.append(np.c_[F[:,k],n+fe[:,k],n+len(ep)+np.arange(len(F)),n+fe[:,k-1]]);nU.append(np.stack([U[:,k],ue[:,k],uf,ue[:,k-1]],1))
    return W,np.concatenate(nF),np.concatenate(nU)
X,G,T=Q,F,U
for _ in range(2):X,G,T=cc(X,G,T)
a=X[G];nr=np.cross(a[:,2]-a[:,0],a[:,3]-a[:,1]);N=np.zeros_like(X)
for k in range(4):np.add.at(N,G[:,k],nr)
N/=np.linalg.norm(N,axis=1)[:,None]
# vértices separados en las costuras de la textura
key=np.c_[G.ravel(),np.round(T.reshape(-1,2)*65536).astype(int)];u,i,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1,4)
pos=X[u[:,0]];nor=N[u[:,0]];uv=T.reshape(-1,2)[i];idx=np.r_[inv[:,[0,1,2]],inv[:,[0,2,3]]]
open('mano.bin','wb').write(np.array([len(pos),len(idx)*3],'<u4').tobytes()+pos.astype('<f4').tobytes()+nor.astype('<f4').tobytes()+uv.astype('<f4').tobytes()+idx.astype('<u4').tobytes())
hu=uv[(uv[:,1]<.3)];print(len(pos),len(idx),'uv',uv.min(0),uv.max(0),'bbox',pos.min(0).round(),pos.max(0).round())
