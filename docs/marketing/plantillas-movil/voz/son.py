import json,sys,numpy as np,subprocess,wave
n=sys.argv[1];SR=48000;J=json.load(open(n+'/f.json'));D=J['D'];N=int(D*SR);PL=json.load(open(n+'/pl.json'));R=np.random.default_rng(len(n))
e=[];T0=0
def a(s,t,p=1,v=.5):e.append([s,round(max(0,T0+t),3),p,v])
P5=[1,1.125,1.25,1.5,1.6667,2]
def pops(t,k,d,v=.4,s='pop'):[a(s,t+i*d,1+i*.08,v) for i in range(k)]
def g(W,i,d=0):return W[i] if i<len(W) else d
for i,l in enumerate(PL):
    T0=l['a'];W=l['W'];f=l['f'];L=l['D']
    if i:a('whoosh',-.1,[.8,1,1.2][i%3],.38)
    if f=='uno':a('boom',0,1,.7);pops(.05,8,.05,.25,'tic');a('acorde',.45,1,.4)
    elif f=='estrellas':[a('tintin',.1+k*.13,P5[k],.35) for k in range(5)];a('pop',.6,1,.4)
    elif f=='caen':z=g(W,3,.9);a('crujido2',z-.15,.9,.5);a('boom',z,.8,.9);[a('rebote',z+.25+k*.07,1+k*.12,.3) for k in range(4)]
    elif f=='soyyo':z=g(W,3,.6);a('pop',z,1,.6);a('acorde',z,1,.5)
    elif f=='tres':[(a('clic',W[k]-.05,1+.1*j,.45),a('tintin',W[k],P5[j*2],.35)) for j,k in enumerate((4,6,9))]
    elif f=='candado':a('madera',.3,.9,.7);a('clic',.42,.8,.6)
    elif f=='abre':z=W[4]-.1;a('clic',z,1.2,.7);a('acorde',z+.05,1.25,.6)
    elif f in('tiembla','pregunta'):a('zumb',0,.7,.5);a('crujido2',L*.5,.7,.3)
    elif f=='dos':a('boom',0,1.1,.8);a('pop',.05,1.2,.6);a('acorde',.1,1.5,.6)
    elif f=='instalar':a('boom',0,1,.6);a('tiza',W[1],1,.8);a('crujido2',W[1]+.2,.8,.5)
    elif f=='firma':[a('tiza',.25+k*.17,1+.1*k,.55) for k in range(4)];a('pop',0,1,.3)
    elif f=='cabeza':pops(.02,8,.05,.25);a('tintin',g(W,5,1),1.25,.5);a('clic',g(W,5,1),1,.4)
    elif f=='libreta':[a('tiza',.05+k*.2,1+.06*k,.4) for k in range(6)];a('tintin',g(W,6,1),1.5,.5)
    elif f=='caos':[a('pop',.02+k*.085,.8+k*.05,.35) for k in range(14)];a('zumb',g(W,6,1),.8,.4);a('boom',g(W,9,2)-.1,.9,.8)
    elif f=='junta':z=W[5]-.2;a('whoosh',z,.7,.8);a('boom',z+.6,1.2,.7);a('acorde',z+.65,1,.6)
    elif f=='examen':a('boom',0,1,.6);pops(.05,12,.08,.25,'tic');a('tiza',1,1,.9);a('tiza',1.18,.9,.8);a('crujido2',1.3,.7,.4)
    elif f=='slider':z=g(W,1,.4);[a('tic',z+k*.06,.8+k*.08,.35) for k in range(13)];a('acorde',z+.75,1.5,.4)
    elif f=='oscuro':a('zumb',0,.5,.5);a('pop',.4,.6,.4)
    elif f=='vuelve':[a('tic',.1+k*.055,1.7-k*.08,.35) for k in range(12)];a('boom',.78,.8,.8)
    elif f=='puerta':a('boom',0,1,.5);a('crujido2',.55,.7,.6);a('madera',1.4,.8,.5);a('acorde',1.4,1,.3)
    elif f=='entra':a('rebote',.15,1,.7)
    elif f=='marca':[(a('clic',.1+k*.24,1+.1*k,.5),a('tintin',.12+k*.24,P5[k],.3)) for k in range(4)]
    elif f=='sale':a('whoosh',.25,1.3,.8)
    elif f=='novideo':a('crujido2',.2,1,.5);a('boom',.4,.9,.5)
    elif f=='noanuncio':pops(0,3,.07,.5);a('crujido2',.45,1.1,.5);a('boom',.6,.9,.5)
    elif f=='reloj':[a('tic',.05+k*.2*(1-k*.02),1 if k%2 else .8,.5) for k in range(13)];a('zumb',1.2,.8,.4)
    elif f=='apps':[a('pop',k/4.5,1+.1*(k%6),.3) for k in range(int(L*4.5))]
    elif f=='caja' and i==0:a('boom',0,1,.7);a('acorde',.1,1,.4)
    elif f=='caja':a('pop',0,.9,.4)
    elif f=='dentro':z=W[-1];a('whoosh',z-.2,1.3,.6);a('rebote',z,1+.15*len(l['o'][1]),.7);a('acorde',z+.03,P5[len(l['o'][1])*2],.45)
    elif f=='batido':a('whoosh',.2,.7,.7);a('zumb',.1,.9,.5);a('whoosh',.8,1,.7)
    elif f=='fallo':a('bzz',0,1,.5);a('crujido2',.2,1,.6);a('bzz',.7,.8,.4);a('boom',0,.8,.6)
    elif f=='secreto':a('pop',0,.8,.4);a('clic',.75,1.2,.4)
    elif f=='torre':pops(0,5,.05,.35,'madera');z=g(W,5,1.1)+.1;a('whoosh',z,.6,.7);a('boom',z+.5,.7,.9);a('pop',z+.45,1.2,.5)
    elif f=='taller':[a('madera',.2+k*.35,1+.15*k,.35) for k in range(4)]
    elif f=='aviso':a('ring',W[3]-.5,1,.45);a('pop',W[4],1,.6)
    elif f=='puertas':z=W[3]-.1;a('madera',z,.7,.6);a('whoosh',z+.05,.7,.8);a('acorde',z+.3,1.25,.6)
    elif f=='plazas':[a('pop',.05+k*.034,.8+k*.03,.18) for k in range(25)];z=W[3];a('boom',z,1,.8);a('tintin',z+.05,1,.5)
    elif f=='trile' and not l.get('o'):[a('whoosh',k*(L-.15)/6,1.1+.1*(k%2),.4) for k in range(6)];[a('madera',(k+.95)*(L-.15)/6,1+.1*k,.35) for k in range(6)]
    elif f=='trile':pops(.05,3,.08,.5);a('boom',.32,1,.6);a('tintin',.35,1.5,.5)
    elif f=='escribe':[a('clic',.1+k*.21,1+.1*(k%3),.3) for k in range(7)]
    # trozos de app: toques reales del dedo
    ev={'habitos':[(.65,0),(1.45,2),(2.25,4)],'viaje':[(.3,0),(2.05,1),(2.65,2),(3.25,3)],'luna':[(.4,1),(1.2,3),(2,0)],'mes':[(.35,0),(1.15,1),(1.95,2)],'agenda':[(.68,0),(1.4,2),(2.1,4)],'orbe':[(.5,0),(1.1,2)],'final':[(2.25,5)]}.get(f,[])
    for t,k in ev:
        x=(t-l['s'])/l['v'] if l.get('v') else -1
        if 0<=x<L-.05:a('clic',x,1,.35);a('tintin' if f!='habitos' else 'acorde',x+.06,P5[k],.35)
    if i==len(PL)-1:a('boom',0,1,.5);a('acorde',.05,1,.55);a('clic',1,1,.6);a('pop',1.02,1.2,.4);a('tintin',.6,1.5,.3)
json.dump(e,open(n+'/ev.json','w'));subprocess.run(['python3','/home/user/mi-vida/docs/marketing/reels/orbe/sfx3.py',n+'/ev.json',str(D+2),n+'/sfx.wav'],check=True)
w=wave.open(n+'/sfx.wav');s=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;s=np.pad(s,(0,N))[:N]
r=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',n+'/voz_raw.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
if J['P']:
    c,x=J['P'][0];k=int(c*SR);r[k-400:k]*=np.linspace(1,0,400);r[k:k+400]*=np.linspace(0,1,400);r=np.concatenate([r[:k],np.zeros(int(x*SR)),r[k:]])
v=np.pad(r,(0,N))[:N];v=v*.85/np.abs(v).max()
m=np.zeros(N+SR*4)
def add(z,t,q):
    i=int(t*SR)
    if i<len(m):k=min(len(z),len(m)-i);m[i:i+k]+=z[:k]*q
C=[[130.81,196,261.63,329.63,493.88],[110,164.81,261.63,329.63,392],[87.31,130.81,220,329.63,392],[98,146.83,246.94,293.66,440]];B=2.4
res=J['F'][J['resp']][0][1];pre=J['F'][J['resp']-1][-1][2]
for k in range(int(D/B)+1):
    c=C[k%4];L=B+1.2;t=np.arange(int(L*SR))/SR;env=np.minimum(1,t/.25)*np.minimum(1,(L-t)/1.1);add(sum((.8 if i==0 else .33)*(np.sin(2*np.pi*f*t)+np.sin(2*np.pi*f*1.004*t+i)) for i,f in enumerate(c))*env,k*B,.05)
    for j in range(8):
        t0=k*B+j*.3;f=c[[1,3,4,2,3,4,2,4][j]]*2;tt=np.arange(int(1.1*SR))/SR;add((np.sin(2*np.pi*f*tt)+.35*np.sin(4*np.pi*f*tt)*np.exp(-tt*9))*np.exp(-tt*5)*np.minimum(1,tt/.004),t0,.07 if j%4==0 else .042)
        if j%2==0:tt=np.arange(int(.3*SR))/SR;add(np.sin(2*np.pi*(46*tt+4.2*(1-np.exp(-tt*32))))*np.exp(-tt*13),t0,.2)
        else:add(R.standard_normal(int(.05*SR))*np.exp(-np.arange(int(.05*SR))/SR*90),t0,.01)
m=m[:N];tt=np.arange(N)/SR
m*=1-.93*np.clip((tt-pre)/.08,0,1)*np.clip((res-.02-tt)/.05,0,1)          # silencio antes de la respuesta
K=int(.12*SR);env=np.sqrt(np.convolve(v**2,np.ones(K)/K,'same'));du=1/(1+3*np.minimum(1,env/.1))
rms=lambda q:np.sqrt((q**2).mean());m*=.03/rms(m);y=v*.62+m*(.5+.5*du)+s*.36*(.45+.55*du);fo=np.ones(N);fo[-int(.5*SR):]=np.linspace(1,0,int(.5*SR));y*=fo
def lufs(y):
    b=(np.clip(y,-1,1)*32000).astype('<i2').tobytes();q=subprocess.run(['ffmpeg','-hide_banner','-nostats','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-af','ebur128=framelog=quiet','-f','null','-'],input=b,capture_output=True).stderr.decode();return float([l for l in q.split('\n') if 'I:' in l][-1].split()[1])
y*=10**((-14.3-lufs(y*.5))/20)*.5;y=np.where(np.abs(y)>.6,np.sign(y)*(.6+.25*np.tanh((np.abs(y)-.6)/.25)),y)
print(n,D,'LUFS',lufs(y),'pico',round(float(np.abs(y).max()),2),'sonidos',len(e));w=wave.open(n+'/mix.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32000).astype('<i2').tobytes())
