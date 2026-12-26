import wave,numpy as np
w=wave.open('dec_raw.wav');SR=48000;x=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)
C=[(0,0),(16.4,.5),(17.36,2.1),(19.43,3.25),(25.5,3.9),(27.65,4.0)];y=np.zeros(int(41.6*SR))
for i,(a,o) in enumerate(C):
    b=C[i+1][0] if i+1<len(C) else len(x)/SR;s=x[int(a*SR):int(b*SR)].copy();n=int(.012*SR);s[:n]*=np.linspace(0,1,n);s[-n:]*=np.linspace(1,0,n);k=int((a+o)*SR);y[k:k+len(s)]+=s
o=wave.open('decides.wav','wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(SR);o.writeframes(y.clip(-32767,32767).astype('<i2').tobytes())
