# 截图脚本：python3 tools/battle/shot.py "troop=feng_3&seed=1" 名字 960x540 "步骤;步骤"
# 步骤：w秒（推进）  s名（截图）  c选择器（点）  k键  x,y（点坐标）  e JS
import sys,time
from playwright.sync_api import sync_playwright
qs,name,size,steps=sys.argv[1:5]; W,H=map(int,size.split('x')); out='/home/claude/apps/when-the-wind-rests/src/shots/battle/'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':W,'height':H},has_touch=H>W,device_scale_factor=1); errs=[]
    pg.on('console',lambda m: (m.type in('error','warning') or '战果' in m.text) and 'GPU stall' not in m.text and errs.append(m.type+': '+m.text[:400])); pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)[:600]))
    pg.goto('http://localhost:8105/dev/battle.html?shot=1&q=medium&'+qs); 
    try: pg.wait_for_function('window.B',timeout=60000)
    except Exception as e: print('no B',e)
    def step(sec):
        n=int(sec*30)
        pg.evaluate('''async n=>{for(let i=0;i<n;i++){__step(1/30,false);await new Promise(r=>setTimeout(r,0))}__step(0.001,true)}''',n)
    for s in filter(None,steps.split(';')):
        t,a=s[0],s[1:]
        try:
            if t=='w': step(float(a))
            elif t=='s': step(0.02); pg.screenshot(path=f'{out}{name}_{a}.png')
            elif t=='c': pg.click(a,timeout=4000,force=True); pg.wait_for_timeout(250); step(0.1)
            elif t=='k': pg.keyboard.press(a); pg.wait_for_timeout(60); step(0.1)
            elif t=='e': print(pg.evaluate(a))
            elif t=='p': x,y=map(int,a.split(',')); pg.mouse.click(x,y); pg.wait_for_timeout(100); step(0.05)
        except Exception as e: print('STEP',s,str(e)[:200])
    print('\n'.join(errs) or 'no errors'); b.close()
