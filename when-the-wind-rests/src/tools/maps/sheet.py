import sys,os
from PIL import Image
try: os.remove('/home/claude/apps/when-the-wind-rests/src/shots/coast/sheet.png')
except OSError: pass
D='/home/claude/apps/when-the-wind-rests/src/shots/coast/'; ns=sys.argv[1:]; im=[Image.open(D+n+'.png') for n in ns]; w,h=im[0].size; c=2 if w>h else 4
o=Image.new('RGB',(w*c,h*((len(im)+c-1)//c)))
for k,i in enumerate(im): o.paste(i,((k%c)*w,(k//c)*h))
o.save(D+'sheet.png')
