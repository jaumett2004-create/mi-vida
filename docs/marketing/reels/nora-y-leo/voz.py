# Corta la voz, añade respiros y la pone en bucle: empieza con la toma FINAL de «las ganas no llegan…», así «…Y» + principio es una sola frase seguida
import subprocess,numpy as np,json
SR=48000
r=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','voz_raw.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
W=240;env=np.array([np.sqrt((r[i:i+W]**2).mean()) for i in range(0,len(r)-W,W)]);th=env.max()*.018;q=SR//W
def quiet(b,w=.14):
    i=int((b-w)*q);j=int((b+w)*q);return (i+int(np.convolve(env[i:j],np.ones(5)/5,'same').argmin()))/q
Y=quiet(37.03,.035)
P=[(Y,len(r)/SR,.45)]
B=[4.5,7.4,9.56,12.54,15.5,16.54,18.46,21.98,23.88,27.18,30.06,31.48,33.48,34.44]
G=[.4,.35,.45,.3,.55,.5,.35,.5,.35,.5,.45,.55,.4]
C=[quiet(b) for b in B]
for k in range(len(G)):P.append((C[k],C[k+1],G[k]))
P.append((C[-1],Y,0))
S=[];t=0
for k,(a,z,g) in enumerate(P):
    i,j=int(a*q),min(int(z*q),len(env));on=np.where(env[i:j]>th)[0]
    a2=a if k==0 else max(a,(i+on[0])/q-.03);z2=z if k==len(P)-1 else min(z,(i+on[-1])/q+.1);S.append((a2,z2,t));t+=z2-a2+g
D=np.ceil(t*30)/30;S=S[:-1]+[(S[-1][0],S[-1][1],S[-1][2]+D-t)];y=np.zeros(int(round(D*SR)))
for k,(a,z,t) in enumerate(S):
    x=r[int(a*SR):int(z*SR)].copy();n=240;m=n if k in(0,len(S)-1) else n*3;x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m);i=int(round(t*SR));x=x[:len(y)-i];y[i:i+len(x)]+=x
np.save('voz.npy',y*.85/np.abs(y).max())
def f(o,k0=1):
    if k0==0:return round(float(o-Y),3)
    for a,z,t in S[1:]:
        if o<z:return round(float(t+max(0,o-a)),3)
A=dict(nora=4.64,leo=4.96,mismo=5.68,leer=6.4,n10=7.52,diez=8.16,cada=8.8,l70=9.68,set=10.08,solo=11.25,sab=11.64,ano=12.56,dos=13.44,ses=14.36,mism=15.52,pero=16.56,prec=17.96,n365=18.48,tres=19.92,l52=22,cinc=22.76,eso=23.9,nf=24.76,np=25.76,lf=27.4,lsab=27.92,lp=28.45,sem=28.96,ning=30.08,eq=30.64,tu=31.5,tn=31.88,tl=32.64,elige=33.52,porque=34.48,elig=35.04,dep=35.73,gan=36.24)
m={k:f(v) for k,v in A.items()};m.update(no=f(37.76,0),feb=f(38.32,0),por=f(39.12,0),eleg=f(40.24,0),DUR=round(float(D),4));json.dump(m,open('tm.json','w'))
print('Y',Y,[(round(a,2),round(z,2),round(float(t),2)) for a,z,t in S]);print(m)
