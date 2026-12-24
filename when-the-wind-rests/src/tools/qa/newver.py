# 换版：先装甲版，服务器换成乙版，重开后应出现“有新版”，点了才换；战斗和对话里不出现
import subprocess,time,os
from playwright.sync_api import sync_playwright
os.system('rm -rf /tmp/upd/w; cp -r /tmp/upd/a /tmp/upd/w')
srv=subprocess.Popen(['python3','-m','http.server','8178','-d','/tmp/upd/w'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
U='http://localhost:8178/'; ver="document.querySelector('meta[name=app-version]').content"
def wait(g,js,s):
    t=time.time()
    while time.time()-t<s:
        try:
            if g.evaluate(js): return round(time.time()-t,1)
        except Exception: pass
        time.sleep(.3)
    return None
vis="(()=>{const b=document.getElementById('newver');return !!b&&b.style.display!=='none'})()"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); c=b.new_context(viewport={'width':412,'height':800}); g=c.new_page(); err=[]; g.on('pageerror',lambda e:err.append(str(e)))
    g.goto(U); print('存好',wait(g,"document.getElementById('offl')?.textContent.includes('存好了')",60),g.evaluate(ver))
    os.system('rsync -a --delete --checksum /tmp/upd/b/ /tmp/upd/w/ || (rm -rf /tmp/upd/w/*; cp -r /tmp/upd/b/. /tmp/upd/w)')
    g.goto(U+'?map=oldtown&fast=1'); print('探索里出现',wait(g,vis,60),'仍是',g.evaluate(ver),g.evaluate('game.mode')); g.screenshot(path='/tmp/nv_explore.png')
    g.evaluate("game.mode='battle'"); time.sleep(2.5); print('战斗里可见',g.evaluate(vis)); g.evaluate("game.mode='explore'")
    g.goto(U); print('标题出现',wait(g,vis,60),g.evaluate(ver)); g.screenshot(path='/tmp/nv_title.png')
    g.click('#newver'); print('换好',wait(g,ver+"==='1.24'",30)); time.sleep(8); print('还提示吗',g.evaluate(vis),'缓存',g.evaluate('caches.keys()'),'错误',err); b.close()
srv.terminate()
