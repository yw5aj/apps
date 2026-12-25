# 真点按钮打仗：python3 e2e.py "troop1,troop2" [policy=smart|mash|auto|flee|lose] [WxH] [shots]
import sys,time,json,random
from playwright.sync_api import sync_playwright
troops=sys.argv[1].split(','); pol=sys.argv[2]; W,H=map(int,(sys.argv[3] if len(sys.argv)>3 else '960x540').split('x')); shots=int(sys.argv[4]) if len(sys.argv)>4 else 0; extra=sys.argv[5] if len(sys.argv)>5 else ''
out='/home/claude/apps/when-the-wind-rests/src/shots/battle/'
JS='''async n=>{for(let i=0;i<n;i++){ if(window.__done)return 'done'; const U=window.B&&B.ui; if(U){ if(document.querySelector('.bt-end'))return 'end'; if(U._cmd)return 'cmd'; if(U._ringOn){ const k=U.ringT.k(); if(k>.955){ if(window.__miss){} else {U._press();} } } } __step(1/40,false); if(i%4==0) await new Promise(r=>setTimeout(r,0)); else await Promise.resolve()} return 'run'}'''
with sync_playwright() as p:
    ok=True
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':W,'height':H}); errs=[]
    pg.on('console',lambda m: m.type in('error','warning') and 'GPU stall' not in m.text and errs.append(m.type+': '+m.text[:500])); pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)[:800]))
    sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../qa'); import cov; cov.on(pg)
    pg.goto('http://localhost:8105/dev/battle.html?shot=1&q=low&'+('auto&' if pol=='auto' else '')+extra); pg.wait_for_function('window.__ready'); pg.set_default_timeout(2500); pg.add_style_tag(content='*{animation-duration:.01s!important;animation-delay:0s!important}.bt-num span,.bt-word span,.bt-last span{animation:none!important}')
    lastq=None; rnd=random.Random(5); k=0
    for t in troops:
        t0=time.time(); pg.evaluate("t=>{window.B=null;window.__done=null;window.__p=go(t);window.__miss=%s;window.__p.catch(e=>console.error('BATTLE '+e.stack));0}"%('true' if pol=='lose' else 'false'),t); n=0; ended=0
        while time.time()-t0<150:
            s=pg.evaluate(JS,31 if shots and k<shots else 400)
            if shots and s in('cmd','run') and k<shots and (n>0): pg.evaluate('__step(.001,true)'); pg.screenshot(path=f'{out}e_{k:02d}.png'); k+=1
            if s=='done': break
            if s=='end':
                if shots: pg.evaluate('__step(.001,true)'); pg.wait_for_timeout(1300); pg.screenshot(path=f'{out}e_end{ended}.png')
                bs=pg.query_selector_all('.bt-end button'); ended+=1; (bs[0] if ended==1 or len(bs)==1 else bs[-1]).click(force=True); pg.wait_for_timeout(120); continue
            if s=='cmd':
                n+=1
                if pg.evaluate("B.ui.level!='main'"): print('  ??? level',pg.evaluate('B.ui.level+" "+B.ui.kind'),lastq); pg.evaluate('__step(.001,true)'); pg.screenshot(path=out+'stuck.png'); pg.evaluate('B.ui.back();B.ui.back()')
                if pol=='flee': pg.click('.bt-tool:nth-child(3)'); pg.wait_for_timeout(20); continue
                if pol=='smart': a=pg.evaluate("async()=>{const m=await import('../js/battle/ai.js');const a=m.decide(B.b,B.ui.u,'auto');return a}")
                else: a=rnd.choice([{'kind':'skill','id':None},{'kind':'skill','id':'x'},{'kind':'rest'},{'kind':'combo'},{'kind':'item'},{'kind':'burn'}])
                kd=a['kind']; basic=pg.evaluate("B.ui.u.skills[0]")
                if kd=='skill' and (a.get('id') in (None,basic)): pg.click('.bt-b.atk',force=True)
                elif kd=='rest': pg.click('.bt-b.rest',force=True)
                else:
                    sel='.bt-b.'+kd
                    if pg.query_selector(sel+'.off'): pg.click('.bt-b.rest',force=True)
                    else:
                        pg.click(sel,force=True); pg.wait_for_timeout(60); rows=pg.query_selector_all('.bt-row:not(.off)')
                        if not rows: pg.click('.bt-x'); pg.click('.bt-b.rest',force=True)
                        elif pol=='smart':
                            nm=pg.evaluate("async a=>{const m=await import('../js/battle/core.js');return a.kind=='burn'?'焚·'+m.JIAMA[a.id].name:({skill:m.SKILLS,combo:m.COMBOS,item:m.ITEMS})[a.kind][a.id].name}",a); pg.click(f'.bt-row:has-text("{nm}")',force=True)
                        else: rnd.choice(rows).click(force=True)
                pg.wait_for_timeout(20)
                if pg.evaluate("B.ui._cmd&&B.ui.level=='aim'"):
                    if a.get('target') and pol=='smart': pg.evaluate("t=>B.ui._shoot(t)",a['target'])
                    else:
                        foe=pg.evaluate("B.ui._aim.foe")
                        if foe: q=pg.evaluate("(()=>{const l=B.ui._aim.pool,t=l[Math.floor(Math.random()*l.length)],s=B.view.screen(t.uid,.5);return [s.x,s.y]})()"); lastq=q; pg.mouse.click(*q)
                        else: rnd.choice(pg.query_selector_all('.bt-card')).click(force=True)
                        pg.wait_for_timeout(20)
        r=pg.evaluate('JSON.stringify(window.__done&&{win:__done.win,fled:__done.fled,turns:__done.turns,exp:__done.exp,drops:__done.drops,tries:__done.tries})'); print(t,r,'cmds',n,round(time.time()-t0,1),'s')
        if r=='null': print('  STATE',pg.evaluate("JSON.stringify({cmd:!!B.ui._cmd,ring:B.ui._ringOn,lvl:B.ui.level,over:B.b.over,actor:B.b.actor?.uid,tw:B.view.tw.size,round:B.b.round})")); break
    cov.off(pg,'battle_'+pol+troops[0]); print('\n'.join(dict.fromkeys(errs)) or 'no errors'); b.close()
