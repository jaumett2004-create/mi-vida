import subprocess,numpy as np,json,wave
SR=48000;D=19;S=1.1
seg=[('m',.05,1.96,.15),('m',2.10,3.48,2.0),('m',4.14,5.56,3.5),('m',5.68,7.24,4.85),('m',7.75,8.74,6.7),('x',.08,1.46,8.05),('x',1.47,4.1,9.3),('m',9.24,10.66,11.75),('x',5.03,6.42,13.2),('x',6.9,8.8,14.75)]
f={'m':'martes_raw.mp3','x':'mier_raw.mp3'};tr={k:np.zeros(D*SR) for k in f}
for k,a,b,t in seg:
  r=subprocess.run(['ffmpeg','-loglevel','error','-i',f[k],'-af',f'atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={S}','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
  y=np.frombuffer(r,np.float32).copy();n=480;y[:n]*=np.linspace(0,1,n);y[-n:]*=np.linspace(1,0,n);i=int(t*SR);tr[k][i:i+len(y)]+=y;print(k,t,round(t+len(y)/SR,2))
amp={}
for k,y in tr.items():
  y/=np.abs(y).max()/.85;h=SR//30;r=np.array([np.sqrt((y[max(0,i*h-h//2):i*h+h]**2).mean()) for i in range(D*30)]);r=np.clip(r/np.percentile(r[r>.02],88),0,1);amp[k]=[round(float(v),3) for v in r]
json.dump(amp,open('amp.json','w'));w=wave.open('voz.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(sum(tr.values()),-1,1)*32000).astype('<i2').tobytes())
