"""地图截图： python3 tools/maps/snap.py 脚本.py （脚本里用 open_(url,vp) / step(pg,秒) / snap(pg,名)）。
vp: d=960x540  p=412x915  l=915x412"""
import sys, pathlib, time
from playwright.sync_api import sync_playwright
OUT = pathlib.Path('/home/claude/apps/when-the-wind-rests/src/shots/coast'); PORT = 8111
VP = {'d': (960, 540), 'p': (412, 915), 'l': (915, 412)}
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    logs = []
    def open_(url, vp='d', q='medium'):
        w, h = VP[vp]
        c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, has_touch=vp != 'd'); pg = c.new_page(); pg.set_default_timeout(120000)
        pg.on('console', lambda m: logs.append(f'{m.type}: {m.text[:600]}') if m.type in ('error', 'warning') or m.text.startswith('##') else None)
        pg.on('pageerror', lambda e: logs.append(f'PAGEERROR {e} {(e.stack or "")[:500]}'))
        pg.goto(f'http://localhost:{PORT}/index.html?{url}&q={q}'); pg.wait_for_function('window.__ready', timeout=120000)
        pg.wait_for_function("game.eng.map&&game.mode==='explore'", timeout=120000); return pg
    def step(pg, sec, dt=1/20): pg.evaluate('([dt,n])=>{for(let i=0;i<n;i++) game.eng.step(dt,false)}', [dt, max(1, round(sec / dt))])
    def snap(pg, name, ui=True):
        pg.evaluate('()=>{game.eng.step(1/60,true)}')
        if not ui: pg.evaluate("()=>{document.querySelector('#ui').style.visibility='hidden'}")
        pg.screenshot(path=str(OUT / (name + '.png')))
        if not ui: pg.evaluate("()=>{document.querySelector('#ui').style.visibility=''}")
    def stats(pg): print(pg.evaluate('()=>JSON.stringify(game.eng.stats())'))
    t0 = time.time()
    try: exec(compile(open(sys.argv[1]).read(), sys.argv[1], 'exec'))
    finally:
        b.close(); seen = {}
        for l in logs: seen[l] = seen.get(l, 0) + 1
        for l, n in list(seen.items())[:40]: print(n, l)
        print('用时', round(time.time() - t0, 1))
