import sys
from PIL import Image
o,c,*f=sys.argv[1:]; c=int(c); d='/home/claude/apps/when-the-wind-rests/src/shots/battle/'
I=[Image.open(d+x+'.png').convert('RGB') for x in f if __import__('os').path.exists(d+x+'.png')]; w,h=I[0].size; S=Image.new('RGB',(w*c,h*-(-len(I)//c)))
for i,x in enumerate(I): S.paste(x,(i%c*w,i//c*h))
S.save(d+o+'.png')
