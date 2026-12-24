# 断网试玩：联网打开一次，等存好，关掉服务器，再开新网页，把每张图和一场战斗走一遍
import sys,subprocess,time
from playwright.sync_api import sync_playwright
P=8177; srv=subprocess.Popen(['python3','-m','http.server',str(P),'-d','/home/claude/apps'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
U=f'http://localhost:{P}/when-the-wind-rests/'
A=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
with sync_playwright() as p:
    b=p.chromium.launch(args=A); c=b.new_context(viewport={'width':412,'height':800}); g=c.new_page(); bad=[]
    t=time.time(); g.goto(U)
    seen=set()
    while time.time()-t<150:
        s=g.evaluate("document.getElementById('offl')?.textContent||''"); seen.add(s)
        if '存好了' in s: break
        time.sleep(.3)
    print('存好',round(time.time()-t),'秒',sorted(seen)[-3:]); g.screenshot(path='/tmp/off1.png'); g.close()
    srv.terminate(); srv.wait(); c.set_offline(True)
    try: import urllib.request; urllib.request.urlopen(U,timeout=2); print('服务器还开着!')
    except Exception: print('已断网')
    for m in sys.argv[1:] or ['','office','oldtown','shop','seabed','hotel']:
        g=c.new_page(); g.on('pageerror',lambda e:bad.append(str(e)[:150])); g.on('requestfailed',lambda r:bad.append('FAIL '+r.url[-60:])); g.on('console',lambda x:bad.append(x.text[:150]) if x.type in('error','warning') and 'GL' not in x.text else None)
        t=time.time(); g.goto(U+(f'?map={m}&fast=1' if m else '')); ok=False
        while time.time()-t<60 and not ok:
            time.sleep(1); ok=g.evaluate("(()=>{const x=document.getElementById('boot');return !x||getComputedStyle(x).display==='none'||getComputedStyle(x).opacity==='0'})()")
        time.sleep(3); g.screenshot(path=f'/tmp/off_{m or "title"}.png'); print(m or 'title','好' if ok else '没开起来',round(time.time()-t)); g.close()
    print('错误',len(bad),bad[:8]); b.close()
