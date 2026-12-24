"""截图/试玩小工具：python3 tools/maze/shot.py 脚本.py 。脚本里用 open_(url,w,h) / snap(pg,name) / js(pg,code)"""
import sys, pathlib, time
from playwright.sync_api import sync_playwright
OUT = pathlib.Path('/home/claude/apps/when-the-wind-rests/src/shots/maze'); OUT.mkdir(parents=True, exist_ok=True)
BASE = 'http://localhost:8111/'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    logs = {}
    def log(t): t = t[:500]; logs[t] = logs.get(t, 0) + 1
    def open_(url, w=960, h=540):
        pg = b.new_page(viewport={'width': w, 'height': h}); pg.set_default_timeout(120000)
        pg.on('console', lambda m: log(m.type + ': ' + m.text) if m.type in ('error', 'warning') and 'GPU stall' not in m.text else None)
        pg.on('pageerror', lambda e: log('PAGEERROR ' + str(e) + ' ' + (e.stack or '')[:300]))
        pg.on('response', lambda r: log(f'{r.status} {r.url}') if r.status >= 400 else None)
        pg.goto(BASE + url); pg.wait_for_function('window.__ready', timeout=180000); return pg
    def snap(pg, name): pg.screenshot(path=str(OUT / (name + '.png')), timeout=120000)
    def js(pg, c): return pg.evaluate(c)
    try: exec(compile(open(sys.argv[1]).read(), sys.argv[1], 'exec'))
    finally:
        b.close()
        for l, n in logs.items(): print(n, l)
