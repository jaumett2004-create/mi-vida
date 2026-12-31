# música propia en bucle + efectos + voz. Todo se suma «en círculo»: lo que sobra del final cae al principio
import json,numpy as np,subprocess,wave
SR=48000;v=np.load('voz.npy');n=len(v);D=n/SR;m=np.zeros(n);R=np.random.default_rng(2)
def add(y,z,t,g=1):
    i=np.arange(len(z))+int(t*SR);np.add.at(y,i%n,z*g)
A=[[110,164.81,220,261.63,329.63],[87.31,130.81,174.61,261.63,329.63],[65.41,130.81,196,246.94,329.63],[98,146.83,196,246.94,293.66]]
B=D/8
for k in range(8):
    d=B+2.4;t=np.arange(int(d*SR))/SR;e=np.minimum(1,t/1.6)*np.minimum(1,(d-t)/2.2);e=np.sin(np.pi/2*np.clip(e,0,1))**2
    z=sum((.9 if i==0 else .34)*(np.sin(2*np.pi*f*t+R.random()*6)+np.sin(2*np.pi*f*1.0035*t+R.random()*6)+.25*np.sin(4*np.pi*f*t))*(1+.15*np.sin(2*np.pi*(.11+i*.03)*t)) for i,f in enumerate(A[k%4]))
    add(m,z*e,k*B-1.2,.055)
    for j in range(8):  # piano suave
        f=A[k%4][[1,3,4,2,3,4,1,2][j]]*2;tt=np.arange(int(2.6*SR))/SR;p=(np.sin(2*np.pi*f*tt)+.3*np.sin(4*np.pi*f*tt)*np.exp(-tt*3)+.1*np.sin(6*np.pi*f*tt)*np.exp(-tt*6))*np.exp(-tt*2.1)*np.minimum(1,tt/.008)
        add(m,p,k*B+j*B/8,.075 if j%2==0 else .05);add(m,p,k*B+j*B/8+.31,.02)
subprocess.run(['python3','/home/user/mi-vida/docs/marketing/reels/orbe/sfx3.py','ev.json',str(D+2.5),'sfx.wav'],check=True)
w=wave.open('sfx.wav');s=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;x=np.zeros(n);add(x,s,0)
# la voz aparta un poco lo demás
a=np.abs(np.concatenate([v[-SR:],v]));K=int(.12*SR);env=np.convolve(a,np.ones(K)/K,'same')[SR:];duck=1/(1+3.2*np.minimum(1,env/.09))
rms=lambda q:np.sqrt((q**2).mean());m*=.021/rms(m)
y=v*.62+m*(.45+.55*duck)+x*.34*(.4+.6*duck)
def lufs(y):
    y16=(np.clip(y,-1,1)*32000).astype('<i2').tobytes();r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-af','ebur128=framelog=quiet','-f','null','-'],input=y16,capture_output=True).stderr.decode();return float([l for l in r.split('\n') if 'I:' in l][-1].split()[1])
g=10**((-14.8-lufs(y*.5))/20)*.5;y=y*g;y=np.where(np.abs(y)>.6,np.sign(y)*(.6+.26*np.tanh((np.abs(y)-.6)/.26)),y);print('LUFS',lufs(y),'pico',np.abs(y).max(),'música/voz dB',20*np.log10(rms(m*.7)/rms(v*.62)),'salto bucle',abs(y[0]-y[-1]))
w=wave.open('mix.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32000).astype('<i2').tobytes())
