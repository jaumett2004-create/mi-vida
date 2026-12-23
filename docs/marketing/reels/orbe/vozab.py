import subprocess,numpy as np,json,wave
SR=48000
V=dict(
abmovil=(27.7,[(0,4.05,0),(4.2,6.24,4.3),(6.25,8.35,6.5),(8.45,9.8,9.3),(9.8,11.92,11.3),(11.95,13.95,14.0),(14.0,15.55,16.6),(15.56,17.12,18.9),(17.2,19.88,20.7),(19.93,22.56,23.8)]),
abcabeza=(27.4,[(0,4.36,0),(4.42,6.32,4.6),(6.34,7.36,6.7),(7.4,8.43,8.0),(8.44,9.92,9.3),(9.95,12.26,11.1),(12.27,13.45,14.0),(13.62,15.93,15.9),(15.95,18.72,19.2),(18.75,20.15,22.2),(20.18,22.0,23.9)]),
abracha=(27.5,[(0,3.8,0),(4.02,5.24,4.0),(5.24,6.32,5.5),(6.35,8.02,7.7),(8.04,9.88,9.9),(9.88,11.3,12.0),(11.3,12.45,13.6),(12.66,13.77,15.3),(13.78,15.38,16.6),(15.38,17.4,18.6),(17.4,18.48,20.8),(18.5,20.35,22.2),(20.35,21.76,24.2)]))
for k,(D,seg) in V.items():
  y=np.zeros(int(D*SR))
  for a,b,t in seg:
    z=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',k+'_raw.mp3','-af',f'atrim={a}:{b},asetpts=PTS-STARTPTS','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
    n=480;z[:n]*=np.linspace(0,1,n);z[-n:]*=np.linspace(1,0,n);i=int(t*SR);y[i:i+len(z)]+=z[:len(y)-i]
  y/=np.abs(y).max()/.85;h=SR//30;r=np.array([np.sqrt((y[max(0,i*h-h//2):i*h+h]**2).mean()) for i in range(int(D*30))]);r=np.clip(r/np.percentile(r[r>.02],85),0,1)
  json.dump({'x':[round(float(v),3) for v in r]},open(f'amp_{k}.json','w'));w=wave.open(f'voz_{k}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32000).astype('<i2').tobytes())
