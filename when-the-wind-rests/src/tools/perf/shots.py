"""画质对比截图：同一变体、同一时刻，旧版/新版各一张，再拼成左右对照。
python3 tools/perf/shots.py <旧站目录> <新站目录> <输出目录> [-q medium] [-m 子串] [--vp 412x915]"""
import sys, os, subprocess, time, argparse
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
sys.path.insert(0, os.path.dirname(__file__)); from variants import V
A = argparse.ArgumentParser(); A.add_argument('old'); A.add_argument('new'); A.add_argument('out'); A.add_argument('-q', default='medium'); A.add_argument('-m', default=''); A.add_argument('--vp', default='412x915'); A.add_argument('--dpr', type=float, default=1.5); A.add_argument('--touch', action='store_true'); a = A.parse_args()
src = open(os.path.join(os.path.dirname(__file__), 'measure.py')).read(); LOAD = src.split("LOAD = '''")[1].split("'''")[0]
os.makedirs(a.out, exist_ok=True); w, h = map(int, a.vp.split('x'))
LOAD = 'async args => { const s = 12345; let r = s; Math.random = () => (r = (r * 16807) % 2147483647) / 2147483647; const fn = ' + LOAD.strip().replace('nodraw = true', 'nodraw = false') + '; await fn(args); const e = game.eng, d = e.cam; e.clock.t = 10; __gpu.nodraw = false; for (const n of [...e.npcs.values(), e.player, ...e.followers.list]) { n.obj.updateMatrixWorld() } for (let i = 0; i < 24; i++) e.step(1 / 60, i > 21); }'
def run(root, tag, port):
  srv = subprocess.Popen(['python3', '-m', 'http.server', str(port), '-d', root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.6)
  try:
    with sync_playwright() as p:
      b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=a.dpr, has_touch=a.touch, is_mobile=a.touch); c.add_init_script(path=os.path.join(os.path.dirname(__file__), 'hook.js')); pg = c.new_page(); pg.set_default_timeout(240000)
      pg.on('pageerror', lambda x: print('ERR', tag, str(x)[:200])); pg.on('console', lambda m: print('ERR', tag, m.text[:200]) if m.type == 'error' and '404' not in m.text else None)
      pg.goto(f'http://localhost:{port}/?shot=1&fast=1&q={a.q}&map=_none'); pg.wait_for_function('window.__ready && game.world'); pg.wait_for_timeout(400); pg.add_style_tag(content='#ui{display:none}')
      for name, m, sp, ch, fl, pt in V:
        if a.m and not any(x in name for x in a.m.split(',')): continue
        pg.evaluate(LOAD, [m, sp, ch, fl, pt, 0, 0]); pg.screenshot(path=f"{a.out}/{name.replace('/', '_')}.{tag}.png")
      b.close()
  finally: srv.terminate()
run(a.old, 'old', 8148); run(a.new, 'new', 8149)
for name, *_ in V:
  f = f"{a.out}/{name.replace('/', '_')}"
  if (a.m and not any(x in name for x in a.m.split(','))) or not os.path.exists(f + '.new.png'): continue
  x, y = Image.open(f + '.old.png').convert('RGB'), Image.open(f + '.new.png').convert('RGB'); z = Image.new('RGB', (x.width * 2 + 8, x.height)); z.paste(x, (0, 0)); z.paste(y, (x.width + 8, 0)); z.save(f + '.cmp.png'); d = ImageChops.difference(x, y); print(name, '平均差', round(sum(sum(i * v for i, v in enumerate(d.histogram()[k * 256:k * 256 + 256])) for k in range(3)) / (3 * x.width * x.height), 2))
  os.remove(f + '.old.png'); os.remove(f + '.new.png')
