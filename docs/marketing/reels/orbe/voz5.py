import subprocess,numpy as np,json,wave
SR=48000;D=24.6
seg=[(0.03, 1.2, 0.15, 1), (1.58, 4.22, 1.75, 1), (4.6, 6.15, 5.0, 1), (6.33, 7.7, 7.4, 1), (7.82, 9.2, 9.1, 1), (9.5, 10.64, 11.1, 1), (10.78, 11.52, 12.5, 1), (11.83, 13.38, 14.1, 1), (13.42, 15.25, 15.9, 1), (15.48, 17.28, 18.6, 1), (17.48, 18.57, 20.9, 1), (18.88, 19.57, 22.5, 1)]
y=np.zeros(int(D*SR))
for a,b,t,s in seg:
  r=subprocess.run(['ffmpeg','-loglevel','error','-i','casa_raw.mp3','-af',f'atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={s}','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
  z=np.frombuffer(r,np.float32).copy();n=480;z[:n]*=np.linspace(0,1,n);z[-n:]*=np.linspace(1,0,n);i=int(t*SR);y[i:i+len(z)]+=z;print(t,round(t+len(z)/SR,2),end=' | ')
y/=np.abs(y).max()/.85;h=SR//30;r=np.array([np.sqrt((y[max(0,i*h-h//2):i*h+h]**2).mean()) for i in range(int(D*30))]);r=np.clip(r/np.percentile(r[r>.02],85),0,1)
json.dump({'x':[round(float(v),3) for v in r]},open('amp5.json','w'));w=wave.open('voz5.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32000).astype('<i2').tobytes())
