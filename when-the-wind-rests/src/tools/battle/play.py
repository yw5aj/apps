# 真点鼠标打仗并量手感：python3 tools/battle/play.py "feng_1,feng_2" [WxH] [speed] [policy=smart|basic|auto] [截图目录] [端口] [额外 query]
# 每场输出：真实秒数（动画，按 1/40 步进累计）、+思考（每次下令 2.2 秒）、下令数、各动作次数、点错目标次数、两个最优解的分差（小=真选择）
import sys, time, json, random, os
from playwright.sync_api import sync_playwright
A = sys.argv; troops = A[1].split(','); W, H = map(int, (A[2] if len(A) > 2 else '412x915').split('x')); SP = A[3] if len(A) > 3 else '1'; POL = A[4] if len(A) > 4 else 'smart'; OUT = A[5] if len(A) > 5 else ''; PORT = A[6] if len(A) > 6 else '8136'; EXTRA = A[7] if len(A) > 7 else ''
RUN = '''async n=>{for(let i=0;i<n;i++){ if(window.__done)return 'done'; const U=window.B&&B.ui; if(U){ if(document.querySelector('.bt-end'))return 'end'; if(U._cmd)return 'cmd';
 if(U._ringOn&&U.ringT.k()>=(window.__aim??=1+(Math.random()+Math.random()-1)*.22)){window.__aim=null;return 'ring'} if(!U._ringOn)window.__aim=null }
 __step(1/40,false); window.__T=(window.__T||0)+1/40; if(i%3==0) await new Promise(r=>setTimeout(r,0)); else await Promise.resolve()} return 'run'}'''
WHY = '''async pol=>{const m=await import('../js/battle/ai.js'),b=B.b,u=B.ui.u; if(pol==='basic'){const f=b.foes(u);f.sort((a,c)=>a.hp-c.hp);return u.bang>=65?{a:{kind:'rest'}}:{a:{kind:'skill',id:u.skills[0],target:f[0].uid}}} const r=m.rank?m.rank(b,u):null; return {a:r?r[0][1]:m.decide(b,u,'auto'),gap:r&&r[1]?r[0][0]-r[1][0]:null}}'''
NAME = '''async a=>{const m=await import('../js/battle/core.js');return a.kind=='burn'?'焚·'+m.JIAMA[a.id].name:({skill:m.SKILLS,combo:m.COMBOS,item:m.ITEMS})[a.kind][a.id].name}'''
if OUT: os.makedirs(OUT, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': W, 'height': H}); errs = []
    pg.on('console', lambda m: m.type in ('error', 'warning') and 'GPU stall' not in m.text and errs.append(m.text[:300])); pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:600]))
    pg.goto(f'http://localhost:{PORT}/dev/battle.html?shot=1&q=low&speed={SP}&{EXTRA}'); 
    for k in range(5):
        try: pg.wait_for_function('window.__ready', timeout=35000); break
        except Exception: print('页面没起来，重载', pg.evaluate('document.readyState'), errs[-2:], flush=True); pg.reload()
    pg.set_default_timeout(9000)
    for t in troops:
        pg.evaluate("t=>{window.B=null;window.__done=null;window.__T=0;window.__aim=null;window.__p=go(t);window.__p.catch(e=>console.error('BATTLE '+e.stack));0}", t)
        t0 = time.time(); n = 0; cnt = {}; miss = 0; gaps = []; shot = 0; rounds = 0; lost = 0; seq = []
        while time.time() - t0 < 420:
            s = pg.evaluate(RUN, 60)
            if s == 'done': break
            if s == 'ring': pg.mouse.click(W * .5, H * .4); continue
            if s == 'end':
                pg.evaluate('__step(.001,true)'); pg.wait_for_timeout(350)
                if OUT: pg.screenshot(path=f'{OUT}/{t}_end.png')
                rounds = pg.evaluate('B.b.round'); lost = pg.evaluate("B.b.over!=='win'")
                bs = pg.query_selector_all('.bt-end button'); (bs[-1]).click(); pg.wait_for_timeout(60); continue
            if s == 'run':
                if OUT and shot % 3 == 0 and shot < 60: pg.evaluate('__step(.001,true)'); pg.screenshot(path=f'{OUT}/{t}_{shot:02d}.png')
                shot += 1; continue
            if POL == 'auto': pg.evaluate("B.ui.setAuto(true)"); continue
            r = pg.evaluate(WHY, POL); a = r['a']; n += 1; k = a['kind']; basic = pg.evaluate('B.ui.u.skills[0]')
            if r.get('gap') is not None: gaps.append(r['gap'])
            key = 'atk' if k == 'skill' and a['id'] == basic else k if k in ('rest', 'burn') else a.get('id', k); cnt[key] = cnt.get(key, 0) + 1; seq.append(key)
            if OUT and n <= 40: pg.evaluate('__step(.001,true)'); pg.wait_for_timeout(120); pg.screenshot(path=f'{OUT}/{t}_c{n:02d}.png')
            pg.wait_for_timeout(230)
            if key in ('atk', 'rest'): pg.click('.bt-b.' + key)
            else: pg.click('.bt-b.' + k); pg.wait_for_timeout(180); pg.click(f'.bt-row:has-text("{pg.evaluate(NAME, a)}")', force=True)
            pg.wait_for_timeout(20)
            if pg.evaluate("!!B.ui._cmd&&B.ui.level=='aim'"):
                pg.evaluate("()=>{const o=B.ui._cmd;B.ui._cmd=x=>{window.__got=x.target;o(x)}}"); tg = a.get('target')
                if pg.evaluate("B.ui._aim.foe"): x, y = pg.evaluate("t=>{const s=B.view.screen(t,.5);return [s.x,s.y]}", tg); pg.mouse.click(x, y)
                else: i = int(tg[1:]); pg.query_selector_all('.bt-card')[i].click()
                pg.wait_for_timeout(20); got = pg.evaluate('window.__got')
                if got != tg: miss += 1
                if pg.evaluate("!!B.ui._cmd"): pg.evaluate("t=>B.ui._shoot(t)", tg)
        T = pg.evaluate('window.__T'); d = pg.evaluate('JSON.stringify(window.__done)'); d = json.loads(d) if d else None
        gaps.sort(); g = gaps[len(gaps) // 2] if gaps else 0
        print(f"{t:14s} {'赢' if d and d['win'] else '输' if d else '卡住'} {rounds:2d}轮 动画{T:5.0f}s 含思考{T + n * 2.2:5.0f}s 下令{n:3d} 点错{miss} 分差中位{g:4.0f} | " + ' '.join(f'{k}{v}' for k, v in sorted(cnt.items(), key=lambda x: -x[1])), flush=True)
        print('      ', ' '.join(seq[:40]), flush=True)
        if not d: print('  STATE', pg.evaluate("JSON.stringify({cmd:!!B.ui._cmd,ring:B.ui._ringOn,lvl:B.ui.level,over:B.b.over})")); break
    print('\n'.join(dict.fromkeys(errs)) or '零报错'); b.close()
