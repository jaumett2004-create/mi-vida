import sys,glob,numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as X
def l(f):
    i=Image.open(f);i.draft('RGB',(270,480));return np.asarray(i.resize((54,96))).astype(float).mean(2)
for n in sys.argv[1:]:
    T=np.stack(list(X(3).map(l,sorted(glob.glob(f'f_{n}/*.jpg')))))
    # caja oscura respecto a los dos vecinos
    d=np.minimum(T[:-2],T[2:])-T[1:-1];q=(d>25).mean((1,2));print(n,len(T),[(i+1,round(float(v),3)) for i,v in enumerate(q) if v>.02])
