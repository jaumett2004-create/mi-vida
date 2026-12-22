# mete «Y no te esperas el porqué» en el segundo 2,9 de la voz y corre los efectos
import subprocess,numpy as np,json,wave
SR=48000;C=87
r=subprocess.run(['ffmpeg','-loglevel','error','-i','porque_raw.mp3','-af','atempo=1.18','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
z=np.frombuffer(r,np.float32).copy();i=np.where(np.abs(z)>.012*np.abs(z).max()/.85)[0];z=z[max(0,i[0]-1200):i[-1]+1500]
w=wave.open('voz2.wav');y=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32000
rms=lambda a:np.sqrt((a[np.abs(a)>.02]**2).mean());z=z*rms(y)/rms(z)*.95;z=np.clip(z,-.9,.9);n=480;z[:n]*=np.linspace(0,1,n);z[-n:]*=np.linspace(1,0,n)
N=int(np.ceil((len(z)/SR+.12)*30));blk=np.zeros(N*1600);blk[1600:1600+len(z)]=z[:N*1600-1600]
o=np.concatenate([y[:C*1600],blk,y[C*1600:]]);v=wave.open('voz3.wav','wb');v.setnchannels(1);v.setsampwidth(2);v.setframerate(SR);v.writeframes((np.clip(o,-1,1)*32000).astype('<i2').tobytes())
a=np.array([np.sqrt((blk[max(0,k*1600-800):k*1600+1600]**2).mean()) for k in range(N)]);a=np.clip(a/np.percentile(a[a>.02],85),0,1)
json.dump({'n':N,'x':[round(float(q),3) for q in a]},open('ins.json','w'))
D=N/30;ev=[]
for e in open('ev2.txt').read().strip().split(';'):
  p=e.split(',');t=float(p[1]);p[1]=f'{t+D if t>=2.9 else t:.2f}';ev.append(','.join(p))
ev+=['whoosh,2.88,0.25','pop,3.0,0.6',f'pop,{2.9+D*.72:.2f},0.5'];open('ev3.txt','w').write(';'.join(ev));print(N,D,21.6+D)
