"""动作总览：python3 sheet.py <id> <out> [yaw]  每格=一个动作的代表帧"""
import sys,json,subprocess,os
from PIL import Image, ImageDraw
id_,out=sys.argv[1],sys.argv[2]; yaw=float(sys.argv[3]) if len(sys.argv)>3 else 25
C=[('idle',1),('sit',1),('sitGround',1),('talk',.8),('wave',.8),('nod',.3),('think',1),('surprised',.4),('sad',1),('laugh',.5),('cry',1),('point',.8),('give',1),('bow',.8),('phone',1),('sleep',1),('typing',1),('cheer',.45),('battle',.5),('attack',.3),('attack',.5),('cast',.55),('cast',.85),('hit',.1),('guard',.5),('down',1.4),('rest',1),('victory',.6),('strum',.3),('ride',1),('stretch',1.4),('pickup',.7),('work',.3),('sweep',.4),('lean',1),('listen',1),('kneel',1),('jump',.4),('sleepSit',1),('umbrella',1)]
F={'laugh':'laugh','cry':'cry','sad':'sad','surprised':'surprised','cheer':'smile','victory':'smile','talk':'smile','hit':'angry','attack':'angry','guard':'angry','rest':'tired','down':'sad'}
n=8; jobs=[]
for r in range(0,len(C),n):
  jobs.append(dict(out=f'_r{r}.png',w=1360,h=250,specs=[dict(id=id_,x=(i-3.5)*1.12,yaw=yaw,anim=a,t=t,face=F.get(a,'normal')) for i,(a,t) in enumerate(C[r:r+n])],view=dict(dist=14,fov=6.9,y=.78,pitch=12,ext=6)))
json.dump(jobs,open('/tmp/_sh.json','w')); subprocess.run('python3 shot.py /tmp/_sh.json | grep -v ReadPix',shell=True)
O='/home/claude/apps/when-the-wind-rests/src/shots/chars/'; s=Image.new('RGB',(1360,250*len(jobs)))
for k,j in enumerate(jobs):
  im=Image.open(O+j['out']); d=ImageDraw.Draw(im)
  for i,(a,t) in enumerate(C[k*n:k*n+n]): d.text((i*170+60,236),a,fill=(40,20,20))
  s.paste(im,(0,250*k)); os.remove(O+j['out'])
s.save(O+out)
