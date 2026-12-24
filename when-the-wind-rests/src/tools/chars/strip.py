"""连续帧条：python3 strip.py <id> <anim[,anim2..]> [yaw] [n] [dur] [out] [variant] [game]"""
import sys,json,subprocess
id_,anims=sys.argv[1],sys.argv[2].split(','); yaw=float(sys.argv[3]) if len(sys.argv)>3 else 90; n=int(sys.argv[4]) if len(sys.argv)>4 else 8; dur=float(sys.argv[5]) if len(sys.argv)>5 else 0; out=sys.argv[6] if len(sys.argv)>6 else f'strip_{id_}.png'; var=sys.argv[7] if len(sys.argv)>7 else ''
jobs=[]
for k,a in enumerate(anims):
  d=dur or 1.0
  jobs.append(dict(out=f'_s{k}.png',w=150*n,h=250,specs=[dict(id=id_,x=(i-(n-1)/2)*.9,yaw=yaw,anim=a,t=max(.02,(i+ (0 if a not in('walk','run') else 6))*d/(n if a in('walk','run') else n-1)),variant=var) for i in range(n)],view=dict(dist=14,fov=6.6,y=.78,pitch=12,ext=6)))
json.dump(jobs,open('/tmp/_st.json','w')); subprocess.run('python3 shot.py /tmp/_st.json | grep -v ReadPix',shell=True)
from PIL import Image
O='/home/claude/apps/when-the-wind-rests/src/shots/chars/'; im=[Image.open(O+j['out']) for j in jobs]; W=max(i.width for i in im); s=Image.new('RGB',(W,sum(i.height for i in im))); y=0
for i in im: s.paste(i,(0,y)); y+=i.height
s.save(O+out)
import os
for j in jobs: os.remove(O+j['out'])
