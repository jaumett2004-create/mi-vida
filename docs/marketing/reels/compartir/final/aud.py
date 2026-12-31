# aud.py nombre original.mp4 X C : quita la frase vieja y pone la nueva al mismo volumen
import sys,subprocess,numpy as np,wave
n,f,X,C=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]);SR=48000
def L(f,c):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(c),'-ar','48000','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,c).copy()
def rms(x):
    x=x.mean(1);e=np.array([np.sqrt((x[i:i+4800]**2).mean()) for i in range(0,len(x)-4800,4800)]);return np.sqrt((e[e>e.max()*.2]**2).mean())
a=L(f,2);v=L('comp_raw.mp3',1);s=L('s.wav',1);g=rms(a[int(2*SR):int((X-.4)*SR)])/rms(v);v=v*g
a0=int((X-.1)*SR);z=int((C+.2)*SR);F=2400;a[a0-F:a0]*=np.linspace(1,0,F)[:,None];keep=a[z:].copy();a[a0:z]=0;a[z:]=keep;a[z:z+480]*=np.linspace(0,1,480)[:,None]
i=int(X*SR);a[i:i+len(v)]+=v;m=min(len(s),len(a)-a0);a[a0:a0+m]+=s[:m]*.34
pk=abs(a).max();
if pk>.89:a[a0:z]=np.tanh(a[a0:z]/.89)*.89
w=wave.open(f'm/{n}.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(a,-1,1)*32767).astype('<i2').tobytes());print(n,'ganancia',round(float(g),2),'voz acaba',round(X+len(v)/SR,2),'tarjeta',C)
