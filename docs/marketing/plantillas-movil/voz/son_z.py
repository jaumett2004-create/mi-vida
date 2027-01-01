# música + sonidos de «¿Cuántas aciertas?» (sin voz)
import json,numpy as np,subprocess,wave
SR=48000;IT=[4.7,4.4,4.4,4.4,4.8];O=np.cumsum([0]+IT);D=float(O[-1]);N=int(D*SR);e=[];P=[1,1.125,1.25,1.5,2]
a=lambda s,t,p=1,v=.5:e.append([s,round(max(0,t),3),p,v])
for k in range(4):
    o=O[k];a('zumb',o+.05,.6+.06*k,.5);a('boom',o,.7,.6)
    for j in range(7):a('tic',o+1.3+j*(.16-.008*j),1+.07*j,.3)
    a('whoosh',o+2.45,.7,.95);a('whoosh',o+2.7,1.1,.5);a('boom',o+3.1,1,.8);a('acorde',o+3.1,P[k],.6);a('tintin',o+3.3,P[k],.35)
    a('whoosh',O[k+1]-.14,1.2,.5)
for t in(1.3-.1,):a('rebote',O[0]+t,.8,.4)
for t in(.4,1.2,2):
    x=(t-.1)/.62;a('tintin',O[1]+x,P[int(t)],.3) if x<4.3 else 0
for j in range(26):a('pop',O[2]+j*.16,.55+.02*j,.16)
for t in(.65,1.45,2.25):a('clic',O[3]+(t-.5)/.62,1,.4);a('acorde',O[3]+(t-.5)/.62+.06,1.25,.35)
o=O[4];a('boom',o,1,.6);a('acorde',o+1,1,.6);a('clic',o+2.6,1,.6);a('pop',o+2.62,1.2,.4);a('tintin',o+1.5,1.5,.3)
json.dump(e,open('zoom/ev.json','w'));subprocess.run(['python3','/home/user/mi-vida/docs/marketing/reels/orbe/sfx3.py','zoom/ev.json',str(D+2),'zoom/sfx.wav'],check=True)
w=wave.open('zoom/sfx.wav');s=np.pad(np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768,(0,N))[:N]
m=np.zeros(N+SR*5);R=np.random.default_rng(3)
def add(z,t,q):
    i=int(t*SR);k=min(len(z),len(m)-i);m[i:i+k]+=z[:k]*q
C=[[130.81,196,261.63,329.63,493.88],[110,164.81,261.63,329.63,392],[87.31,130.81,220,329.63,392],[98,146.83,246.94,293.66,440]]
for k,d in enumerate(IT):
    c=C[k%4];L=d+1.2;t=np.arange(int(L*SR))/SR;env=np.minimum(1,t/.25)*np.minimum(1,(L-t)/1.1);add(sum((.8 if i==0 else .33)*(np.sin(2*np.pi*f*t)+np.sin(2*np.pi*f*1.004*t+i)) for i,f in enumerate(c))*env,O[k],.05)
    a0=0 if k==4 else 3.1;h=.275;q=int((d-a0)/h)   # en el misterio solo late; al abrirse entra la música
    if k<4:
        for j in range(4):tt=np.arange(int(.35*SR))/SR;add(np.sin(2*np.pi*(40*tt+4*(1-np.exp(-tt*30))))*np.exp(-tt*11),O[k]+j*.72,.3);add(np.sin(2*np.pi*(40*tt+4*(1-np.exp(-tt*30))))*np.exp(-tt*13),O[k]+j*.72+.2,.17)
    for j in range(q):
        f=c[[1,3,4,2,3,4,2,4][j%8]]*2;tt=np.arange(int(1.1*SR))/SR;add((np.sin(2*np.pi*f*tt)+.35*np.sin(4*np.pi*f*tt)*np.exp(-tt*9))*np.exp(-tt*5)*np.minimum(1,tt/.004),O[k]+a0+j*h,.1)
        if j%2==0:tt=np.arange(int(.3*SR))/SR;add(np.sin(2*np.pi*(46*tt+4.2*(1-np.exp(-tt*32))))*np.exp(-tt*13),O[k]+a0+j*h,.26)
m=m[:N];fo=np.ones(N);fo[-int(.5*SR):]=np.linspace(1,0,int(.5*SR));y=np.tanh((m*.85/np.abs(m).max()*.6+s*.62)*fo)
w=wave.open('zoom/mix0.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*30000).astype('<i2').tobytes())
subprocess.run('ffmpeg -y -loglevel error -i zoom/mix0.wav -af loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000 zoom/mix.wav',shell=True,check=True);print(D)
