import subprocess,numpy as np,wave
SR=48000;L=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
a=L('voz.wav');b=L('pack_raw.mp3')
def rms(x):
    e=np.array([np.sqrt((x[i:i+4800]**2).mean()) for i in range(0,len(x)-4800,4800)]);return np.sqrt((e[e>e.max()*.15]**2).mean())
g=rms(a[:int(28.9*SR)])/rms(b);b*=g;on=np.where(abs(b)>.015)[0];b=b[max(0,on[0]-1200):on[-1]+3000];off=max(0,on[0]-1200)/SR
b[:300]*=np.linspace(0,1,300);b[-900:]*=np.linspace(1,0,900)
T=29.35;y=np.zeros(int(36.7*SR));n=int(28.95*SR);y[:n]=a[:n];i=int(T*SR);y[i:i+len(b)]+=b;y=np.clip(y,-.97,.97)
w=wave.open('voz_ig.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32000).astype('<i2').tobytes())
print('ganancia',round(float(g),2),'uvas',T+.8-off,'comparte',T+1.68-off,'acaba',T+len(b)/SR,'pico',abs(b).max())
