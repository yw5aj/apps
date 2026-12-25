# 打包后的 dist：13 张图逐张打开，再用真战斗打一场（不算自动赢）
import subprocess,time,pathlib
import sys,cov
from playwright.sync_api import sync_playwright
D=pathlib.Path(__file__).resolve().parents[2]/(sys.argv[1] if len(sys.argv)>1 else 'dist'); s=subprocess.Popen(['python3','-m','http.server','8193','-d',str(D)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1); bad=[]
M='office plane oldtown shop maze_wind erhai_road zhoucheng maze_dye cangshan maze_fog shuanglang hotel seabed pier'.split()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    def page(q):
        g=b.new_page(viewport={'width':360,'height':640}); g.on('pageerror',lambda e:bad.append(q+' '+str(e)[:200])); g.on('response',lambda r:bad.append(f'{r.status} {r.url[-50:]}') if r.status>399 and 'favicon' not in r.url else None)
        g.on('console',lambda m:bad.append(q+' '+m.text[:200]) if m.type in('error','warning') and not any(k in m.text for k in('GPU stall','AudioContext','parallel_shader','favicon','404')) else None)
        cov.on(g); g.goto('http://localhost:8193/index.html?shot=1&q=low&fast=1&autoplay=1&pick=0'+q); g.wait_for_function('window.__ready',timeout=60000); return g
    for m in M:
        g=page('&map='+m); g.wait_for_function('m=>window.game?.S.map===m&&game.mapDef&&!game.eng._loading',arg=m,timeout=60000); g.evaluate("()=>{for(let i=0;i<20;i++)game.eng.step(1/20,false)}"); print(m,g.evaluate('game.eng&&game.S.map'),flush=True); cov.off(g,'map_'+m); g.close()
    s.terminate(); print('错误',len(bad),bad[:6]); b.close()
