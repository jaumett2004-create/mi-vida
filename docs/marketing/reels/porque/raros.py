import glob,sys;from PIL import Image;import numpy as np
from concurrent.futures import ThreadPoolExecutor as X
F=sorted(glob.glob(f'f_{sys.argv[1]}/*.jpg'))
def l(f):
    i=Image.open(f);i.draft('RGB',(270,480));return np.asarray(i.resize((68,120))).astype(float)
T=list(X(3).map(l,F));d=lambda a,b:np.abs(T[a]-T[b]).mean()
print('raros',[i for i in range(1,len(F)-1) if min(d(i,i-1),d(i,i+1))>2.2*d(i-1,i+1)+3])
v=[d(i,i-1) for i in range(1,len(F))];q=0
for i,x in enumerate(v+[99]):
    if x<.35:q+=1
    else:
        if q>=8:print('quieto',i-q,i)
        q=0
m=np.array([t.mean() for t in T]);print('destellos',[i for i in range(2,len(m)-2) if abs(m[i]-(m[i-2]+m[i+2])/2)>12])
