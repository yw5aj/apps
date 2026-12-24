# 手里拿的每样东西，一样一张近景：python3 tools/qa/props.py 端口 出图 [角色]
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from film import *
import re
K=re.findall(r"^  (\w+): \(\) =>",open(HERE+'/../../site/js/maps/_hand.js').read(),re.M); who=sys.argv[3] if len(sys.argv)>3 else 'xiaoman'
with sync_playwright() as pw:
    b=pw.chromium.launch(args=ARGS); g=Play(b,sys.argv[1],f"ch=1&map=shop&party=zhouyi,xiaoman&flags=c1_shop,c1_print&hold=1",500,500); g.g.add_style_tag(content='#ui{opacity:0!important}'); g.run('!game.story.running',30)
    ims=[]
    for k in K:
        g.ev("([k,w])=>{const e=game.eng,p=game.stage.find(w);p.free=true;p._keep=true;p.stop();p.teleport(-6.2,.6,.45);p.char._handOff?.();p.unhold();game.mapDef.calls.hand(game,w,k,60,'give');e.cam.focus({x:-6.2,y:-.05,z:.6},{dist:2.6,pitch:16,time:.01,horizon:0})}",[k,who]); g.run(None,1.0)
        d=g.ev("(w)=>{const a=game.stage.find(w),o=a.char.slots?.handR?.children.at(-1)||a.char.slots?.handL?.children.at(-1);return o?+o.position.length().toFixed(3):-1}",who)
        ims.append((Image.open(io.BytesIO(g.shot())).convert('RGB').resize((300,300)),f'{k} {d}'))
    n=6; S=Image.new('RGB',(300*n,300*-(-len(ims)//n))); d=ImageDraw.Draw(S); F=ImageFont.truetype(FONT,15)
    for i,(m,l) in enumerate(ims): S.paste(m,(i%n*300,i//n*300)); d.text((i%n*300+4,i//n*300+4),l,fill='white',font=F,stroke_width=2,stroke_fill='black')
    S.save(sys.argv[2]); print(S.size,g.err[:3])
