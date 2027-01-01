# música y sonidos del corto «¿Y si tu móvil te pusiera nota?» (sin voz)
import json,numpy as np,subprocess,wave
SR=48000;D=9.0;N=int(D*SR);e=[]
a=lambda s,t,p=1,v=.5:e.append([s,round(max(0,t),3),p,v])
a('boom',.0,1,.6);a('tintin',.35,1,.3);a('pop',.55,.7,.35);a('pop',1.2,.85,.3);a('whoosh',2.05,1.1,.7)
for k,(t,p) in enumerate([(2.58,1),(3.52,1.25)]):a('clic',t,1,.5);a('acorde',t+.05,p,.55);a('tintin',t+.12,p*1.5,.25)
for j in range(8):a('tic',4.32+j*.1,1+.06*j,.35)
a('whoosh',5.0,.8,.9);a('boom',5.85,1,.75);a('whoosh',5.15,1.3,.5)
for j in range(7):a('pop',6.4+j*.05,1+.08*j,.22)
a('acorde',6.45,1.5,.55);a('clic',7.75,1,.6);a('pop',7.77,1.2,.4)
json.dump(e,open('nota/ev.json','w'));subprocess.run(['python3','/home/user/mi-vida/docs/marketing/reels/orbe/sfx3.py','nota/ev.json',str(D+2),'nota/sfx.wav'],check=True)
w=wave.open('nota/sfx.wav');s=np.pad(np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768,(0,N))[:N]
m=np.zeros(N+SR*5)
def add(z,t,q):
    i=int(t*SR);k=min(len(z),len(m)-i);m[i:i+k]+=z[:k]*q
C=[(0,2.15,[110,164.81,261.63,329.63,392]),(2.15,1.45,[87.31,130.81,220,329.63,392]),(3.6,1.4,[98,146.83,246.94,293.66,440]),(5.15,3.85,[130.81,196,261.63,329.63,493.88])]
for o,d,c in C:
    L=d+1;t=np.arange(int(L*SR))/SR;env=np.minimum(1,t/.12)*np.minimum(1,(L-t)/.9);add(sum((.8 if i==0 else .33)*(np.sin(2*np.pi*f*t)+np.sin(2*np.pi*f*1.004*t+i)) for i,f in enumerate(c))*env,o,.05)
    h=.24
    for j in range(int(d/h)):
        if 4.3<o+j*h<5.1:continue   # se queda en silencio antes del corte
        f=c[[1,3,4,2,3,4,2,4][j%8]]*2;tt=np.arange(int(1.1*SR))/SR;add((np.sin(2*np.pi*f*tt)+.35*np.sin(4*np.pi*f*tt)*np.exp(-tt*9))*np.exp(-tt*5)*np.minimum(1,tt/.004),o+j*h,.1)
        if j%2==0:tt=np.arange(int(.3*SR))/SR;add(np.sin(2*np.pi*(46*tt+4.2*(1-np.exp(-tt*32))))*np.exp(-tt*13),o+j*h,.28)
m=m[:N];fo=np.ones(N);fo[-int(.25*SR):]=np.linspace(1,0,int(.25*SR));y=np.tanh((m*.85/np.abs(m).max()*.6+s*.62)*fo)
w=wave.open('nota/mix0.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*30000).astype('<i2').tobytes())
subprocess.run('ffmpeg -y -loglevel error -i nota/mix0.wav -af loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000 nota/mix.wav',shell=True,check=True)
