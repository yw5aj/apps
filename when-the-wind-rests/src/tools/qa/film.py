# 把一场戏按手机竖屏拍成连环画：python3 tools/qa/film.py 端口 场景id 输出.jpg [起始句] [句数] [每隔几秒也拍] [宽x高]
import sys,re,io,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pops import *
from PIL import Image,ImageDraw,ImageFont
FONT=os.popen('fc-list :lang=zh file').read().split(':')[0].strip() or None
def film(b,port,sid,out,a=0,n=99,every=0,W=412,H=860,cols=6,scale=.62,pre='',extra='',stop=600,keep=False,mp=None,ui=False,pick=None):
    rulemap(); s=next(x for x in scenes() if x['id']==sid); nm={'小满':'xiaoman','阿云':'ayun','周逸':'zhouyi'}
    m=MAPS.get(sid,s['map']); m=m if not m.startswith('_') else s['map']; m='shop' if sid in('ch1_shop','ch1_tea') else m
    m=mp or m
    q=f"ch={s['ch']}&map={m}&party={','.join(dict.fromkeys(nm.get(p,p) for p in s['party']))}&flags={','.join(s['flags'])}{extra}"
    g=Play(b,port,q,W,H); g.ev("()=>{game.battle=async()=>({win:true,exp:0});game.minigame=async()=>({win:true,ok:true,score:80})}")
    if not ui: g.g.add_style_tag(content='.dlg,.hud,.dtools,#hud{opacity:0!important}')
    if pre: g.ev(pre)
    if g.ev('game.story.current')!=sid: g.run('!game.story.running',200); g.ev(f"()=>{{game.startScene('{sid}')}}")
    ims=[];last='';k=-1;t=0;since=0
    while t<stop:
        g.run(None,.2); t+=.2; since+=.2
        r=g.ev("()=>{const d=document.querySelector('.dlg.open .tx')||document.querySelector('.dlg.open');const done=document.querySelector('.dlg.open .note.done')||true;return [d?d.textContent:'',game.story.running,game.story.at||'',game.ui.isBlack()]}")
        if not r[1] and t>1.5: break
        still=r[0]==g.__dict__.get('_pt'); g._pt=r[0]; done=still
        new=r[0] and r[0]!=last and not r[0].startswith(last[:1]+'\0')
        if new and not (last and r[0].startswith(last)): k+=1
        if r[0]: last=r[0]
        tick=every and since>=every
        if a<=k<a+n and (pick is None or k in pick) and not r[3] and (tick or (r[0] and g.__dict__.get('_sk')!=k and (len(r[0])>5 or done))):
            g._sk=k; since=0; im=Image.open(io.BytesIO(g.shot())).convert('RGB'); im=im.resize((int(im.width*scale),int(im.height*scale)),Image.LANCZOS); ims.append((im,f'{k} {t:.0f}s '+r[0][:14]))
        if k>=a+n: break
    if g.err: print(sid,'ERR',g.err[:3])
    if not ims: print(sid,'没拍到'); g.close(); return
    w,h=ims[0][0].size; rows=-(-len(ims)//cols); S=Image.new('RGB',(w*min(cols,len(ims)),h*rows),(30,30,30)); d=ImageDraw.Draw(S); F=ImageFont.truetype(FONT,13)
    for i,(im,l) in enumerate(ims): S.paste(im,(i%cols*w,i//cols*h)); d.text((i%cols*w+6,i//cols*h+4),l,fill=(255,255,120),font=F,stroke_width=2,stroke_fill=(0,0,0))
    S.save(out,quality=88); print(sid,len(ims),'张',out,flush=True)
    if keep: return g
    g.close()
if __name__=='__main__':
    A=sys.argv; f=lambda i,d:type(d)(A[i]) if len(A)>i else d
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=ARGS); wh=f(7,'412x860').split('x')
        film(b,A[1],A[2],A[3],f(4,0),f(5,99),f(6,0.0),int(wh[0]),int(wh[1])); b.close()
