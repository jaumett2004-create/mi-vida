import sys;from PIL import Image,ImageDraw
P=sys.argv[4] if len(sys.argv)>4 else 's';L=sys.argv[2].split(',');n=int(sys.argv[3]) if len(sys.argv)>3 else 6;w,h=1500//n,1500//n*16//9
o=Image.new('RGB',(n*w,-(-len(L)//n)*h))
for k,t in enumerate(L):
    i=Image.open(f'{P}_{t}.jpg').resize((w-4,h-4));ImageDraw.Draw(i).text((6,h-22),t,fill='#0f0');o.paste(i,(k%n*w,k//n*h))
o.save(sys.argv[1])
