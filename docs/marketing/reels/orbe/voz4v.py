import subprocess,numpy as np,json,wave
SR=48000
V=dict(
cubo=(22.8,[(0,2.92,0),(3.05,5.6,2.95),(5.7,7.33,5.8),(7.33,9.15,7.7),(9.15,11.32,9.8),(11.47,12.32,12.3),(12.37,13.12,13.6),(13.17,14.15,14.8),(14.28,15.75,17.2),(16.02,16.96,19.6),(16.98,18.0,20.7)]),
domino=(20.6,[(0,3.68,0),(3.86,6.44,3.8),(6.45,8.93,7.0),(8.98,9.78,10.4),(9.79,10.57,11.6),(10.6,11.87,14.95),(11.88,13.76,17.2)]),
cabeza=(21.8,[(0,2.55,0),(2.68,5.65,2.65),(5.8,6.77,6.0),(6.84,7.85,7.2),(7.89,8.78,8.4),(8.96,10.45,9.9),(10.68,11.35,12.0),(11.56,13.0,13.1),(13.0,13.72,15.2),(14.0,14.78,18.7),(14.79,15.68,19.7)]),
tarro=(21.6,[(0,2.78,0),(3.0,5.03,2.95),(5.3,6.42,5.5),(6.52,7.98,7.5),(8.12,9.8,9.8),(9.94,10.72,12.8),(10.85,11.68,15.3),(11.8,13.45,16.5),(13.56,14.8,19.0)]))
for k,(D,seg) in V.items():
  y=np.zeros(int(D*SR))
  for a,b,t in seg:
    z=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',k+'_raw.mp3','-af',f'atrim={a}:{b},asetpts=PTS-STARTPTS','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
    n=480;z[:n]*=np.linspace(0,1,n);z[-n:]*=np.linspace(1,0,n);i=int(t*SR);y[i:i+len(z)]+=z[:len(y)-i]
  y/=np.abs(y).max()/.85;h=SR//30;r=np.array([np.sqrt((y[max(0,i*h-h//2):i*h+h]**2).mean()) for i in range(int(D*30))]);r=np.clip(r/np.percentile(r[r>.02],85),0,1)
  json.dump({'x':[round(float(v),3) for v in r]},open(f'amp_{k}.json','w'));w=wave.open(f'voz_{k}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32000).astype('<i2').tobytes())
