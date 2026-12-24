# 按原速重放一段戏（虚拟时间），逐帧看人物位置。给 pops.py / 单场检查用
import os,io,json
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']
class Play:
    def __init__(s,b,port,q,w=480,h=300):
        s.c=b.new_context(viewport={'width':w,'height':h}); s.c.add_init_script(path=HERE+'/../final/vtime.js'); g=s.g=s.c.new_page(); g.set_default_timeout(170000); s.err=[]
        g.on('pageerror',lambda e:s.err.append('PE '+str(e)[:300])); g.on('console',lambda m:s.err.append(m.text[:300]) if m.type in('error','warning') and not any(k in m.text for k in('GPU stall','AudioContext','GL_','WebGL','parallel')) else None)
        g.goto(f'http://localhost:{port}/index.html?shot=1&q=low&autoplay=1&pick=0&{q}'); 
        for _ in range(60):   # 载入时按真实时间一小口一小口推，免得一次 evaluate 等太久
            if s.run("window.__ready&&window.game&&game.eng&&game.eng.map&&!game.eng._loading&&game.mapDef",2,True): break
        s.run("game.mode==='explore'&&!game.ui.isBlack()",6)
    def run(s,cond=None,sec=1,real=False): return s.g.evaluate('([c,x,r])=>__V.run(c,x,r)',[cond,sec,real])
    def ev(s,js,a=None): return s.g.evaluate(js,a)
    def shot(s,path=None):
        s.ev('()=>{const e=game.eng;if(e&&!e._loading)e.render()}'); d=s.g.screenshot(path=path); return d
    def close(s): s.c.close()
