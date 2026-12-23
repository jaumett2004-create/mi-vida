import subprocess,numpy as np,json,wave
SR=48000
V=dict(
conserje=(27.4,[(0,2.88,0),(3.0,5.42,2.95),(5.62,7.98,5.7),(8.1,9.72,8.6),(9.72,11.78,10.4),(11.88,14.08,12.9),(14.2,15.6,15.6),(15.6,16.8,17.1),(16.93,18.26,18.5),(18.26,19.78,19.9),(19.93,22.8,21.5),(22.9,24.72,24.6)]),
nave=(26.3,[(0,4.6,0),(4.75,6.4,4.7),(6.5,8.72,6.6),(8.82,9.85,9.6),(9.95,11.04,10.9),(11.14,11.95,12.5),(12.0,12.8,13.6),(12.84,14.08,14.9),(14.18,16.03,16.5),(16.04,17.64,18.6),(17.66,19.3,20.5),(19.45,21.12,22.5)]),
tomate=(26.7,[(0,3.28,0),(3.45,5.32,3.3),(5.45,6.86,5.5),(6.86,8.76,7.3),(8.9,10.9,10.1),(10.9,12.35,12.9),(12.36,13.76,14.7),(13.76,15.74,16.2),(15.8,16.5,20.3),(16.5,17.69,21.3),(17.69,18.97,22.9),(18.97,19.76,24.4)]))
for k,(D,seg) in V.items():
  y=np.zeros(int(D*SR))
  for a,b,t in seg:
    z=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',k+'_raw.mp3','-af',f'atrim={a}:{b},asetpts=PTS-STARTPTS','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
    n=480;z[:n]*=np.linspace(0,1,n);z[-n:]*=np.linspace(1,0,n);i=int(t*SR);y[i:i+len(z)]+=z[:len(y)-i]
  y/=np.abs(y).max()/.85;h=SR//30;r=np.array([np.sqrt((y[max(0,i*h-h//2):i*h+h]**2).mean()) for i in range(int(D*30))]);r=np.clip(r/np.percentile(r[r>.02],85),0,1)
  json.dump({'x':[round(float(v),3) for v in r]},open(f'amp_{k}.json','w'));w=wave.open(f'voz_{k}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32000).astype('<i2').tobytes())
