# 实时跑：python3 live.py "troop=..&q=low" 名字 WxH 间隔秒 张数 [auto按键 0/1]
import sys,time
from playwright.sync_api import sync_playwright
qs,name,size,dt,n=sys.argv[1:6]; W,H=map(int,size.split('x')); out='/home/claude/apps/when-the-wind-rests/src/shots/battle/'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':W,'height':H}); errs=[]
    pg.on('console',lambda m: (m.type in('error','warning') or '战果' in m.text) and 'GPU stall' not in m.text and errs.append(m.type+': '+m.text[:500])); pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)[:600]))
    pg.goto('http://localhost:8105/dev/battle.html?'+qs); pg.wait_for_function('window.B',timeout=60000)
    for i in range(int(n)): time.sleep(float(dt)); pg.screenshot(path=f'{out}{name}_{i:02d}.png')
    print(pg.evaluate('JSON.stringify([window.__done,B.b.round,eng.stats()])')); print('\n'.join(errs) or 'no errors'); b.close()
