# contact sheet: python3 tests/ui_sheet.py out cols a b c …
import sys; from PIL import Image
out,cols=sys.argv[1],int(sys.argv[2]); ims=[Image.open(f'shots/ui_{n}.jpg') for n in sys.argv[3:]]
w=max(i.width for i in ims); h=max(i.height for i in ims); rows=-(-len(ims)//cols); s=Image.new('RGB',(w*cols+8*(cols-1),h*rows+8*(rows-1)),'#888')
for k,i in enumerate(ims): s.paste(i,((k%cols)*(w+8),(k//cols)*(h+8)))
s.save(f'/tmp/{out}.jpg',quality=88)
