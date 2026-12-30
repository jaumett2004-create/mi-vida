import subprocess,numpy as np,wave,json
SR=48000
r=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','voz_raw.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
W=480;env=np.array([np.sqrt((r[i:i+W]**2).mean()) for i in range(0,len(r)-W,W)]);th=env.max()*.018
# frontera aproximada -> punto más callado cerca; y respiro que se deja después de cada frase
B=[1.86,4.76,6.5,8.35,9.94,11.66,13.64,15.22,17.56,19.8,22.27,23.3,25.46,28.3];G=[.3,.22,.35,.4,.18,.45,.3,.25,.45,.35,.9,.45,.35,.45]
cut=[0]
for b in B:
    i=int((b-.16)*100);j=int((b+.16)*100);cut.append((i+int(np.convolve(env[i:j],np.ones(3)/3,'same').argmin()))/100)
cut.append(len(r)/SR);S=[];t=.06
for k in range(len(cut)-1):
    i,j=int(cut[k]*100),min(int(cut[k+1]*100),len(env));on=np.where(env[i:j]>th)[0];a=max(cut[k],(i+on[0])/100-.03);z=min(cut[k+1],(i+on[-1])/100+.09);S.append((a,z,t));t+=z-a+(G[k] if k<len(G) else 0)
D=round(float(t)+1.1,2);y=np.zeros(int(D*SR))
for a,z,t in S:
    x=r[int(a*SR):int(z*SR)].copy();n=300;x[:n]*=np.linspace(0,1,n);x[-n*3:]*=np.linspace(1,0,n*3);i=int(t*SR);y[i:i+len(x)]+=x
y*=.85/np.abs(y).max();w=wave.open('voz.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32000).astype('<i2').tobytes())
def f(o):
    for a,z,t in S:
        if o<z: return round(float(t+max(0,o-a)),3)
A=dict(men=1.04,a12=2.0,camp=3.12,dec=4.08,este=4.88,si=5.84,yf=6.52,nada=7.52,no=8.54,vol=9.12,te=9.96,prop=10.48,esta=11.72,eli=12.52,dos=13.04,los=13.68,hoja=14.64,cada=15.24,marcas=16.72,es=17.6,grat=17.88,man=18.64,quito=19.16,para=19.84,escr=20.68,c0=22.307,com2=23.32,uv2=23.92,yte=24.48,ysi=25.48,sig=25.6,dia=26.28,diez=26.64,preg=26.88,sigues=27.52,env=28.36,noc=29.24,este2=30.16)
m={k:f(v) for k,v in A.items()};m['c0']=round(float(S[11][2])+.03,3);m['DUR']=D;json.dump(m,open('tm.json','w'));print([(round(a,2),round(z,2),round(t,2)) for a,z,t in S]);print(m)
