import subprocess,numpy as np,json,wave
SR=48000;D=21.6
seg=[(.03,3.24,.1,1.15),(3.32,5.9,2.9,1.15),(6.42,9.0,5.3,1.15),(9.33,11.75,7.95,1.15),(11.86,14.05,10.25,1.15),(14.1,16.62,12.6,1.12),(16.8,18.36,15.8,1.0),(18.42,20.72,18.0,1.1)]
y=np.zeros(int(D*SR))
for a,b,t,s in seg:
  r=subprocess.run(['ffmpeg','-loglevel','error','-i','dedo_raw.mp3','-af',f'atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={s}','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
  z=np.frombuffer(r,np.float32).copy();n=480;z[:n]*=np.linspace(0,1,n);z[-n:]*=np.linspace(1,0,n);i=int(t*SR);y[i:i+len(z)]+=z;print(t,round(t+len(z)/SR,2),end=' | ')
y/=np.abs(y).max()/.85;h=SR//30;r=np.array([np.sqrt((y[max(0,i*h-h//2):i*h+h]**2).mean()) for i in range(int(D*30))]);r=np.clip(r/np.percentile(r[r>.02],85),0,1)
json.dump({'x':[round(float(v),3) for v in r]},open('amp2.json','w'));w=wave.open('voz2.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32000).astype('<i2').tobytes())
