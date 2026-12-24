"""切图耗时（主线程 CPU 秒，不受别的进程抢占影响）。 python3 tools/perf/loadtime.py [站目录] [画质]
真机换算：Pixel 10 Pro 大核单线程和这台服务器核大致同级，发热后按 ×1.3~1.6 估。"""
import sys, os, subprocess, time, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(__file__)); from variants import V
root = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/apps/when-the-wind-rests/src/site'; q = sys.argv[2] if len(sys.argv) > 2 else 'medium'
src = open(os.path.join(os.path.dirname(__file__), 'measure.py')).read(); LOAD = src.split("LOAD = '''")[1].split("'''")[0]
# 只留载图那段
LOAD = LOAD.split("  g.onParty(); await")[0] + "  return { load, log: e.loadLog || {} } }"
srv = subprocess.Popen(['python3', '-m', 'http.server', '8151', '-d', root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.6); R = {}
try:
  with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c = b.new_context(viewport={'width': 206, 'height': 458}, has_touch=True, is_mobile=True); c.add_init_script(path=os.path.join(os.path.dirname(__file__), 'hook.js')); pg = c.new_page(); pg.set_default_timeout(240000)
    pg.goto(f'http://localhost:8151/?shot=1&fast=1&q={q}&map=_none'); pg.wait_for_function('window.__ready && game.world'); pg.wait_for_timeout(500)
    cd = c.new_cdp_session(pg); cd.send('Performance.enable', {'timeDomain': 'threadTicks'}); M = lambda: {m['name']: m['value'] for m in cd.send('Performance.getMetrics')['metrics']}
    pg.evaluate("game.eng.prepare ? game.eng.prepare() : 0"); pg.evaluate('game.eng.prewarm ? game.eng.prewarm(["zhouyi"]) : 0')
    done = set()
    for name, m, sp, ch, fl, pt in V:
      if m in done: continue
      done.add(m); pg.wait_for_timeout(300); a = M(); r = pg.evaluate(LOAD, [m, sp, ch, fl, pt, 0, 0]); z = M(); R[m] = round(z['TaskDuration'] - a['TaskDuration'], 2); print(f"{m:11} 主线程 {R[m]:.2f}s  （墙钟 {r['load'] / 1000:.1f}s）", flush=True)
    b.close()
finally: srv.terminate()
print(json.dumps(R))
