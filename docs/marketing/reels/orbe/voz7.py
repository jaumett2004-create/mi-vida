import subprocess,numpy as np,json,wave
SR=48000;D=37.0
seg=[(.1,1.32,.25,1),(1.8,3.45,2.0,1),(3.93,6.78,5.3,1),(7.12,10.28,8.8,1),(10.75,12.66,14.5,1),(13.07,14.04,17.2,1),(14.18,16.45,19.2,1),(16.9,18.36,24.6,1),(18.82,19.95,26.9,1),(19.95,21.18,30.3,1),(21.5,22.9,33.0,1)]
y=np.zeros(int(D*SR))
for a,b,t,s in seg:
  r=subprocess.run(['ffmpeg','-loglevel','error','-i','casa2_raw.mp3','-af',f'atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={s}','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
  z=np.frombuffer(r,np.float32).copy();n=480;z[:n]*=np.linspace(0,1,n);z[-n:]*=np.linspace(1,0,n);i=int(t*SR);y[i:i+len(z)]+=z;print(t,round(t+len(z)/SR,2),end=' | ')
y/=np.abs(y).max()/.85;h=SR//30;r=np.array([np.sqrt((y[max(0,i*h-h//2):i*h+h]**2).mean()) for i in range(int(D*30))]);r=np.clip(r/np.percentile(r[r>.02],85),0,1)
json.dump({'x':[round(float(v),3) for v in r]},open('amp7.json','w'));w=wave.open('voz7.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32000).astype('<i2').tobytes())
