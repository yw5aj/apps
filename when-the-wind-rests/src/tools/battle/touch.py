# 按准判定：给定真实误差（毫秒）与输入方式，核对结果；再实时跑一小段确认不卡。python3 tools/battle/touch.py [端口]
import sys, time
from playwright.sync_api import sync_playwright
P = sys.argv[1] if len(sys.argv) > 1 else '8136'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': 240, 'height': 480}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:300]))
    pg.goto(f'http://localhost:{P}/dev/battle.html?q=low&kit&shot=1&troop=feng_4'); pg.wait_for_function('window.B', timeout=120000)
    r = pg.evaluate('''async()=>{const out=[],U=B.ui,V=B.view;while(!U._cmd){__step(1/30,false);await new Promise(r=>setTimeout(r,0))}
      for(const sp of [1,2]) for(const type of ['mouse','touch']) for(const dt of [1/60,1/22]) { let row=[]; for(const ms of [-220,-120,-50,0,50,120,220]) {
        V.speed=sp; const g=U.ring('e0','atk',.7,1); V.eng.running=true; const real=.7/Math.min(sp,1.25), lag=(type=='touch'?45:20), hit=real*1000+ms+lag; let t=0; while(t+dt*1000<=hit){__step(dt,false);t+=dt*1000}
        const now=performance.now(); U._press?.({pointerType:type,timeStamp:now+(hit-t)}); V.eng.running=false; let x=0;while(U._ringOn&&x++<200)__step(dt,false); row.push(await g) } out.push(sp+'x '+type+' '+Math.round(1/dt)+'fps: '+row.join(' ')) } V.speed=1; return out}''')
    print('误差ms   -220 -120 -50 0 50 120 220\n' + '\n'.join(r)); pg.goto(f'http://localhost:{P}/dev/battle.html?q=low&kit&troop=feng_1&auto&speed=2'); pg.wait_for_function('window.B', timeout=120000); t = time.time()
    while time.time() - t < 150 and not pg.evaluate("!!document.querySelector('.bt-end')"): time.sleep(3)
    print('实时自动', round(time.time() - t), '秒', pg.evaluate("JSON.stringify({over:B.b.over,acts:B.b.acts,t:+B.view.t.toFixed(1),tw:B.view.tw.size,skip:!!B.ui._skip})"), errs or '零报错'); b.close()
