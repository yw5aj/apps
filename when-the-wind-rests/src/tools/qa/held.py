# 逐场看手里拿的东西：谁手上多了东西、或在做拿东西的动作，就在她/他身上拍一张近景。python3 tools/qa/held.py 端口 出图前缀 [场景前缀…]
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import pops; from film import *
from pops import scenes
pops.rulemap(); PORT,OUT=sys.argv[1:3]; ONLY=sys.argv[3:]; nm={'小满':'xiaoman','阿云':'ayun','周逸':'zhouyi'}
SRC={}
for n in range(6):
    cur=None
    for l in open(f'{pops.D}/ch{n}.js').read().split('\n'):
        if l.startswith('@scene'): cur=l.split()[1]; SRC[cur]=''
        elif cur: SRC[cur]+=l+'\n'
NEED=lambda s:any(k in SRC.get(s,'') for k in('!call hand ','phone','give','!call ep_','read','page_on','shore_one','eat'))
Q="""()=>{const e=game.eng,o=[],all=new Map([['zhouyi',e.player]]);for(const[k,a]of e.npcs)all.set(k,a);for(const f of e.followers.list)all.set(f.id,f);for(const[id,a]of all){const c=a.char;if(!c?.slots||a.visible===false||(c.opacity??1)<.2||!a.hold&&!/^(zhouyi|xiaoman|ayun|anai)$/.test(id))continue;const n=['handL','handR'].reduce((s,k)=>s+(c.slots[k]?.children.length||0),0),cl=c.clip?.name||'';const pr=Object.keys(c.props||{}).filter(k=>k!=='umbrella'&&(c.rig?.i[k]?.show||0)>.5);if(!n&&!pr.length)continue;const H=c.rig.i;o.push([id,id+'|'+cl+'|'+n+'|'+pr])}return o}"""
AIM="""(id)=>{const e=game.eng,a=id==='zhouyi'?e.player:e.npcs.get(id)||e.followers.list.find(f=>f.id===id);if(!a)return null;const p=a.obj.position,q=e.project({x:p.x,y:p.y+.62*(a.char.scale||1),z:p.z}),r=e.project({x:p.x,y:p.y+1.5,z:p.z}),b=e.project({x:p.x,y:p.y,z:p.z});return [q.x,q.y,Math.abs(b.y-r.y)]}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(args=ARGS); ims=[]
    for s in scenes():
        if not s['id'].startswith('ch') or not NEED(s['id']) or ONLY and not any(s['id'].startswith(o) for o in ONLY): continue
        m=pops.MAPS.get(s['id'],s['map']); m=s['map'] if m.startswith('_') else m
        try:
            c=Play(b,PORT,f"ch={s['ch']}&map={m}&party={','.join(dict.fromkeys(nm.get(p,p) for p in s['party']))}&flags={','.join(s['flags'])}&hold=1",700,1100); c.g.add_style_tag(content='#ui>*:not(.fade){opacity:0!important}')
            c.ev("()=>{game.battle=async()=>({win:true,exp:0});game.minigame=async()=>({win:true,ok:true,score:80})}")
            if c.ev('game.story.current')!=s['id']: c.run('!game.story.running',60); c.ev(f"()=>{{game.startScene('{s['id']}')}}")
            seen=set()
            for _ in range(400):
                c.run(None,.5); cur=c.ev('game.story.current')
                if cur!=s['id']: break
                for id,k in c.ev(Q):
                    if k in seen: continue
                    seen.add(k); a=c.ev(AIM,id)
                    if not a or not(0<a[0]<700 and 0<a[1]<1100): continue
                    h=max(60,min(520,a[2]*1.0)); im=Image.open(io.BytesIO(c.shot())).convert('RGB').crop((int(a[0]-h*.6),int(a[1]-h*.62),int(a[0]+h*.6),int(a[1]+h*.58))).resize((240,240),Image.LANCZOS); ims.append((im,s['id'][:14]+' '+c.ev("game.story.at.split(':')[1]"),k))
            c.close()
        except Exception as x: print('!!',s['id'],str(x)[:120],flush=True)
    print(len(ims)); F=ImageFont.truetype(FONT,12)
    for p in range(0,len(ims),40):
        L=ims[p:p+40]; S=Image.new('RGB',(240*8,240*-(-len(L)//8))); d=ImageDraw.Draw(S)
        for i,(m,l,k) in enumerate(L): S.paste(m,(i%8*240,i//8*240)); d.text((i%8*240+3,i//8*240+2),l,fill=(255,255,120),font=F,stroke_width=2,stroke_fill='black'); d.text((i%8*240+3,i//8*240+224),k[:34],fill='white',font=F,stroke_width=2,stroke_fill='black')
        S.save(f'{OUT}{p//40}.jpg',quality=88)
