# 每个坐着的人拍一张近景（3/4 侧）：python3 tools/qa/sits.py 端口 输出.jpg 场景id[:地图] ...
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from film import *
CL="""([id,yaw,d,h])=>{const e=game.eng,a=id==='zhouyi'?e.player:(e.npcs.get(id)||e.followers.list.find(f=>f.id===id)),c=e.camera,p=a.obj.position,q=c.position.clone(),r=c.quaternion.clone(),f=c.fov,an=a.angle+yaw;c.position.set(p.x+Math.sin(an)*d,p.y+h,p.z+Math.cos(an)*d);c.lookAt(p.x,p.y+.55,p.z);c.fov=30;c.near=.2;c.updateProjectionMatrix();c.updateMatrixWorld(true);if(e.camera.matrixWorldInverse)c.matrixWorldInverse.copy(c.matrixWorld).invert();e.render();
 return [a.char.clip?.name,a.char.seatFwd]}"""
ALL="""()=>{const e=game.eng,o=[];const L=[['zhouyi',e.player],...e.npcs,...e.followers.list.map(f=>[f.id,f])];for(const [id,a] of L){const n=a.char?.clip?.name,b=a.char?.playing?.o?.base;if(a.visible===false||!a.obj.visible||a.path||!/^(sit|sitGround|sleepSit|rest|typing|ride)$/.test(n||'')&&!b||/^(cat|mao)/.test(id))continue;o.push([id,n,a.x.toFixed(1),a.z.toFixed(1)])}return o}"""
def sits(b,port,jobs,out,size=300,cols=7,yaw=.75,sec=150):
    ims=[]; rulemap(); nm={'小满':'xiaoman','阿云':'ayun','周逸':'zhouyi'}
    for j in jobs:
        sid,_,mp=j.partition(':'); s=next(x for x in scenes() if x['id']==sid); m=MAPS.get(sid,s['map']); m=mp or (m if not m.startswith('_') else s['map'])
        g=Play(b,port,f"ch={s['ch']}&map={m}&party={','.join(dict.fromkeys(nm.get(p,p) for p in s['party']))}&flags={','.join(s['flags'])}",size,size)
        g.ev("()=>{game.battle=async()=>({win:true,exp:0});game.minigame=async()=>({win:true,ok:true,score:80})}"); g.g.add_style_tag(content='#ui,.dlg,.hud{opacity:0!important}')
        if g.ev('game.story.current')!=sid: g.run('!game.story.running',200); g.ev(f"()=>{{game.startScene('{sid}')}}")
        seen={}; t=0
        while t<sec:
            g.run(None,.8); t+=.8
            if g.ev('game.ui.isBlack()||!game.eng.map'): continue
            for id,n,x,z in g.ev(ALL):
                k=(id,n,x,z); seen[k]=seen.get(k,0)+1
                if seen[k]!=2: continue
                r=g.ev(CL,[id,yaw,3.6,1.5]); im=Image.open(io.BytesIO(g.g.screenshot())).convert('RGB'); ims.append((im,f'{sid[:9]} {id} {n} {r[1] or 0:.2f}'))
            if t>3 and not g.ev('game.story.running'): break
        print(sid,len(seen),g.err[:2],flush=True); g.close()
    rows=-(-len(ims)//cols); S=Image.new('RGB',(size*cols,size*rows)); d=ImageDraw.Draw(S); F=ImageFont.truetype(FONT,14)
    for i,(im,l) in enumerate(ims): S.paste(im,(i%cols*size,i//cols*size)); d.text((i%cols*size+4,i//cols*size+4),l,fill=(255,255,120),font=F,stroke_width=2,stroke_fill=(0,0,0))
    S.save(out,quality=88); print(out,S.size)
if __name__=='__main__':
    with sync_playwright() as pw: sits(pw.chromium.launch(args=ARGS),sys.argv[1],sys.argv[3:],sys.argv[2])
