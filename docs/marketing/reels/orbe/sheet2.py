import sys
from PIL import Image
k,n=sys.argv[1],int(sys.argv[2]);c=6;r=-(-n//c);o=Image.new('RGB',(c*330,r*586))
for i in range(n):o.paste(Image.open(f'{k}_{i}.jpg').resize((326,580),1),((i%c)*330,(i//c)*586))
o.save(f'sheet_{k}.jpg',quality=86)
