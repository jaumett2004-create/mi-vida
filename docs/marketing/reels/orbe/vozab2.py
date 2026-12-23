import subprocess,numpy as np,json,wave
SR=48000
V=dict(
abalarma=(26.9,[(0,4.1,0),(4.32,5.72,4.4),(5.85,7.3,6.6),(7.36,8.64,9.0),(8.66,9.85,10.7),(10.0,12.24,12.5),(12.25,14.2,15.0),(14.25,16.6,17.4),(16.64,17.78,20.0),(17.78,18.8,21.3),(18.88,20.48,22.6)]),
abtareas=(28.0,[(0,4.65,0),(4.72,6.72,4.8),(6.73,7.92,7.2),(7.93,9.3,8.7),(9.35,11.33,10.4),(11.33,12.9,12.8),(12.9,13.65,14.8),(13.65,15.25,15.9),(15.28,16.77,18.0),(16.78,17.94,19.6),(17.94,19.02,21.0),(19.02,20.15,22.1),(20.18,22.16,23.4)]),
abexamen=(28.6,[(0,5.75,0),(5.78,8.16,5.85),(8.16,9.28,8.4),(9.28,10.2,9.7),(10.25,12.24,10.9),(12.25,13.32,13.0),(13.32,15.14,14.7),(15.15,17.0,16.7),(17.0,18.02,18.7),(18.02,19.76,19.8),(19.78,21.04,21.7),(21.04,22.33,23.0),(22.33,24.0,24.3)]))
for k,(D,seg) in V.items():
  y=np.zeros(int(D*SR))
  for a,b,t in seg:
    z=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',k+'_raw.mp3','-af',f'atrim={a}:{b},asetpts=PTS-STARTPTS','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
    n=480;z[:n]*=np.linspace(0,1,n);z[-n:]*=np.linspace(1,0,n);i=int(t*SR);y[i:i+len(z)]+=z[:len(y)-i]
  y/=np.abs(y).max()/.85;h=SR//30;r=np.array([np.sqrt((y[max(0,i*h-h//2):i*h+h]**2).mean()) for i in range(int(D*30))]);r=np.clip(r/np.percentile(r[r>.02],85),0,1)
  json.dump({'x':[round(float(v),3) for v in r]},open(f'amp_{k}.json','w'));w=wave.open(f'voz_{k}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32000).astype('<i2').tobytes())
