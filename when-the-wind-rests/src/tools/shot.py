"""截图小工具： python3 tools/shot.py <脚本.py>。脚本里可用 page_at(w,h,url) / snap(page,name)，跑完关浏览器。
默认视口三种：竖屏 412x915、横屏手机 915x412、桌面 1280x720。"""
import sys, pathlib
from playwright.sync_api import sync_playwright
OUT = pathlib.Path('/home/claude/apps/when-the-wind-rests/src/shots/ui'); OUT.mkdir(parents=True, exist_ok=True)
BASE = 'http://localhost:8107/'
VP = {'p': (412, 915), 'l': (915, 412), 'd': (1280, 720)}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    logs = []
    def page_at(v, url, touch=None):
        w, h = VP[v]
        c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, has_touch=v != 'd' if touch is None else touch)
        pg = c.new_page(); pg.set_default_timeout(30000)
        pg.on('console', lambda m: logs.append(f'[{v}] {m.type}: {m.text}') if m.type in ('error', 'warning') else None)
        pg.on('pageerror', lambda e: logs.append(f'[{v}] PAGEERROR {e} {(e.stack or "")[:400]}'))
        pg.on('response', lambda r: logs.append(f'[{v}] {r.status} {r.url}') if r.status >= 400 else None)
        pg.goto(BASE + url); pg.wait_for_function('window.__ready', timeout=90000)
        return pg
    def snap(pg, name): pg.screenshot(path=str(OUT / (name + '.png')))
    try: exec(compile(open(sys.argv[1]).read(), sys.argv[1], 'exec'))
    finally:
        b.close()
        seen = {}
        for l in logs: seen[l[:300]] = seen.get(l[:300], 0) + 1
        for l, n in seen.items(): print(n, l)
