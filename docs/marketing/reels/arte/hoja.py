import glob,re,sys
from PIL import Image
n=sys.argv[1:];F=[f for k in n for f in sorted(glob.glob(f's_{k}_*.jpg'),key=lambda f:float(re.findall(r'_([\d.]+)\.jpg',f)[0]))]
c=min(8,len(F));im=Image.new('RGB',(c*300,-(-len(F)//c)*536))
for i,f in enumerate(F):im.paste(Image.open(f).resize((300,533)),(i%c*300,i//c*536))
im.save('h.jpg',quality=90);print([f[2:-4] for f in F])
