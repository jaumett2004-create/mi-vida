import subprocess,numpy as np,json,wave
SR=48000;D=31.6
seg=[(0.05,3.22,0.05,1.15),(3.48,5.0,2.9,1.05),(5.32,7.68,4.7,1.08),(7.98,9.57,7.2,1),(9.9,10.5,9.45,1),(10.7,11.73,11.3,1),(11.86,13.43,13.2,1),(13.85,15.33,17.7,1),(15.73,16.97,19.8,1),(17.38,18.13,21.7,1),(18.62,20.45,23.7,1),(20.88,22.52,26.4,1),(23.04,24.0,28.6,1)]
y=np.zeros(int(D*SR))
for a,b,t,s in seg:
  r=subprocess.run(['ffmpeg','-loglevel','error','-i','montana_raw.mp3','-af',f'atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={s}','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
  z=np.frombuffer(r,np.float32).copy();n=480;z[:n]*=np.linspace(0,1,n);z[-n:]*=np.linspace(1,0,n);i=int(t*SR);y[i:i+len(z)]+=z;print(t,round(t+len(z)/SR,2),end=' | ')
y/=np.abs(y).max()/.85;h=SR//30;r=np.array([np.sqrt((y[max(0,i*h-h//2):i*h+h]**2).mean()) for i in range(int(D*30))]);r=np.clip(r/np.percentile(r[r>.02],85),0,1)
json.dump({'x':[round(float(v),3) for v in r]},open('amp8.json','w'));w=wave.open('voz8.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32000).astype('<i2').tobytes())
