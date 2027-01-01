import json,numpy as np,subprocess,wave
SR=48000;S=[('orbe',3),('habitos',3.5),('viaje',4.1),('luna',2.9),('estudio',3.7),('mes',2.8),('agenda',3.2),('final',5.6)]
o={};t=0
for n,d in S:o[n]=t;t+=d
D=t;e=[];a=lambda n,s,x,p=1,v=.5:e.append([n,round(o[s]+x,3),p,v])
P=[1,1.125,1.25,1.5,1.6667,2]
a('boom','orbe',0,1,.5);a('zumb','orbe',.05,.7,.35);a('rebote','orbe',1.1,.9,.55);a('crujido2','orbe',1.35,.8,.7);a('boom','orbe',2.3,1,.9);a('acorde','orbe',2.32,1,.55);a('whoosh','orbe',2.72,1.2,.6)
for i,x in enumerate((.65,1.45,2.25)):a('clic','habitos',x,1,.4);a('acorde','habitos',x+.08,P[i*2],.4);a('pop','habitos',x+.72,1+i*.15,.3)
a('clic','viaje',.3,1,.5);a('whoosh','viaje',.5,.8,.8);a('whoosh','viaje',1.0,1.1,.5);a('rebote','viaje',1.55,1.2,.6)
for i,x in enumerate((2.05,2.65,3.25)):a('clic','viaje',x,1.1,.4);a('pop','viaje',x+.1,1+.2*i,.5);a('tintin','viaje',x+.3,P[i],.3)
for i,x in enumerate((.4,1.2,2)):a('clic','luna',x,1,.4);a('acorde','luna',x+.1,[.75,1,.667][i],.4)
for i,x in enumerate((.2,.8)):a('madera','estudio',x,1+.2*i,.6)
a('clic','estudio',1.4,1,.5);a('boom','estudio',1.45,1.3,.45)
x=1.8;i=0
while x<3.6:a('tic','estudio',x,1+.5*(x-1.8)/1.8,.32);a('pop','estudio',x+.03,.55+.25*(x-1.8),.16);x+=max(.06,.2-.1*(x-1.8));i+=1
for i,x in enumerate((.35,1.15,1.95)):
    a('clic','mes',x,1,.45)
    for j in range(11):a('tic','mes',x+.1+j*.045,1+.09*(j if i<2 else 11-j),.3)
a('rebote','agenda',.68,1,.6);a('whoosh','agenda',.66,1.3,.35);a('tintin','agenda',1.4,1,.45);a('tintin','agenda',2.1,1.25,.45);a('pop','agenda',2.85,.8,.5)
a('clic','final',.2,1,.5);a('whoosh','final',.6,.7,.8);a('whoosh','final',1.35,.9,.7);a('boom','final',2.25,1,.7);a('acorde','final',2.4,1,.8)
a('pop','final',2.95,1,.35);a('pop','final',3.3,1.2,.45);a('tintin','final',3.7,1,.35)
for n in ('habitos','viaje','luna','estudio','mes','agenda'):a('whoosh',n,-.2,1.05,.6)
json.dump(e,open('ev.json','w'));subprocess.run(['python3','/home/user/mi-vida/docs/marketing/reels/orbe/sfx3.py','ev.json',str(D),'sfx.wav'],check=True)
w=wave.open('sfx.wav');s=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;n=int(D*SR);s=s[:n]
m=np.zeros(n+SR*4);R=np.random.default_rng(3)
def add(z,t,g):
    i=int(t*SR);k=min(len(z),len(m)-i);m[i:i+k]+=z[:k]*g
C=[[130.81,196,261.63,329.63,493.88],[110,164.81,261.63,329.63,392],[87.31,130.81,220,329.63,392],[98,146.83,246.94,293.66,440]]
for k,(nm,d) in enumerate(S):
    c=C[k%4];L=d+1.2;t=np.arange(int(L*SR))/SR;env=np.minimum(1,t/.25)*np.minimum(1,(L-t)/1.1)
    add(sum((.8 if i==0 else .33)*(np.sin(2*np.pi*f*t)+np.sin(2*np.pi*f*1.004*t+i)) for i,f in enumerate(c))*env,o[nm],.05)
    q=round(d/.25);h=d/q
    for j in range(q):
        f=c[[1,3,4,2,3,4,2,4][j%8]]*2;tt=np.arange(int(1.1*SR))/SR;add((np.sin(2*np.pi*f*tt)+.35*np.sin(4*np.pi*f*tt)*np.exp(-tt*9))*np.exp(-tt*5)*np.minimum(1,tt/.004),o[nm]+j*h,.085 if j%4==0 else .05)
        if j%2==0:tt=np.arange(int(.3*SR))/SR;add(np.sin(2*np.pi*(46*tt+4.2*(1-np.exp(-tt*32))))*np.exp(-tt*13),o[nm]+j*h,.24)
        else:add(R.standard_normal(int(.05*SR))*np.exp(-np.arange(int(.05*SR))/SR*90),o[nm]+j*h,.012)
m=m[:n];fo=np.ones(n);fo[-int(.5*SR):]=np.linspace(1,0,int(.5*SR));y=(m*.85/np.abs(m).max()*.55+s*.62)*fo
w=wave.open('mix0.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.tanh(y)*30000).astype('<i2').tobytes())
open('lista.txt','w').write(''.join(f"file 'c_{n}.mp4'\n" for n,_ in S));print(D,o)
