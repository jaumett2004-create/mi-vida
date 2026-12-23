import sys,json,wave,numpy as np
SR=48000;ev=json.load(open(sys.argv[1]));D=float(sys.argv[2]);y=np.zeros(int((D+3)*SR));R=np.random.default_rng(4)
def T(d):return np.arange(int(d*SR))/SR
def modal(f,parts,d):
    t=T(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in parts)
def nz(d,lo,hi):
    n=int(d*SR);X=np.fft.rfft(R.standard_normal(n));f=np.fft.rfftfreq(n,1/SR);X*=1/(1+(lo/np.maximum(f,1))**4)*1/(1+(f/hi)**4);z=np.fft.irfft(X,n);return z/np.abs(z).max()
def E(d,k):return np.exp(-T(d)*k)
def fadein(z,ms=2):
    n=int(ms*SR/1000);z[:n]*=np.linspace(0,1,n);return z
def snd(n,p):
    if n=='clic':return .5*nz(.09,1500*p,6500*p)*E(.09,75)+.5*modal(520*p,[(1,1,55),(2.4,.5,80)],.12)[:int(.09*SR)]
    if n=='madera':return .55*modal(230*p,[(1,1,26),(2.1,.55,40),(3.4,.3,60)],.35)+.22*nz(.35,300,2600)*E(.35,70)
    if n=='rebote':return .7*modal(180*p,[(1,1,22),(1.9,.5,34),(3.1,.35,50)],.4)+.3*nz(.4,800,5000)*E(.4,60)
    if n=='papel':return .5*nz(.22,1400*p,7000)*E(.22,16)*(.35+.65*np.abs(np.sin(T(.22)*110*p+R.random()*6)))
    if n=='tiza':return .32*nz(.17,2300*p,6500)*np.sin(np.pi*T(.17)/.17)**.6*(.6+.4*np.sin(T(.17)*260))
    if n=='tintin':return .3*modal(1350*p,[(1,1,11),(2.32,.5,17),(4.1,.25,26)],.6)+.15*nz(.6,900,4000)*E(.6,90)
    if n=='tic':return .4*modal(1500*p,[(1,1,110),(2.7,.5,150)],.06)+.25*nz(.06,2500,8000)*E(.06,140)
    if n=='pop':
        t=T(.16);return .55*np.sin(2*np.pi*(380*p*t+900*p*t*t))*E(.16,24)
    if n=='whoosh':
        d=.55;return .38*nz(d,350*p,2300*p)*np.sin(np.pi*T(d)/d)**2
    if n=='boom':
        t=T(1.1);return .9*np.sin(2*np.pi*(48*p*t+6*(1-np.exp(-t*14))))*np.exp(-t*4.2)
    if n=='brillo':n='acorde'
    if n=='acorde':
        z=np.zeros(int(2.4*SR))
        for i,f in enumerate([523.25,659.25,783.99,987.77,1174.66]):
            q=modal(f*p,[(1,1,2.6),(2,.35,4),(3.01,.12,7)],2.1);k=int(i*.055*SR);z[k:k+len(q)]+=q*.17
        return z
    if n=='ring':
        t=T(1.0);return .3*(np.sin(2*np.pi*2100*p*t)+.6*np.sin(2*np.pi*2730*p*t))*(.5+.5*np.sign(np.sin(2*np.pi*22*t)))*np.minimum(1,(1.0-t)*6)
    if n=='moneda':return .3*modal(2350*p,[(1,1,15),(1.51,.7,20),(2.73,.4,30)],.35)
    if n=='zumb':
        t=T(.42);ph=2*np.pi*np.cumsum(185*p*(1+.12*np.sin(2*np.pi*3*t)))/SR;return .28*(np.sin(ph)+.6*np.sin(2*ph)+.4*np.sin(3*ph))*np.sin(np.pi*t/.42)
    if n=='bzz':
        t=T(.5);return .3*np.tanh(3*np.sin(2*np.pi*150*p*t))*(.6+.4*nz(.5,300,3000))*np.exp(-t*4)
    if n=='crujido2':
        t=T(1.2);ph=2*np.pi*np.cumsum(95*p+70*p*np.sin(np.pi*t/1.2))/SR;return .16*np.maximum(0,np.sin(ph))**8*np.sin(np.pi*t/1.2)*(.6+.4*np.sin(t*2300))
    raise SystemExit(n)
for n,t,p,v in ev:
    z=fadein(snd(n,p).copy())*v;i=int(t*SR);
    if 0<=i<len(y):y[i:i+len(z)]+=z[:len(y)-i]
# un poco de sala, para que no suene seco
for dl,g in((.031,.12),(.053,.09),(.089,.06),(.137,.035)):
    k=int(dl*SR);y[k:]+=y[:-k]*g
y=y[:int(D*SR)];y=np.tanh(y*1.1);y/=np.abs(y).max()/.9
w=wave.open(sys.argv[3],'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32000).astype('<i2').tobytes())
