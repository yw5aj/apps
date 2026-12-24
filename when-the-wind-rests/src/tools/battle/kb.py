# 纯键盘打一场 + 存档写回 + 用时
from playwright.sync_api import sync_playwright
JS='''async()=>{for(let i=0;i<400;i++){ if(window.__done)return 'done'; const U=window.B&&B.ui; if(U){ if(document.querySelector('.bt-end'))return 'end'; if(U._cmd)return 'cmd'; if(U._ringOn&&U.ringT.k()>.955) return 'ring'} __step(1/40,false); if(i%4==0) await new Promise(r=>setTimeout(r,0)); } return 'run'}'''
import sys
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':960,'height':540}); errs=[]
    pg.on('console',lambda m: m.type in('error','warning') and 'GPU stall' not in m.text and errs.append(m.text[:300])); pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)[:500]))
    pg.goto('http://localhost:8105/dev/battle.html?shot=1&q=low&own&troop='+sys.argv[1]); pg.wait_for_function('window.B',timeout=60000); n=0; shots=0
    seqs=[['1','Enter'],['2','ArrowDown','Enter','ArrowRight','Enter'],['3'],['5','Enter','Enter'],['2','Escape','1','ArrowLeft','Enter'],['6','Enter'],['4','Enter','Enter']]
    import time; t0=time.time()
    while time.time()-t0<100:
        s=pg.evaluate(JS)
        if s=='ring': pg.keyboard.press('Space'); continue
        if s=='end':
            pg.wait_for_timeout(200); print('time(s)',pg.evaluate('B.view.t.toFixed(0)'),'rounds',pg.evaluate('B.b.round'),'cmds',n); pg.keyboard.press('Enter'); pg.wait_for_timeout(200); continue
        if s=='done': break
        if s=='cmd':
            if n<9: pg.evaluate('__step(.001,true)'); pg.wait_for_timeout(250); pg.screenshot(path=f'/home/claude/apps/when-the-wind-rests/src/shots/battle/k_{n}.png')
            for k in seqs[n%len(seqs)]:
                if pg.evaluate('!!B.ui._cmd'): pg.keyboard.press(k); pg.wait_for_timeout(25)
            if pg.evaluate("!!B.ui._cmd"): pg.keyboard.press('Escape'); pg.keyboard.press('Escape'); pg.keyboard.press('3'); pg.wait_for_timeout(20)
            n+=1
    print(pg.evaluate('JSON.stringify({done:__done,party:S.party,money:S.money,inv:S.inv})')); print(errs or 'no errors'); b.close()
