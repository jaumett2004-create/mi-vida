N=$1;D=$2;ffmpeg -v error -y -framerate 30 -i f_$N/%04d.jpg -i voz_$N.wav -i sfx_$N.wav -filter_complex "[2:a]aresample=48000,volume=0.36[s];[1:a][s]amix=inputs=2:normalize=0:duration=longest,loudnorm=I=-14:TP=-1.5,aresample=48000,afade=t=out:st=$(python3 -c "print($D-.4)"):d=0.4[a]" -map 0:v -map "[a]" -c:v libx264 -preset veryfast -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -t $D -movflags +faststart $N.mp4
ffmpeg -nostats -hide_banner -i $N.mp4 -af ebur128=peak=true:framelog=quiet -f null - 2>&1 | grep -E "I:|Peak:"
python3 - $N <<'P'
import sys,glob;from PIL import Image;import numpy as np
F=sorted(glob.glob(f'f_{sys.argv[1]}/*.jpg'));from concurrent.futures import ThreadPoolExecutor as X
def l(f):
    i=Image.open(f);i.draft('RGB',(270,480));return np.asarray(i.resize((68,120))).astype(float)
T=list(X(4).map(l,F));d=lambda a,b:np.abs(T[a]-T[b]).mean()
print(len(F),'raros',[i for i in range(1,len(F)-1) if min(d(i,i-1),d(i,i+1))>2.2*d(i-1,i+1)+3])
S=F[::24];o=Image.new('RGB',(9*200,-(-len(S)//9)*356))
for k,f in enumerate(S):
    i=Image.open(f);i.draft('RGB',(540,960));o.paste(i.resize((198,352)),(k%9*200,k//9*356))
o.save(f'hoja_{sys.argv[1]}.jpg')
P
