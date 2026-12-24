# 旁路检查：失败→接着打、自动打赢、快进、三道茶跨场、音乐层次。python3 tools/battle/paths.py [端口] [截图目录]
import sys, json
from playwright.sync_api import sync_playwright
PORT = sys.argv[1] if len(sys.argv) > 1 else '8131'; OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp'
RUN = '''async n=>{for(let i=0;i<n;i++){ if(window.__done)return 'done'; const U=window.B&&B.ui; if(U){ if(document.querySelector('.bt-end'))return 'end'; if(U._cmd&&!U.auto)return 'cmd'} __step(1/40,false); if(i%3==0) await new Promise(r=>setTimeout(r,0)); else await Promise.resolve()} return 'run'}'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': 412, 'height': 915}); errs = []
    pg.on('console', lambda m: m.type in ('error', 'warning') and 'GPU stall' not in m.text and errs.append(m.text[:400])); pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:600]))
    pg.goto(f'http://localhost:{PORT}/dev/battle.html?shot=1&q=low&kit&own'); pg.wait_for_function('window.__ready', timeout=60000)
    pg.evaluate("window.LOG=[];window.AUD={sfx(){},music(id){LOG.push('music '+id)},setLayers(n){LOG.push('L'+n)},setMuffle(n){LOG.push('M'+n)},jingle(id){LOG.push('jingle '+id)}}")
    def until(*want, n=400):
        for _ in range(n):
            s = pg.evaluate(RUN, 80)
            if s in want: return s
        return s
    def start(t, js=''): pg.evaluate("t=>{window.B=null;window.__done=null;window.LOG.length=0;window.__p=go(t,{audio:AUD});0}", t); until('cmd'); js and pg.evaluate(js)
    # 1 失败续打
    start('boss_xunhuan', "B.b.boss.hp=B.b.boss.maxHp*.5;B.b.checkPhase(B.b.boss);B.b.party.forEach(p=>{p.hp=1;p.bang=99});B.b.lastStand=false;B.ui.setAuto(true)"); s = until('end'); pg.evaluate('__step(.001,true)'); pg.wait_for_timeout(500); pg.screenshot(path=OUT + '/p_lose.png'); print('失败页', s, pg.inner_text('.bt-end').replace('\n', ' | '))
    pg.click('.bt-end button:has-text("接着打")'); pg.wait_for_timeout(100); pg.evaluate("B.ui.setAuto(false)"); until('cmd'); print('续打 段', pg.evaluate("[B.b.boss.phase,+(B.b.boss.hp/B.b.boss.maxHp).toFixed(2),B.b.xian,B.b.party.map(p=>p.hp/p.maxHp)]")); print(' 声音', pg.evaluate("LOG.join(' ')"))
    pg.evaluate("B.ui.setAuto(true)"); print('自动打头目', until('end', 'done'), pg.evaluate("B.b.over"))
    pg.evaluate('B.b.over=="win"') and pg.click('.bt-end button'); pg.evaluate("B.b.over!='win'&&document.querySelectorAll('.bt-end button').forEach((x,i,l)=>i==l.length-1&&x.click())"); until('done')
    # 2 三道茶跨场
    pg.evaluate("S.flags.tea=[]"); start('feng_4', "B.b.sip(B.b.party[0],'ku');B.ui.setAuto(true)"); until('end'); pg.evaluate('__step(.001,true)'); pg.wait_for_timeout(1200); pg.screenshot(path=OUT + '/p_win.png'); print('胜利页', pg.inner_text('.bt-end').replace('\n', ' | ')); pg.click('.bt-end button'); until('done'); print('茶带走', pg.evaluate("S.flags.tea"), '收集', pg.evaluate("Object.keys(S.flags).filter(k=>k.startsWith('last_')).length"), 'lv', pg.evaluate("S.party.map(p=>p.lv+':'+p.exp)"))
    # 3 终战：一直歇，看层数
    start('boss_jin'); n = 0
    while n < 80:
        s = until('cmd', 'done')
        if s == 'done': break
        pg.click('.bt-b.rest'); n += 1
    print('终战 歇', n, '次', pg.evaluate("window.__done&&__done.win"), pg.evaluate("LOG.join(' ')"))
    print('\n'.join(dict.fromkeys(errs)) or '零报错'); b.close()
