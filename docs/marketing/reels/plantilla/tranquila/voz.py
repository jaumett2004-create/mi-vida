import subprocess,numpy as np,wave
SR=48000;D=34.4;y=np.zeros(int(D*SR))
for a,b,t in [(.05,1.02,0),(1.18,29.58,.93),(29.58,32.32,31.08)]:   # la voz, a su velocidad: solo se mueven silencios
    z=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-to',str(b),'-i','voz_raw.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
    n=360;z[:n]*=np.linspace(0,1,n);z[-n*2:]*=np.linspace(1,0,n*2);i=int(t*SR);z=z[:len(y)-i];y[i:i+len(z)]+=z
y*=.85/np.abs(y).max();w=wave.open('voz.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32000).astype('<i2').tobytes())
