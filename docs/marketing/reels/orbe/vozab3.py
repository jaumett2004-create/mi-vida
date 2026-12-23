import subprocess,numpy as np,json,wave
SR=48000
V=dict(abenero=(27.8,[(0,4.45,0),(4.55,6.0,4.5),(6.0,7.0,6.1),(7.0,7.8,7.2),(7.8,8.68,8.1),(8.69,9.35,9.1),(9.4,10.93,9.9),(10.95,12.95,11.7),(12.96,14.8,13.8),(15.05,16.26,16.0),(16.26,16.8,17.35),(16.82,18.6,18.4),(18.65,19.88,20.3),(19.92,21.84,21.8),(21.85,23.12,23.9)]))
for k,(D,seg) in V.items():
  y=np.zeros(int(D*SR))
  for a,b,t in seg:
    z=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',k+'_raw.mp3','-af',f'atrim={a}:{b},asetpts=PTS-STARTPTS','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
    n=480;z[:n]*=np.linspace(0,1,n);z[-n:]*=np.linspace(1,0,n);i=int(t*SR);y[i:i+len(z)]+=z[:len(y)-i]
  y/=np.abs(y).max()/.85;h=SR//30;r=np.array([np.sqrt((y[max(0,i*h-h//2):i*h+h]**2).mean()) for i in range(int(D*30))]);r=np.clip(r/np.percentile(r[r>.02],85),0,1)
  json.dump({'x':[round(float(v),3) for v in r]},open(f'amp_{k}.json','w'));w=wave.open(f'voz_{k}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32000).astype('<i2').tobytes())
