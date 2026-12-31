import subprocess,numpy as np,json,sys
SR=48000;P=json.loads(sys.argv[1]);D=float(sys.argv[2])
r=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','voz_raw.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
y=np.zeros(int(round(D*SR)));cut=[0]+[int(a*SR) for a,_ in P]+[len(r)];pos=0
for i in range(len(cut)-1):
    x=r[cut[i]:cut[i+1]].copy();n=360;x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n)
    print('corte',cut[i]/SR,'nivel',np.abs(r[max(0,cut[i]-400):cut[i]+400]).max()/np.abs(r).max())
    x=x[:len(y)-pos];y[pos:pos+len(x)]+=x;pos+=len(x)+(int(P[i][1]*SR) if i<len(P) else 0)
print('fin voz',pos/SR,'de',D);np.save('voz.npy',y*.85/np.abs(y).max());json.dump(dict(DUR=D,P=P),open('tm.json','w'))
