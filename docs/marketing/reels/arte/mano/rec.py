# recorta mano+móvil de la foto: python3 rec.py foto1 -> foto1.png (RGBA, pantalla transparente) + foto1.json (esquinas)
import sys,json,numpy as np,cv2
n=sys.argv[1];I=cv2.imread(n+'.jpg').astype(np.float32)/255;S=2
I=cv2.resize(I,None,fx=S,fy=S,interpolation=cv2.INTER_LANCZOS4).clip(0,1);h,w=I.shape[:2];B,G,R=cv2.split(I)
g=(G-np.maximum(R,B));pan=(g>.3).astype(np.uint8);c=max(cv2.findContours(pan,0,1)[0],key=cv2.contourArea)
L=(R+B)/2  # el verde no cuenta
# fondo: mancha suave que entra desde el borde de la foto
K=4;l=cv2.resize(L,(w//K,h//K),interpolation=cv2.INTER_AREA);ps=cv2.resize(pan,(w//K,h//K),interpolation=0);ps=cv2.dilate(ps,np.ones((9,9)));hh,ww=l.shape
ms=np.zeros((hh+2,ww+2),np.uint8);ms[1:-1,1:-1]=ps;bl=cv2.GaussianBlur(l,(0,0),1)
lim=float(l[:hh//8].mean())*.62
ms[1:-1,1:-1][bl<lim]=1
for x0 in range(0,ww,6):
    for y0 in (0,hh-1):
        if ms[y0+1,x0+1]==0:cv2.floodFill(bl.copy(),ms,(x0,y0),0,.009,.009,4|(2<<8)|cv2.FLOODFILL_MASK_ONLY)
for y0 in range(0,hh,6):
    for x0 in (0,ww-1):
        if ms[y0+1,x0+1]==0:cv2.floodFill(bl.copy(),ms,(x0,y0),0,.009,.009,4|(2<<8)|cv2.FLOODFILL_MASK_ONLY)
f0=cv2.erode((ms[1:-1,1:-1]==2).astype(np.uint8),np.ones((3,3))).astype(np.float32);P=np.zeros_like(l);W=np.zeros_like(l)
for sg in (4,10,25,60,140):
    ww0=cv2.GaussianBlur(f0,(0,0),sg);p0=cv2.GaussianBlur(f0*l,(0,0),sg)/np.maximum(ww0,1e-6);k=np.clip(ww0*6,0,1)*(1-W);P+=k*p0;W+=k
P=P/np.maximum(W,1e-6);P=cv2.GaussianBlur(P,(0,0),3);P=cv2.resize(P,(w,h),interpolation=cv2.INTER_CUBIC).astype(np.float32);q=L/P
q[cv2.drawContours(np.zeros((h,w),np.uint8),[c],-1,1,-1)>0]=0
cl=(q>.84).astype(np.uint8);N,lab,st,_=cv2.connectedComponentsWithStats(cl,connectivity=4);fo=(cv2.resize(f0,(w,h),interpolation=0)>0).astype(np.uint8)
toca=set(np.unique(lab[fo>0]))-{0}
for i in range(1,N):
    if i in toca:fo[lab==i]=1
    elif st[i][4]>700 and np.median(q[lab==i])>.9:fo[lab==i]=1;print('hueco',st[i])
cer=cv2.dilate(fo,np.ones((9,9)))      # borde: solo cerca del fondo hay transparencia
z=cv2.dilate(fo,np.ones((121,121)));z[:int(.69*h)]=0;cer=np.maximum(cer,z)
al=np.where(cer>0,np.clip((.95-q)/(.95-.5),0,1),1.);al[fo>0]=np.minimum(al[fo>0],np.clip((.95-q[fo>0])/.45,0,1))
C=np.repeat(L[...,None],3,2);a3=al[...,None];F=np.where(a3>.02,(C-(1-a3)*P[...,None])/np.maximum(a3,.02),0).clip(0,1);F=np.minimum(F,C+.02)
F=cv2.erode(F,np.ones((3,3)))*(al[...,None]<.99)+F*(al[...,None]>=.99)
# esquinas: rectas de los cuatro lados
rc=cv2.boxPoints(cv2.minAreaRect(c));s=rc.sum(1);d=rc[:,1]-rc[:,0];q4=np.array([rc[s.argmin()],rc[d.argmin()],rc[s.argmax()],rc[d.argmax()]]);p=c[:,0].astype(float);li=[]
for i in range(4):
    a,b=q4[i],q4[(i+1)%4];u=(b-a)/np.linalg.norm(b-a);t=(p-a)@u/np.linalg.norm(b-a);e=np.abs((p-a)@np.array([-u[1],u[0]]));z=p[(t>.2)&(t<.8)&(e<40*S)];vx,vy,x0,y0=cv2.fitLine(z.astype(np.float32),cv2.DIST_HUBER,0,.01,.01).ravel();li.append(np.cross([x0,y0,1],[x0+vx,y0+vy,1]))
Q=[(lambda z:(z[:2]/z[2]).tolist())(np.cross(li[i-1],li[i])) for i in range(4)]
so=cv2.dilate(pan,np.ones((5,5)));so=cv2.GaussianBlur(so.astype(np.float32),(0,0),1.2);al=al*(1-so)
cv2.imwrite(n+'.png',(np.dstack([F,al])*255).astype(np.uint8));json.dump({'w':w,'h':h,'q':Q},open(n+'.json','w'));print(n,w,h,np.round(Q).tolist())
