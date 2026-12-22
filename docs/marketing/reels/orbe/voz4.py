import subprocess,numpy as np,json,wave
SR=48000;D=22
seg=[(.03,3.1,.05,1.15),(3.33,4.95,2.85,1.05),(5.2,6.68,4.6,1),(6.88,8.97,6.35,1.03),(9.26,10.28,8.9,1),(10.46,11.5,10.35,1),(11.85,12.48,12.1,1),(12.76,14.72,13.4,1),(14.93,15.9,15.9,1),(16.18,18.14,17.5,1),(18.28,19.0,19.6,1)]
y=np.zeros(int(D*SR))
for a,b,t,s in seg:
  r=subprocess.run(['ffmpeg','-loglevel','error','-i','boleto_raw.mp3','-af',f'atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={s}','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
  z=np.frombuffer(r,np.float32).copy();n=480;z[:n]*=np.linspace(0,1,n);z[-n:]*=np.linspace(1,0,n);i=int(t*SR);y[i:i+len(z)]+=z;print(t,round(t+len(z)/SR,2),end=' | ')
y/=np.abs(y).max()/.85;h=SR//30;r=np.array([np.sqrt((y[max(0,i*h-h//2):i*h+h]**2).mean()) for i in range(int(D*30))]);r=np.clip(r/np.percentile(r[r>.02],85),0,1)
json.dump({'x':[round(float(v),3) for v in r]},open('amp4.json','w'));w=wave.open('voz4.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32000).astype('<i2').tobytes())
