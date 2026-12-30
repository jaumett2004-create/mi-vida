import subprocess,numpy as np,wave,json
SR=48000
r=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','voz_raw.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
W=480;env=np.array([np.sqrt((r[i:i+W]**2).mean()) for i in range(0,len(r)-W,W)]);th=env.max()*.018
# frontera aproximada -> punto más callado cerca; y respiro que se deja después de cada frase
B=[1.02,5.7,7.62,10.1,12.2,15.0,16.9,19.32,21.48,23.75,24.84,27.06];G=[.16,.4,.2,.42,.5,.35,.35,1.65,.4,.95,.45,.5]
cut=[0]
for b in B:
    i=int((b-.16)*100);j=int((b+.16)*100);cut.append((i+int(np.convolve(env[i:j],np.ones(3)/3,'same').argmin()))/100)
cut.append(len(r)/SR);S=[];t=.02
for k in range(len(cut)-1):
    if k==0: S.append((0,0,0));t=.06;continue   # el ¡PARA! no se usa (lo quitó el usuario)
    i,j=int(cut[k]*100),min(int(cut[k+1]*100),len(env));on=np.where(env[i:j]>th)[0];a=max(cut[k],(i+on[0])/100-.03);z=min(cut[k+1],(i+on[-1])/100+.09);S.append((a,z,t));t+=z-a+(G[k] if k<len(G) else 0)
D=round(t+.95,2);y=np.zeros(int(D*SR))
for a,z,t in S[1:]:
    x=r[int(a*SR):int(z*SR)].copy();n=300;x[:n]*=np.linspace(0,1,n);x[-n*3:]*=np.linspace(1,0,n*3);i=int(t*SR);y[i:i+len(x)]+=x
y*=.85/np.abs(y).max();w=wave.open('voz.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32000).astype('<i2').tobytes())
def f(o):
    for a,z,t in S:
        if o<z: return round(t+max(0,o-a),3)
A=dict(si=1.12,tu27=2.48,d27=2.64,tu26=4.28,en=5.82,gim=7.64,leer=8.52,mad=9.12,yf=10.12,ya=10.96,con=12.24,emz=13.0,dos=14.08,cada=15.04,marcas=16.24,yc=16.92,anad=18.24,es=19.36,grat=19.64,laq=20.8,para=21.52,com=22.24,c0=23.909,com2=24.88,emp2=25.36,yte=26.12,env=27.08,lod=28.48)
m={k:f(v) for k,v in A.items()};m['c0']=round(float(S[10][2])+.03,3);m['otroF']=round(S[7][2]+S[7][1]-S[7][0],3);m['DUR']=D;json.dump(m,open('tm.json','w'));print([(round(a,2),round(z,2),round(t,2)) for a,z,t in S]);print(m)
